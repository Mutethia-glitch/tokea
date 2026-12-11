-- Staff-specific short-lived server-side sessions. No existing token is migrated.
BEGIN;
CREATE TABLE IF NOT EXISTS public.staff_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  google_subject TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW()+INTERVAL '15 minutes'),
  revoked_at TIMESTAMPTZ,
  CHECK (expires_at > issued_at AND expires_at <= issued_at+INTERVAL '15 minutes')
);
CREATE INDEX IF NOT EXISTS idx_staff_sessions_user ON public.staff_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_staff_sessions_expiry ON public.staff_sessions(expires_at);
CREATE TABLE IF NOT EXISTS public.staff_security_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL,
  target_user_id UUID NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('sign_in','sign_out','reviewer_revoked','invitation_accepted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
REVOKE ALL ON public.staff_sessions,public.staff_security_events FROM PUBLIC;
DROP TRIGGER IF EXISTS no_rewrite_staff_security_events ON public.staff_security_events;
CREATE TRIGGER no_rewrite_staff_security_events BEFORE UPDATE OR DELETE ON public.staff_security_events
  FOR EACH ROW EXECUTE FUNCTION public.protect_review_audit_events();
DROP TRIGGER IF EXISTS no_truncate_staff_security_events ON public.staff_security_events;
CREATE TRIGGER no_truncate_staff_security_events BEFORE TRUNCATE ON public.staff_security_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.protect_review_audit_events();

-- Direct role removal/change invalidates existing sessions too.
CREATE OR REPLACE FUNCTION public.invalidate_staff_membership_sessions()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $$
BEGIN
  IF TG_OP='DELETE' THEN
    UPDATE public.staff_sessions SET revoked_at=NOW() WHERE user_id=OLD.user_id AND revoked_at IS NULL;
    RETURN OLD;
  END IF;
  IF OLD.role IS DISTINCT FROM NEW.role OR OLD.user_id IS DISTINCT FROM NEW.user_id THEN
    UPDATE public.staff_sessions SET revoked_at=NOW() WHERE user_id=OLD.user_id AND revoked_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS invalidate_staff_membership_sessions ON public.admin_memberships;
CREATE TRIGGER invalidate_staff_membership_sessions AFTER UPDATE OR DELETE ON public.admin_memberships
  FOR EACH ROW EXECUTE FUNCTION public.invalidate_staff_membership_sessions();
COMMIT;
