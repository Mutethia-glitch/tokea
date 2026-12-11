-- A host-entered venue can be shared without a paid geocoder or exact pin.
ALTER TABLE session_meetup_places ALTER COLUMN latitude DROP NOT NULL;
ALTER TABLE session_meetup_places ALTER COLUMN longitude DROP NOT NULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='meetup_place_coordinate_pair_check' AND conrelid='session_meetup_places'::regclass) THEN
    ALTER TABLE session_meetup_places ADD CONSTRAINT meetup_place_coordinate_pair_check CHECK ((latitude IS NULL) = (longitude IS NULL));
  END IF;
END $$;
