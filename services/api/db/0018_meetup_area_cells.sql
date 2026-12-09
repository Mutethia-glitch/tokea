-- Optional coarse public meetup areas; existing posts remain unlocated.
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS area_lat_cell INTEGER;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS area_lon_cell INTEGER;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='sessions_area_cells_check' AND conrelid='sessions'::regclass) THEN
    ALTER TABLE sessions ADD CONSTRAINT sessions_area_cells_check CHECK (
      (area_lat_cell IS NULL AND area_lon_cell IS NULL) OR
      (area_lat_cell IS NOT NULL AND area_lon_cell IS NOT NULL AND area_lat_cell BETWEEN -2500 AND 2750 AND area_lon_cell BETWEEN 16750 AND 21250)
    );
  END IF;
END $$;
