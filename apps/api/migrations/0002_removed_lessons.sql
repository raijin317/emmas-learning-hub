-- Lessons a family has removed from its own library. The lesson, the results of the children and the family's changes stay, so it can be brought back.
CREATE TABLE removed_lessons (
  family_id TEXT NOT NULL REFERENCES families (id),
  lesson_id TEXT NOT NULL REFERENCES lessons (id),
  removed_by TEXT NOT NULL REFERENCES parents (id),
  removed_at INTEGER NOT NULL,
  PRIMARY KEY (family_id, lesson_id)
);
