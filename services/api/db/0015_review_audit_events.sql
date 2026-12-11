-- M9: minimal append-only staff audit metadata. Never store image bytes,
-- document numbers, names, selfie biometric data or declined-reason text here.
-- Reviewer UUID and review case UUID are operational identifiers; account for
-- their retention and erasure in the production privacy assessment.
CREATE TABLE IF NOT EXISTS review_audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL,
  reviewer_user_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('id_view','selfie_view','approved','declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_review_audit_case_time
  ON review_audit_events(case_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_review_audit_recent
  ON review_audit_events(created_at DESC,id DESC);

CREATE OR REPLACE FUNCTION protect_review_audit_events()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Review audit events cannot be changed or deleted'
    USING ERRCODE='23514';
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS no_rewrite_review_audit ON review_audit_events;
CREATE TRIGGER no_rewrite_review_audit
  BEFORE UPDATE OR DELETE ON review_audit_events
  FOR EACH ROW EXECUTE FUNCTION protect_review_audit_events();
DROP TRIGGER IF EXISTS no_truncate_review_audit ON review_audit_events;
CREATE TRIGGER no_truncate_review_audit
  BEFORE TRUNCATE ON review_audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION protect_review_audit_events();
