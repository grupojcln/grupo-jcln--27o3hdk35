-- 1. Create transactions table to persist expenses across units
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    unit_id TEXT NOT NULL,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    supplier TEXT,
    origin TEXT,
    parent_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow full access to transactions" ON public.transactions;
CREATE POLICY "Allow full access to transactions" ON public.transactions FOR ALL USING (true) WITH CHECK (true);

-- 2. Update unit weights exactly as requested for accurate rateio calculations
DO $$
BEGIN
  UPDATE public.units SET weight = 1.5 WHERE name ILIKE '%Açaí Com Chocolate%';
  UPDATE public.units SET weight = 1.5 WHERE name ILIKE '%Broiler Forno e Brasa%';
  UPDATE public.units SET weight = 0.8 WHERE name ILIKE '%Rits Burgueria%';
  UPDATE public.units SET weight = 0.6 WHERE name ILIKE '%Boteco Broiler%';
  UPDATE public.units SET weight = 0.6 WHERE name ILIKE '%Tocantto%';
  UPDATE public.units SET weight = 0 WHERE name ILIKE '%Escritório JCLN%';
END $$;
