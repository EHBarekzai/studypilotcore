import { afterEach, expect, mock, test } from "bun:test";

// Exercise the real checkout and verification handlers without making charges
// or changing live records. Only their external service boundaries are replaced.
let plan;
let existingOrder = null;
let paymentRow;
let providerPayment;
let providerRequests = [];
let queries = [];

function query(table) {
  const entry = { table, filters: [], insert: null, update: null };
  queries.push(entry);
  const builder = {
    select() {
      return builder;
    },
    eq(key, value) {
      entry.filters.push([key, value]);
      return builder;
    },
    gte() {
      return builder;
    },
    order() {
      return builder;
    },
    limit() {
      return builder;
    },
    is() {
      return builder;
    },
    in() {
      return builder;
    },
    insert(value) {
      entry.insert = value;
      return builder;
    },
    update(value) {
      entry.update = value;
      return builder;
    },
    async single() {
      if (table === "plans") return { data: plan, error: null };
      if (table === "profiles") return { data: { account_status: "active" }, error: null };
      return { data: entry.insert ? { id: "new-order" } : paymentRow, error: null };
    },
    async maybeSingle() {
      if (table === "payments" && !entry.update) {
        const matches =
          existingOrder && entry.filters.every(([key, value]) => existingOrder[key] === value);
        return { data: matches ? existingOrder : null, error: null };
      }
      // Stop before subscription activation: this test never changes an account.
      return { data: null, error: null };
    },
    then(resolve, reject) {
      return Promise.resolve({ data: null, error: null }).then(resolve, reject);
    },
  };
  return builder;
}

mock.module("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: query } }));
mock.module("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
mock.module("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://studypilot.example/billing"),
}));
mock.module("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (input) => input;
    const builder = {
      middleware() {
        return builder;
      },
      inputValidator(fn) {
        validate = fn;
        return builder;
      },
      handler(fn) {
        return ({ data, context }) => fn({ data: validate(data), context });
      },
    };
    return builder;
  },
}));
mock.module("@/lib/billing.server", () => ({
  noholdpayWebhookSecrets: () => [],
  noholdpayRequest: async (mode, path, init) => {
    providerRequests.push({ mode, path, body: init?.body });
    return init
      ? { id: "provider-id", checkout_url: "https://checkout.example/order" }
      : providerPayment;
  },
}));

const { createCheckout } = await import("../lib/billing.functions.ts");
const { syncPayment } = await import("../lib/payments.server.ts");
const context = { userId: "buyer", claims: {}, supabase: { from: query } };

afterEach(() => {
  existingOrder = null;
  providerRequests = [];
  queries = [];
});

for (const [id, cents, dollars, oldAmount] of [
  ["starter", 599, "5.99", 4.99],
  ["pro", 1199, "11.99", 7.99],
  ["ultimate", 1699, "16.99", 11.99],
]) {
  test(`${id}: checkout charges the trusted new price, not a frontend price`, async () => {
    plan = { id, name: id, price_cents: cents, currency: "USD", purchasable: true };
    await createCheckout({ data: { planId: id, price: 0.01, fiat_amount: 0.01 }, context });
    expect(providerRequests[0].body.fiat_amount).toBe(dollars);
    expect(providerRequests[0].body.fiat_currency).toBe("USD");
    const inserted = queries.find((q) => q.table === "payments" && q.insert);
    expect(inserted.insert.fiat_amount).toBe(Number(dollars));
    expect(inserted.insert.plan_id).toBe(id);
  });

  test(`${id}: an old-price pending checkout is not reused or modified`, async () => {
    plan = { id, name: id, price_cents: cents, currency: "USD", purchasable: true };
    existingOrder = {
      user_id: "buyer",
      plan_id: id,
      status: "pending",
      environment: "test",
      fiat_amount: oldAmount,
      fiat_currency: "USD",
      order_id: "old-order",
      checkout_url: "https://checkout.example/old",
    };
    await createCheckout({ data: { planId: id }, context });
    expect(providerRequests).toHaveLength(1);
    expect(providerRequests[0].body.fiat_amount).toBe(dollars);
    expect(
      queries
        .filter((q) => q.update)
        .every((q) => q.filters.some(([key, value]) => key === "id" && value === "new-order")),
    ).toBe(true);
    expect(existingOrder.fiat_amount).toBe(oldAmount);
  });

  test(`${id}: provider verification accepts the new amount and rejects the old lower amount`, async () => {
    paymentRow = {
      id: "verify-order",
      provider_payment_id: "provider-id",
      environment: "test",
      order_id: "order",
      fiat_amount: Number(dollars),
      fiat_currency: "USD",
      status: "pending",
    };
    providerPayment = {
      id: "provider-id",
      order_id: "order",
      status: "confirmed",
      fiat_amount: dollars,
      fiat_currency: "USD",
    };
    expect((await syncPayment(paymentRow.id)).status).toBe("paid");
    providerPayment.fiat_amount = String(oldAmount);
    expect((await syncPayment(paymentRow.id)).status).toBe("underpaid");
  });
}

test("current-price pending checkout is reused without creating a charge", async () => {
  plan = { id: "starter", price_cents: 599, currency: "USD", purchasable: true };
  existingOrder = {
    user_id: "buyer",
    plan_id: "starter",
    status: "pending",
    environment: "test",
    fiat_amount: 5.99,
    fiat_currency: "USD",
    order_id: "current-order",
    checkout_url: "https://checkout.example/current",
  };
  expect((await createCheckout({ data: { planId: "starter" }, context })).orderId).toBe(
    "current-order",
  );
  expect(providerRequests).toHaveLength(0);
});

test("historical orders retain verification against their original trusted amount", async () => {
  paymentRow = {
    id: "historical-order",
    provider_payment_id: "provider-id",
    environment: "test",
    order_id: "old-order",
    fiat_amount: 4.99,
    fiat_currency: "USD",
    status: "pending",
  };
  providerPayment = {
    id: "provider-id",
    order_id: "old-order",
    status: "confirmed",
    fiat_amount: "4.99",
    fiat_currency: "USD",
  };
  expect((await syncPayment(paymentRow.id)).status).toBe("paid");
});
