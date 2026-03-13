DO $$
BEGIN
  -- 1. Restore official unit names in the database to prevent regressions
  UPDATE public.units
  SET name = 'Broiler Forno e Brasa', short_name = 'Broiler Forno e Brasa'
  WHERE name ILIKE '%Frango Forno e Brasa%';

  UPDATE public.units
  SET name = 'Escritório JCLN', short_name = 'Escritório JCLN'
  WHERE name ILIKE '%JCLN%' AND name != 'Escritório JCLN';

  UPDATE public.units
  SET name = 'Boteco Broiler', short_name = 'Boteco Broiler'
  WHERE name ILIKE '%Frango Boteco%';

  -- 2. Restore logo assets & apply sanitization (removing accents/spaces from filenames)
  -- This fixes the broken references for specific known units
  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/acai_com_chocolate.png',
      logo_versao = extract(epoch from now())::text
  WHERE name ILIKE 'Açaí com chocolate%';

  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/escritorio_jcln.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Escritório JCLN';

  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/boteco_broiler.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Boteco Broiler';

  UPDATE public.units
  SET logo_url = 'https://buyccdbbcpjsxlmdzhor.supabase.co/storage/v1/object/public/logos/broiler_forno_e_brasa.png',
      logo_versao = extract(epoch from now())::text
  WHERE name = 'Broiler Forno e Brasa';

  -- 3. Ensure weight is not null to prevent sorting issues in the UI
  WITH ordered AS (
    SELECT id, row_number() over (order by created_at) - 1 as new_weight
    FROM public.units
  )
  UPDATE public.units u SET weight = o.new_weight
  FROM ordered o WHERE u.id = o.id AND u.weight IS NULL;

END $$;
