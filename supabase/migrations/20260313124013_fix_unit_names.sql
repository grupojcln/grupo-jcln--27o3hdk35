-- Permanent correction of unit names to enforce brand identity and fix automatic translation issues

UPDATE public.units
SET 
    name = 'Broiler Forno e Brasa',
    short_name = 'Broiler Forno e Brasa'
WHERE name ILIKE '%Frango Forno e Brasa%' OR short_name ILIKE '%Frango Forno e Brasa%';

UPDATE public.units
SET 
    name = 'Boteco Broiler',
    short_name = 'Boteco Broiler'
WHERE name ILIKE '%Frango Boteco%' OR short_name ILIKE '%Frango Boteco%';
