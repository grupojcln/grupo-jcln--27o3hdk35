-- Create function to handle automatic apportionment for Escritório JCLN
CREATE OR REPLACE FUNCTION public.handle_escritorio_apportionment()
RETURNS trigger AS $$
DECLARE
    escritorio_id TEXT;
    total_weight NUMERIC;
    target_unit RECORD;
    apportioned_amount NUMERIC;
    running_total NUMERIC := 0;
    units_count INT;
    current_idx INT := 0;
BEGIN
    -- Find the ID for "Escritório JCLN"
    SELECT id INTO escritorio_id FROM public.units WHERE name ILIKE '%Escritório JCLN%' LIMIT 1;

    -- If the unit is not found, exit early
    IF escritorio_id IS NULL THEN
        IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
    END IF;

    -- Handle DELETE: cascade deletion to child transactions
    IF TG_OP = 'DELETE' THEN
        IF OLD.unit_id = escritorio_id AND OLD.parent_id IS NULL THEN
            DELETE FROM public.transactions WHERE parent_id = OLD.id;
        END IF;
        RETURN OLD;
    END IF;

    -- Handle UPDATE where the unit or type is changed away from Escritório/expense
    IF TG_OP = 'UPDATE' THEN
        IF OLD.unit_id = escritorio_id AND OLD.parent_id IS NULL THEN
            IF NEW.unit_id != escritorio_id OR NEW.type != 'expense' THEN
                DELETE FROM public.transactions WHERE parent_id = OLD.id;
            END IF;
        END IF;
    END IF;

    -- Handle INSERT or UPDATE for Escritório expense
    IF NEW.unit_id = escritorio_id AND NEW.type = 'expense' AND NEW.parent_id IS NULL THEN
        -- If UPDATE, delete existing children to recreate them with new amounts/details
        IF TG_OP = 'UPDATE' THEN
            DELETE FROM public.transactions WHERE parent_id = NEW.id;
        END IF;

        -- Get total weight of eligible units
        SELECT COALESCE(SUM(weight), 0), COUNT(*) INTO total_weight, units_count
        FROM public.units 
        WHERE id != escritorio_id AND weight > 0;

        IF total_weight > 0 AND units_count > 0 THEN
            FOR target_unit IN 
                SELECT id, weight 
                FROM public.units 
                WHERE id != escritorio_id AND weight > 0
                ORDER BY id
            LOOP
                current_idx := current_idx + 1;
                
                IF current_idx = units_count THEN
                    -- Last unit gets the exact remainder to avoid rounding issues
                    apportioned_amount := NEW.amount - running_total;
                ELSE
                    apportioned_amount := ROUND((NEW.amount * target_unit.weight) / total_weight, 2);
                    running_total := running_total + apportioned_amount;
                END IF;

                INSERT INTO public.transactions (
                    id, unit_id, type, amount, date, description, supplier, origin, parent_id, created_at
                ) VALUES (
                    gen_random_uuid()::text,
                    target_unit.id,
                    NEW.type,
                    apportioned_amount,
                    NEW.date,
                    CASE WHEN NEW.description ILIKE 'Rateio: %' THEN NEW.description ELSE 'Rateio: ' || NEW.description END,
                    NEW.supplier,
                    NEW.origin,
                    NEW.id,
                    NEW.created_at
                );
            END LOOP;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate the trigger
DROP TRIGGER IF EXISTS escritorio_apportionment_trigger ON public.transactions;
CREATE TRIGGER escritorio_apportionment_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.handle_escritorio_apportionment();
