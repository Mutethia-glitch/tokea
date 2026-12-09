-- One bounded, metadata-stripped display JPEG per active meetup.
-- A separate table avoids loading photo bytes into Discover queries.
CREATE TABLE IF NOT EXISTS session_banners (
  session_id UUID PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
  version UUID NOT NULL DEFAULT gen_random_uuid(),
  jpeg BYTEA NOT NULL CHECK (octet_length(jpeg) BETWEEN 100 AND 184320),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
