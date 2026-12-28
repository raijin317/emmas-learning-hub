-- Families, accounts, lessons and results. Design: docs/PLAN.md section 4. All times are milliseconds since 1970.
CREATE TABLE families (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE parents (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families (id),
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX parents_family ON parents (family_id);

CREATE TABLE students (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families (id),
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 3 AND 15),
  age_updated_at INTEGER NOT NULL,
  avatar TEXT NOT NULL,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
  created_at INTEGER NOT NULL
);
CREATE INDEX students_family ON students (family_id);

-- Only the hash of the session code is kept, so a leaked database cannot be used to sign in.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('parent', 'student')),
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions (role, user_id);
CREATE INDEX sessions_expiry ON sessions (expires_at);

CREATE TABLE login_attempts (
  role TEXT NOT NULL,
  username TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX login_attempts_account ON login_attempts (role, username, at);
CREATE INDEX login_attempts_age ON login_attempts (at);

-- Copied from library/ by the sync command.
CREATE TABLE subjects (
  id TEXT PRIMARY KEY,
  config_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE programs (
  subject_id TEXT NOT NULL REFERENCES subjects (id),
  id TEXT NOT NULL,
  config_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  PRIMARY KEY (subject_id, id)
);

CREATE TABLE lesson_sets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  source_json TEXT NOT NULL
);

CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  set_id TEXT NOT NULL REFERENCES lesson_sets (id),
  sort_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  version INTEGER NOT NULL,
  content_hash TEXT NOT NULL,
  content_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('published', 'withdrawn')),
  first_published_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (subject_id, program_id) REFERENCES programs (subject_id, id)
);
CREATE INDEX lessons_program ON lessons (subject_id, program_id, sort_order);

CREATE TABLE assets (
  hash TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  bytes BLOB NOT NULL
);

CREATE TABLE assignments (
  student_id TEXT NOT NULL REFERENCES students (id),
  lesson_id TEXT NOT NULL REFERENCES lessons (id),
  assigned_by TEXT NOT NULL REFERENCES parents (id),
  assigned_at INTEGER NOT NULL,
  PRIMARY KEY (student_id, lesson_id)
);

CREATE TABLE lesson_edits (
  family_id TEXT NOT NULL REFERENCES families (id),
  lesson_id TEXT NOT NULL REFERENCES lessons (id),
  base_version INTEGER NOT NULL,
  patch_json TEXT NOT NULL,
  resolved_version INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (family_id, lesson_id)
);

CREATE TABLE study_sessions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students (id),
  lesson_id TEXT NOT NULL REFERENCES lessons (id),
  lesson_version INTEGER NOT NULL,
  stop_id TEXT,
  state_json TEXT NOT NULL DEFAULT '{}',
  active_seconds INTEGER NOT NULL DEFAULT 0,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  stars INTEGER NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3)
);
CREATE INDEX study_sessions_student ON study_sessions (student_id, lesson_id, started_at);

CREATE TABLE answers (
  session_id TEXT NOT NULL REFERENCES study_sessions (id),
  item_id TEXT NOT NULL,
  skill_tag TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('practice', 'comprehension', 'game')),
  first_try_correct INTEGER NOT NULL CHECK (first_try_correct IN (0, 1)),
  retries INTEGER NOT NULL DEFAULT 0,
  hints_used INTEGER NOT NULL DEFAULT 0,
  answered_at INTEGER NOT NULL,
  PRIMARY KEY (session_id, item_id)
);

CREATE TABLE voice_settings (
  student_id TEXT NOT NULL REFERENCES students (id),
  lang TEXT NOT NULL,
  platform TEXT NOT NULL,
  voice_name TEXT,
  rate REAL NOT NULL DEFAULT 0.9,
  PRIMARY KEY (student_id, lang, platform)
);

-- badge_id is the lesson id. Trophies are counted from badges, so they need no table.
CREATE TABLE badges (
  student_id TEXT NOT NULL REFERENCES students (id),
  badge_id TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  PRIMARY KEY (student_id, badge_id)
);
