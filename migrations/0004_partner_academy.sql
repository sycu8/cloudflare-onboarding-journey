CREATE TABLE IF NOT EXISTS academy_people(
 id TEXT PRIMARY KEY, tenant TEXT NOT NULL, label TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('partner','student')), class_id TEXT,
 invite TEXT UNIQUE, invite_until INTEGER, login TEXT UNIQUE, session TEXT UNIQUE, until_at INTEGER,
 active INTEGER NOT NULL DEFAULT 1, UNIQUE(tenant,class_id,label)
);
CREATE INDEX IF NOT EXISTS academy_roster ON academy_people(tenant,class_id);
CREATE TABLE IF NOT EXISTS academy_classes(
 id TEXT PRIMARY KEY,tenant TEXT NOT NULL,label TEXT NOT NULL,track TEXT NOT NULL CHECK(track IN ('E','P')),
 closed INTEGER NOT NULL DEFAULT 0, UNIQUE(tenant,label)
);
CREATE TABLE IF NOT EXISTS academy_marks(
 person TEXT PRIMARY KEY REFERENCES academy_people(id), app INTEGER NOT NULL,zt INTEGER NOT NULL,
 project INTEGER NOT NULL, attendance INTEGER NOT NULL, updated INTEGER NOT NULL, lab INTEGER NOT NULL,
 quiz INTEGER NOT NULL, incident INTEGER NOT NULL, talk INTEGER NOT NULL, mandatory INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS academy_attempts(
 id TEXT PRIMARY KEY,person TEXT NOT NULL REFERENCES academy_people(id),exam TEXT NOT NULL,paper TEXT NOT NULL,
 started INTEGER NOT NULL, deadline INTEGER NOT NULL, submitted INTEGER, score INTEGER
);
CREATE INDEX IF NOT EXISTS academy_attempt_by_user ON academy_attempts(person,exam,started);
CREATE UNIQUE INDEX IF NOT EXISTS academy_open_exam ON academy_attempts(person,exam) WHERE submitted IS NULL;
CREATE TABLE IF NOT EXISTS academy_progress(
 person TEXT NOT NULL REFERENCES academy_people(id), lesson TEXT NOT NULL, PRIMARY KEY(person,lesson)
);
