import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { planFeatureLines } from "@/lib/plan-features";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — StudyPilot" },
      { name: "description", content: "StudyPilot plans: Starter, Pro and Ultimate, each with a 7-day free trial first. See what every plan includes." },
      { property: "og:title", content: "Pricing — StudyPilot" },
      { property: "og:description", content: "Starter, Pro and Ultimate plans with a 7-day free trial. See what every plan includes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PricingPage,
});

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

function PricingPage() {
  const plans = useQuery({
    queryKey: ["public-plans"],
    queryFn: async () => {
      const { data, error } = await supabase.from("plans").select("id, name, price_cents, period_days, purchasable, limits, sort_order").order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  const trial = plans.data?.find((p) => p.id === "trial");
  const paid = plans.data?.filter((p) => p.purchasable) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-10">
        <section className="border-b py-10 sm:py-14">
          <p className="mb-4 text-xs font-medium uppercase tracking-widest text-muted-foreground">Pricing</p>
          <h1 className="max-w-2xl text-4xl font-medium leading-tight sm:text-5xl">Try everything for {trial?.period_days ?? 7} days. Then pick the plan that fits your term.</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            Every new account starts with a free {trial?.period_days ?? 7}-day trial with Starter limits. No payment details are needed to start.
          </p>
          <Button asChild size="lg" className="mt-7"><Link to="/auth" search={{ mode: "signup" }}>Start your free trial<ArrowRight /></Link></Button>
        </section>

        {plans.isPending && <p className="py-10 text-sm text-muted-foreground">Loading plans…</p>}
        {plans.isError && <p className="py-10 text-sm text-destructive">Plans couldn't load. Refresh the page to try again.</p>}

        <section aria-label="Plans" className="grid gap-5 py-10 md:grid-cols-3">
          {paid.map((p) => (
            <article key={p.id} className="flex flex-col rounded-lg border bg-card p-6">
              <h2 className="text-lg font-medium">{p.name}</h2>
              <p className="mt-3 font-display text-4xl font-medium tabular-nums">{money(p.price_cents)}<span className="text-sm font-normal text-muted-foreground"> / month</span></p>
              <p className="mt-1 text-xs text-muted-foreground">Each payment covers {p.period_days} days · paid in crypto</p>
              <ul className="mt-6 flex-1 space-y-2 border-t pt-5 text-sm">
                {planFeatureLines(p.limits).map((t) => (
                  <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{t}</li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-6 w-full"><Link to="/auth" search={{ mode: "signup" }}>Start free trial</Link></Button>
            </article>
          ))}
        </section>

        <section className="grid gap-8 border-t py-10 sm:grid-cols-3">
          <div>
            <h2 className="font-editorial text-2xl">How the trial works</h2>
          </div>
          <dl className="space-y-5 text-sm leading-relaxed sm:col-span-2">
            <div><dt className="font-medium">During the trial</dt><dd className="text-muted-foreground">You get {trial?.period_days ?? 7} days with the same limits as Starter. Monthly limits count per item, like AI homework requests or PDF summaries.</dd></div>
            <div><dt className="font-medium">When the trial ends</dt><dd className="text-muted-foreground">Nothing is charged automatically. AI tools and adding new items pause until you choose a plan on the Billing page.</dd></div>
            <div><dt className="font-medium">Paying</dt><dd className="text-muted-foreground">Plans are paid with cryptocurrency and run for {paid[0]?.period_days ?? 30} days from payment. Your plan switches on once the payment is confirmed.</dd></div>
          </dl>
        </section>
      </main>
    </div>
  );
}
