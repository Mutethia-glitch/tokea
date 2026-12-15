-- M7: a persistent, once-per-member IN-APP reminder after successful phone OTP.
-- Phone possession does not prove age; host/join authorization is unchanged.
-- Re-add the complete notification kind constraint to permit the new reminder.
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (
  kind IN ('request_accepted','request_declined','request_received','session_cancelled',
    'new_message','verification_submitted','verification_approved','verification_declined',
    'verification_expired','age_verification_required')
);

-- One reminder per account, including across repeat sign-ins and concurrent requests.
CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_one_age_reminder
  ON notifications(recipient_user_id) WHERE kind='age_verification_required';
