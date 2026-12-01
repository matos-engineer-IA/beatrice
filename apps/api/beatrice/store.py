import json
import sqlite3
from contextlib import contextmanager
from threading import RLock


class Store:
    def __init__(self, url):
        self.url = url
        self.postgres = url.startswith(("postgresql://", "postgres://"))
        self.sqlite = None if self.postgres else sqlite3.connect(url, check_same_thread=False)
        self.lock = RLock()
        if self.sqlite is not None:
            self.sqlite.execute("PRAGMA foreign_keys=ON")
        with self.connection() as conn:
            if self.postgres:
                conn.execute("SELECT pg_advisory_xact_lock(20261201)")
            conn.execute("""CREATE TABLE IF NOT EXISTS beatrice_sessions (
                id TEXT PRIMARY KEY, expires BIGINT NOT NULL, state TEXT NOT NULL
            )""")
            conn.execute("""CREATE TABLE IF NOT EXISTS beatrice_creative_budget (
                period TEXT PRIMARY KEY, reserved BIGINT NOT NULL
            )""")
            conn.execute("""CREATE TABLE IF NOT EXISTS beatrice_ai_usage (
                day TEXT PRIMARY KEY, calls INTEGER NOT NULL
            )""")

    @contextmanager
    def connection(self):
        if self.postgres:
            import psycopg
            with psycopg.connect(self.url) as conn:
                yield conn
        else:
            with self.lock, self.sqlite:
                yield self.sqlite

    def execute(self, conn, query, args=()):
        return conn.execute(query.replace("?", "%s") if self.postgres else query, args)

    def get(self, key, now):
        with self.connection() as conn:
            row = self.execute(conn, "SELECT state FROM beatrice_sessions WHERE id=? AND expires>?", (key, now)).fetchone()
        return json.loads(row[0]) if row else None

    def save(self, key, expires, state):
        with self.connection() as conn:
            self.execute(conn, """INSERT INTO beatrice_sessions (id, expires, state) VALUES (?, ?, ?)
                ON CONFLICT (id) DO UPDATE SET state=excluded.state""", (key, expires, json.dumps(state)))

    def delete(self, key):
        with self.connection() as conn:
            self.execute(conn, "DELETE FROM beatrice_sessions WHERE id=?", (key,))

    def purge(self, now):
        with self.connection() as conn:
            self.execute(conn, "DELETE FROM beatrice_sessions WHERE expires<=?", (now,))

    def reserve_ai(self, day, limit):
        with self.connection() as conn:
            row = self.execute(conn, """INSERT INTO beatrice_ai_usage (day, calls) VALUES (?, 1)
                ON CONFLICT (day) DO UPDATE SET calls=beatrice_ai_usage.calls+1
                WHERE beatrice_ai_usage.calls<? RETURNING calls""", (day, limit)).fetchone()
        return row is not None

    def close(self):
        if self.sqlite is not None:
            self.sqlite.close()

    def reserve_creative(self, day, month, amount, daily, monthly):
        if not 0 < amount <= min(daily, monthly):
            return False
        try:
            with self.connection() as conn:
                for period, limit in ((month, monthly), (day, daily)):
                    row = self.execute(conn, """INSERT INTO beatrice_creative_budget (period, reserved) VALUES (?, ?)
                        ON CONFLICT (period) DO UPDATE
                        SET reserved=beatrice_creative_budget.reserved+excluded.reserved
                        WHERE beatrice_creative_budget.reserved+excluded.reserved<=? RETURNING reserved""",
                                       (period, amount, limit)).fetchone()
                    if row is None:
                        raise BudgetReached
        except BudgetReached:
            return False
        return True


class BudgetReached(Exception):
    pass
