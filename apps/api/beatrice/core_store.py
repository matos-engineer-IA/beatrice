"""Repositório de projetos demonstrativos e fila transacional em SQL."""
import json
from pathlib import Path
import time
from uuid import uuid4

TTL = 86400
LEASE = 120
RUNNING = ("planning", "rendering", "validating")
PROJECT_COLUMNS = "id, revision, briefing, expires"
JOB_COLUMNS = "id, project, status, briefing, seed, renderer, created, updated, error, personalize"


class Conflict(ValueError):
    pass


class CoreStore:
    def __init__(self, store):
        self.store = store
        self.migrate()

    def migrate(self):
        with self.store.connection() as conn:
            if self.store.postgres:
                conn.execute("SELECT pg_advisory_xact_lock(20261202)")
            else:
                conn.execute("BEGIN IMMEDIATE")
            conn.execute("CREATE TABLE IF NOT EXISTS core_schema_migrations (version TEXT PRIMARY KEY)")
            for migration in sorted(Path(__file__).with_name("schema").glob("*.sql")):
                if self.store.execute(conn, "SELECT version FROM core_schema_migrations WHERE version=?",
                                      (migration.name,)).fetchone():
                    continue
                for statement in migration.read_text(encoding="utf-8").split(";"):
                    if statement.strip():
                        conn.execute(statement)
                self.store.execute(conn, "INSERT INTO core_schema_migrations VALUES (?)", (migration.name,))

    def create(self, owner, briefing):
        project = uuid4().hex
        expiry = int(time.time()) + TTL
        with self.store.connection() as conn:
            self.store.execute(conn, "INSERT INTO core_projects_v1 VALUES (?, ?, ?, 1, ?)",
                               (project, owner, expiry, briefing.model_dump_json()))
        return self.project(project, owner)

    def project(self, project, owner):
        with self.store.connection() as conn:
            row = self.store.execute(conn, f"""SELECT {PROJECT_COLUMNS} FROM core_projects_v1
                WHERE id=? AND owner=? AND expires>?""", (project, owner, int(time.time()))).fetchone()
        return self.project_dict(row) if row else None

    @staticmethod
    def project_dict(row):
        return dict(id=row[0], revision=row[1], briefing=json.loads(row[2]), expires=row[3])

    def edit(self, project, owner, revision, briefing):
        with self.store.connection() as conn:
            row = self.store.execute(conn, f"""UPDATE core_projects_v1 SET revision=revision+1, briefing=?
                WHERE id=? AND owner=? AND revision=? AND expires>? RETURNING {PROJECT_COLUMNS}""",
                (briefing.model_dump_json(), project, owner, revision, int(time.time()))).fetchone()
        return self.project_dict(row) if row else None

    def delete(self, project, owner):
        with self.store.connection() as conn:
            self.store.execute(conn, "DELETE FROM core_projects_v1 WHERE id=? AND owner=?", (project, owner))

    def enqueue(self, project, owner, revision, briefing, request, fingerprint, renderer):
        now = int(time.time())
        with self.store.connection() as conn:
            # Lock the project row before the snapshot and idempotency checks.
            current = self.store.execute(conn, """UPDATE core_projects_v1 SET revision=revision
                WHERE id=? AND owner=? AND expires>? RETURNING revision""", (project, owner, now)).fetchone()
            if not current or revision != current[0]:
                raise Conflict("O briefing mudou. Consulte a revisão atual.")
            key = request.request_key or fingerprint
            row = self.store.execute(conn, f"""SELECT {JOB_COLUMNS}, fingerprint FROM core_jobs_v1
                WHERE project=? AND request_key=?""", (project, key)).fetchone()
            if row:
                if row[-1] != fingerprint:
                    raise Conflict("Chave de idempotência já usada com outra entrada.")
                return self.job_dict(row[:-1])
            count = self.store.execute(conn, "SELECT COUNT(*) FROM core_jobs_v1 WHERE project=?", (project,)).fetchone()[0]
            if count >= 8:
                raise Conflict("Limite de versões deste projeto.")
            row = self.store.execute(conn, f"""INSERT INTO core_jobs_v1
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'queued', ?, ?, NULL) RETURNING {JOB_COLUMNS}""",
                (uuid4().hex, project, key, fingerprint, briefing, request.seed, renderer,
                 int(request.personalize), now, now)).fetchone()
        return self.job_dict(row)

    @staticmethod
    def job_dict(row):
        return dict(zip(JOB_COLUMNS.split(", "), row, strict=True))

    def claim(self):
        now = int(time.time())
        with self.store.connection() as conn:
            lock = " FOR UPDATE OF job SKIP LOCKED" if self.store.postgres else ""
            row = self.store.execute(conn, f"""UPDATE core_jobs_v1 SET status='planning', updated=?
                WHERE id=(SELECT job.id FROM core_jobs_v1 job JOIN core_projects_v1 project
                ON project.id=job.project WHERE job.status='queued' AND project.expires>?
                ORDER BY job.created, job.id LIMIT 1{lock}) AND status='queued' RETURNING {JOB_COLUMNS}""",
                (now, now)).fetchone()
        return self.job_dict(row) if row else None

    def transition(self, job, state, target, reason=None):
        with self.store.connection() as conn:
            row = self.store.execute(conn, """UPDATE core_jobs_v1 SET status=?, updated=?, error=?
                WHERE id=? AND status=? RETURNING id""",
                (target, int(time.time()), reason, job, state)).fetchone()
        return row is not None

    def jobs(self, project):
        with self.store.connection() as conn:
            rows = self.store.execute(conn, f"SELECT {JOB_COLUMNS} FROM core_jobs_v1 WHERE project=? ORDER BY created, id",
                                      (project,)).fetchall()
        return [self.job_dict(row) for row in rows]

    def job(self, key):
        with self.store.connection() as conn:
            row = self.store.execute(conn, f"SELECT {JOB_COLUMNS} FROM core_jobs_v1 WHERE id=?", (key,)).fetchone()
        return self.job_dict(row) if row else None

    def ticket_project(self, project):
        with self.store.connection() as conn:
            return self.store.execute(conn, "SELECT expires FROM core_projects_v1 WHERE id=? AND expires>?",
                                      (project, int(time.time()))).fetchone()

    def cleanup(self, now):
        with self.store.connection() as conn:
            self.store.execute(conn, "DELETE FROM core_projects_v1 WHERE expires<=?", (now,))
            self.store.execute(conn, "DELETE FROM core_llm_quota_v1 WHERE expires<=?", (now,))
            self.store.execute(conn, """UPDATE core_jobs_v1 SET status='failed', updated=?, error='interrupted'
                WHERE status IN ('planning','rendering','validating') AND updated<=?""", (now, now - LEASE))

    def reserve(self, project, now, daily_limit):
        try:
            with self.store.connection() as conn:
                day, minute = now // 86400, now // 60
                for bucket, limit, expiry in (
                    (f"day:{day}", daily_limit, (day + 1) * 86400),
                    (f"minute:{minute}", 2, (minute + 1) * 60),
                    (f"project:{project}", 2, now + TTL),
                ):
                    result = self.store.execute(conn, """INSERT INTO core_llm_quota_v1 VALUES (?, 1, ?)
                        ON CONFLICT (bucket) DO UPDATE SET calls=core_llm_quota_v1.calls+1
                        WHERE core_llm_quota_v1.calls<? RETURNING calls""", (bucket, expiry, limit)).fetchone()
                    if result is None:
                        raise Conflict("quota")
        except Conflict:
            return False
        return True
