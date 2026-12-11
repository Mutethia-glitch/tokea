-- M11 phase 3: dormant audit-retention mechanism. No policy period selected,
-- no retention role created/granted, no audit events deleted during migration.
BEGIN;
CREATE TABLE IF NOT EXISTS public.review_audit_retention_policy (
  singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton),
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  legal_hold BOOLEAN NOT NULL DEFAULT TRUE,
  retention_days INTEGER CHECK (retention_days BETWEEN 1 AND 3650),
  approval_ref TEXT CHECK (approval_ref ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$'),
  approved_at TIMESTAMPTZ,
  CHECK (NOT enabled OR (retention_days IS NOT NULL AND approval_ref IS NOT NULL AND approved_at IS NOT NULL))
);
INSERT INTO public.review_audit_retention_policy(singleton) VALUES(TRUE)
  ON CONFLICT(singleton) DO NOTHING;
CREATE TABLE IF NOT EXISTS public.review_audit_retention_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  operator_role NAME NOT NULL,
  approval_ref TEXT NOT NULL,
  retention_days INTEGER NOT NULL,
  cutoff_at TIMESTAMPTZ NOT NULL,
  deleted_count INTEGER NOT NULL CHECK (deleted_count BETWEEN 1 AND 500)
);
REVOKE ALL ON public.review_audit_retention_policy,public.review_audit_retention_runs FROM PUBLIC;

-- Separate no-login owner + dedicated login with EXECUTE only must be
-- provisioned by a trusted DBA after policy approval; not by this migration.
CREATE OR REPLACE FUNCTION public.purge_expired_review_audit()
RETURNS INTEGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
DECLARE
  policy public.review_audit_retention_policy%ROWTYPE;
  cutoff TIMESTAMPTZ;
  removed INTEGER;
BEGIN
  -- A table/function owner or owner-member cannot use the operator path.
  IF session_user = current_user OR pg_has_role(session_user,current_user,'MEMBER') THEN
    RAISE EXCEPTION 'A separate retention operator is required' USING ERRCODE='42501';
  END IF;
  SELECT * INTO policy FROM public.review_audit_retention_policy
    WHERE singleton FOR UPDATE;
  IF NOT FOUND OR NOT policy.enabled OR policy.legal_hold OR policy.retention_days IS NULL
      OR policy.approval_ref IS NULL OR policy.approved_at IS NULL
      OR policy.approved_at > statement_timestamp() THEN
    RAISE EXCEPTION 'Audit retention is disabled, unapproved or held' USING ERRCODE='55000';
  END IF;
  cutoff := statement_timestamp() - make_interval(days => policy.retention_days);
  WITH candidates AS (
    SELECT id FROM public.review_audit_events
    WHERE created_at < cutoff
    ORDER BY created_at,id LIMIT 500 FOR UPDATE
  )
  DELETE FROM public.review_audit_events e USING candidates c WHERE e.id=c.id;
  GET DIAGNOSTICS removed = ROW_COUNT;
  IF removed > 0 THEN
    INSERT INTO public.review_audit_retention_runs
      (operator_role,approval_ref,retention_days,cutoff_at,deleted_count)
    VALUES(session_user,policy.approval_ref,policy.retention_days,cutoff,removed);
  END IF;
  RETURN removed;
END;
$$;
REVOKE ALL ON FUNCTION public.purge_expired_review_audit() FROM PUBLIC;

-- Keep the original protection against ordinary UPDATE, DELETE and TRUNCATE.
-- Only the SECURITY DEFINER's owner context, entered by a separately granted
-- login, may delete an event that meets the locked policy. No session GUC bypass.
CREATE OR REPLACE FUNCTION public.protect_review_audit_events()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, pg_temp
AS $$
DECLARE
  purge_owner NAME;
BEGIN
  IF TG_OP='DELETE' AND TG_TABLE_SCHEMA='public' AND TG_TABLE_NAME='review_audit_events' THEN
    SELECT pg_get_userbyid(p.proowner) INTO purge_owner FROM pg_proc p
      WHERE p.oid='public.purge_expired_review_audit()'::regprocedure;
    IF current_user=purge_owner AND session_user<>current_user
       AND NOT pg_has_role(session_user,current_user,'MEMBER')
       AND has_function_privilege(session_user,'public.purge_expired_review_audit()','EXECUTE') THEN
      -- Do not rely on SQL boolean short circuiting: the optimizer can evaluate
      -- the protected policy subquery even for an unauthorized direct DELETE.
      IF EXISTS (SELECT 1 FROM public.review_audit_retention_policy
        WHERE singleton AND enabled AND NOT legal_hold
        AND approved_at<=statement_timestamp()
        AND OLD.created_at < statement_timestamp()-make_interval(days=>retention_days)) THEN
        RETURN OLD;
      END IF;
    END IF;
  END IF;
  RAISE EXCEPTION 'Review audit events cannot be changed or deleted'
    USING ERRCODE='23514';
END;
$$;
DROP TRIGGER IF EXISTS no_rewrite_review_audit_retention_runs ON public.review_audit_retention_runs;
CREATE TRIGGER no_rewrite_review_audit_retention_runs BEFORE UPDATE OR DELETE
  ON public.review_audit_retention_runs FOR EACH ROW EXECUTE FUNCTION public.protect_review_audit_events();
DROP TRIGGER IF EXISTS no_truncate_review_audit_retention_runs ON public.review_audit_retention_runs;
CREATE TRIGGER no_truncate_review_audit_retention_runs BEFORE TRUNCATE
  ON public.review_audit_retention_runs FOR EACH STATEMENT EXECUTE FUNCTION public.protect_review_audit_events();
COMMIT;
