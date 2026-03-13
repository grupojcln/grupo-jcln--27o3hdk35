-- Update JCLN to Escritório JCLN
UPDATE public.units 
SET name = 'Escritório JCLN', short_name = 'Escritório JCLN' 
WHERE name = 'JCLN' OR id = 'unit-6';

-- Update Frango Boteco to Boteco Broiler
UPDATE public.units 
SET name = 'Boteco Broiler', short_name = 'Boteco Broiler' 
WHERE name = 'Frango Boteco' OR id = 'unit-5';

-- Update Frango de corte to Broiler
UPDATE public.units 
SET name = 'Broiler', short_name = 'Broiler' 
WHERE name = 'Frango de corte' OR id = 'unit-2';
