CREATE TABLE IF NOT EXISTS breeds (
  name TEXT PRIMARY KEY CHECK (name <> ''),
  sub_breeds TEXT NOT NULL CHECK (json_valid(sub_breeds)),
  sub_breed_count INTEGER NOT NULL CHECK (sub_breed_count >= 0)
) STRICT;
