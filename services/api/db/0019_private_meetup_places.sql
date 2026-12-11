-- Exact public-venue pins are separate from discovery DTOs and ordinary chat text.
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT '';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='sessions_bio_length_check' AND conrelid='sessions'::regclass) THEN
    ALTER TABLE sessions ADD CONSTRAINT sessions_bio_length_check CHECK (length(bio)<=240);
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS session_meetup_places(
  session_id UUID PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
  venue_name TEXT NOT NULL CHECK (length(trim(venue_name)) BETWEEN 2 AND 120),
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -5 AND 5.5),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN 33.5 AND 42.5),
  shared_message_id UUID UNIQUE REFERENCES session_messages(id) ON DELETE SET NULL
);
