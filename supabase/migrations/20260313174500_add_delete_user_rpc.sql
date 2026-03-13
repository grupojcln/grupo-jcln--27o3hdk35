-- Create a secure function to allow admins to completely delete a user
CREATE OR REPLACE FUNCTION public.delete_user(target_user_id uuid)
RETURNS void AS $$
DECLARE
  caller_role text;
BEGIN
  -- Verify caller is admin
  SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
  
  IF caller_role != 'admin' THEN
    RAISE EXCEPTION 'Permission denied: Only administrators can delete users.';
  END IF;

  -- Deleting from auth.users will cascade and remove the public.profiles record
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
