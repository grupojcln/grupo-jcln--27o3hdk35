DO $$
BEGIN
  -- Fix Escritório
  UPDATE public.units 
  SET name = 'Escritório JCLN', weight = 0 
  WHERE name ILIKE '%escrit_rio%' OR name ILIKE '%escritorio%';

  -- Fix Açaí
  UPDATE public.units 
  SET name = 'Açaí Com Chocolate', weight = 1.5 
  WHERE name ILIKE '%a_a_%';

  -- Fix Broiler Forno e Brasa (ensuring it is not translated to Frango in DB)
  UPDATE public.units 
  SET name = 'Broiler Forno e Brasa', weight = 1.5 
  WHERE name ILIKE '%broiler forno%' OR name ILIKE '%frango forno%';

  -- Fix Rits
  UPDATE public.units 
  SET name = 'Rits Burgueria & Restô', weight = 0.8 
  WHERE name ILIKE '%rits%';

  -- Fix Boteco Broiler
  UPDATE public.units 
  SET name = 'Boteco Broiler', weight = 0.6 
  WHERE name ILIKE '%boteco broiler%' OR name ILIKE '%boteco frango%';

  -- Fix Tocantto
  UPDATE public.units 
  SET name = 'Tocantto Restaurante e Café', weight = 0.6 
  WHERE name ILIKE '%tocantto%';
END $$;
