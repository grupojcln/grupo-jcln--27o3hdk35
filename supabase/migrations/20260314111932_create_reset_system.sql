CREATE OR REPLACE FUNCTION public.reset_system_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  caller_role text;
BEGIN
  -- Verify caller is admin
  SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
  
  IF caller_role != 'admin' THEN
    RAISE EXCEPTION 'Permission denied: Only administrators can reset the system.';
  END IF;

  -- TRUNCATE clears all records extremely fast and efficiently, and bypasses RLS safely since it's SECURITY DEFINER
  TRUNCATE TABLE public.transactions;
END;
$$;
