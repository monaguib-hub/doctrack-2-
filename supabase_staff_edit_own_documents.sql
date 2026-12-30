-- DocTrack: let each employee update the expiry date and attachment of their OWN documents.
-- Admin rights are unchanged. Staff still cannot add, delete, rename or reassign documents.

-- 1. Staff may update rows they hold (admins keep their existing "Allow admin update" policy)
CREATE POLICY "Allow holder update own" ON public.documents
  FOR UPDATE TO authenticated
  USING (holder = public.get_my_name())
  WITH CHECK (holder = public.get_my_name());

-- 2. Non-admins may only change expiry_date and attachment fields
CREATE OR REPLACE FUNCTION public.documents_limit_staff_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF public.is_admin() OR auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.type IS DISTINCT FROM OLD.type
     OR NEW.holder IS DISTINCT FROM OLD.holder
     OR NEW.department IS DISTINCT FROM OLD.department
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Only the expiry date and attachment can be changed';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER documents_limit_staff_update
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.documents_limit_staff_update();

-- 3. Any registered employee may upload a new attachment file (no overwrite or delete)
CREATE POLICY "Allow employee insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'attachments'
    AND EXISTS (SELECT 1 FROM public.employees WHERE email = auth.email())
  );
