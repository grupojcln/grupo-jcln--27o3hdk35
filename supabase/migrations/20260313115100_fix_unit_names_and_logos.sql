DO $$
BEGIN
  -- 1. Restore official unit names in the database
  UPDATE public.units
  SET name = 'Broiler Forno e Brasa', short_name = 'Broiler Forno e Brasa'
  WHERE name = 'Frango Forno e Brasa';

  UPDATE public.units
  SET name = 'Escritório JCLN', short_name = 'Escritório JCLN'
  WHERE name IN ('JCLN', 'Escritorio JCLN') OR id = 'unit-6';

  UPDATE public.units
  SET name = 'Boteco Broiler', short_name = 'Boteco Broiler'
  WHERE name = 'Frango Boteco' OR id = 'unit-5';

  -- 2. Restore logo assets & apply sanitization (removing accents/spaces from filenames to prevent InvalidKey)
  
  -- Açaí com chocolate
  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/acai-com-chocolate.png',
      logo_versao = extract(epoch from now())::text
  WHERE name ILIKE 'Açaí com chocolate%';

  -- Escritório JCLN
  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/escritorio-jcln.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Escritório JCLN';

  -- Boteco Broiler
  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/boteco-broiler.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Boteco Broiler';

  -- Broiler Forno e Brasa
  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/broiler-forno-e-brasa.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Broiler Forno e Brasa';

END $$;
