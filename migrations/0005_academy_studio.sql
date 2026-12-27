-- Active practice and durable outcomes use separate tables. Closing a class
-- or replacing a credential ends its leases without changing exam marks.
CREATE TABLE IF NOT EXISTS academy_sandbox (
 person TEXT NOT NULL REFERENCES academy_people(id),
 class_id TEXT NOT NULL REFERENCES academy_classes(id),
 station TEXT NOT NULL,
 lease TEXT NOT NULL UNIQUE,
 expires INTEGER NOT NULL,
 rev INTEGER NOT NULL DEFAULT 0,
 state TEXT NOT NULL,
 PRIMARY KEY(person,station)
);
CREATE INDEX IF NOT EXISTS academy_sandbox_class ON academy_sandbox(class_id);
CREATE TABLE IF NOT EXISTS academy_lab_record (
 person TEXT NOT NULL REFERENCES academy_people(id), station TEXT NOT NULL,
 best INTEGER NOT NULL, latest INTEGER NOT NULL, checks INTEGER NOT NULL,
 updated INTEGER NOT NULL, PRIMARY KEY(person,station)
);
CREATE TRIGGER IF NOT EXISTS academy_sandbox_close
AFTER UPDATE OF closed ON academy_classes WHEN NEW.closed=1
BEGIN
 DELETE FROM academy_sandbox WHERE class_id=NEW.id;
END;
CREATE TRIGGER IF NOT EXISTS academy_sandbox_revoke
AFTER UPDATE OF active ON academy_people
BEGIN
 DELETE FROM academy_sandbox WHERE person=NEW.id OR
 (NEW.role='partner' AND class_id IN (SELECT id FROM academy_classes WHERE tenant=NEW.id));
END;
CREATE TRIGGER IF NOT EXISTS academy_sandbox_result
AFTER UPDATE OF rev ON academy_sandbox
WHEN NEW.lease=OLD.lease AND NEW.rev>OLD.rev
BEGIN
 INSERT INTO academy_lab_record(person,station,best,latest,checks,updated)
 VALUES(NEW.person,NEW.station,json_extract(NEW.state,'$.score'),json_extract(NEW.state,'$.score'),1,json_extract(NEW.state,'$.checked'))
 ON CONFLICT(person,station) DO UPDATE SET
 best=max(academy_lab_record.best,excluded.latest),latest=excluded.latest,
 checks=academy_lab_record.checks+1, updated=excluded.updated;
END;
