CREATE TABLE IF NOT EXISTS public.units (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  color TEXT,
  logo_url TEXT,
  logo_versao TEXT,
  weight NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed existing data if empty
INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-3', 'Rits Burgueria e Restô', 'Rits', '#f59e0b', 'https://img.usecurling.com/i?q=burger&shape=fill&color=orange', 'v1', 0.8
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-3');

INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-1', 'Açaí Com Chocolate', 'Açaí', '#8b5cf6', 'https://img.usecurling.com/i?q=acai&shape=fill&color=violet', 'v1', 1.5
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-1');

INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-2', 'Broiler Forno e Brasa', 'Broiler', '#ef4444', 'https://img.usecurling.com/i?q=fire&shape=fill&color=red', 'v1', 1.5
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-2');

INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-4', 'Tocantto Restaurante e Café', 'Tocantto', '#10b981', 'https://img.usecurling.com/i?q=coffee&shape=fill&color=green', 'v1', 0.6
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-4');

INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-5', 'Frango Boteco', 'Boteco', '#3b82f6', 'https://img.usecurling.com/i?q=beer&shape=fill&color=blue', 'v1', 0.6
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-5');

INSERT INTO public.units (id, name, short_name, color, logo_url, logo_versao, weight)
SELECT 'unit-6', 'Escritório JCLN', 'Escritório', '#64748b', 'https://img.usecurling.com/i?q=office&shape=fill&color=gray', 'v1', 0
WHERE NOT EXISTS (SELECT 1 FROM public.units WHERE id = 'unit-6');

-- Initial Data Correction as requested in Acceptance Criteria
UPDATE public.units 
SET name = 'Boteco Broiler', short_name = 'Boteco' 
WHERE name = 'Frango Boteco';

UPDATE public.units 
SET name = 'Broiler', short_name = 'Broiler' 
WHERE name = 'Frango Forno e Brasa' OR name = 'Broiler Forno e Brasa';

-- Allow RLS
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'units' AND policyname = 'Allow full access to units'
    ) THEN
        CREATE POLICY "Allow full access to units" ON public.units FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

DO $$ 
BEGIN
    -- Create bucket if it doesn't exist
    INSERT INTO storage.buckets (id, name, public) 
    VALUES ('logos', 'logos', true) 
    ON CONFLICT (id) DO NOTHING;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Storage schema might not be ready yet';
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Access to logos'
    ) THEN
        CREATE POLICY "Public Access to logos" ON storage.objects FOR SELECT USING (bucket_id = 'logos');
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Upload to logos'
    ) THEN
        CREATE POLICY "Public Upload to logos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'logos');
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Update to logos'
    ) THEN
        CREATE POLICY "Public Update to logos" ON storage.objects FOR UPDATE USING (bucket_id = 'logos');
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Delete from logos'
    ) THEN
        CREATE POLICY "Public Delete from logos" ON storage.objects FOR DELETE USING (bucket_id = 'logos');
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Storage policies could not be created';
END $$;
