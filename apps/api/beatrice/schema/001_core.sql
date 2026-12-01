CREATE TABLE IF NOT EXISTS core_projects_v1 (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, expires BIGINT NOT NULL,
    revision INTEGER NOT NULL CHECK(revision > 0), briefing TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS core_jobs_v1 (
    id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES core_projects_v1(id) ON DELETE CASCADE,
    request_key TEXT NOT NULL, fingerprint TEXT NOT NULL, briefing TEXT NOT NULL,
    seed INTEGER NOT NULL, renderer TEXT NOT NULL, personalize INTEGER NOT NULL,
    status TEXT NOT NULL CHECK(status IN
        ('queued','planning','rendering','validating','completed','failed','cancelled')),
    created BIGINT NOT NULL, updated BIGINT NOT NULL, error TEXT,
    UNIQUE(project, request_key)
);

CREATE INDEX IF NOT EXISTS core_projects_expiry ON core_projects_v1(expires);

CREATE INDEX IF NOT EXISTS core_jobs_queue ON core_jobs_v1(status, created, id);

CREATE TABLE IF NOT EXISTS core_llm_quota_v1 (
    bucket TEXT PRIMARY KEY, calls INTEGER NOT NULL, expires BIGINT NOT NULL
);
