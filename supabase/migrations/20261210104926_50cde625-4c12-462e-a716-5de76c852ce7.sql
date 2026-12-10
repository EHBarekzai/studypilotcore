-- Keep the price-only update reproducible without touching any other plan fields.
UPDATE public.plans
SET price_cents = CASE id
  WHEN 'starter' THEN 599
  WHEN 'pro' THEN 1199
  WHEN 'ultimate' THEN 1699
END
WHERE id IN ('starter', 'pro', 'ultimate')
  AND price_cents IS DISTINCT FROM CASE id
    WHEN 'starter' THEN 599
    WHEN 'pro' THEN 1199
    WHEN 'ultimate' THEN 1699
  END;