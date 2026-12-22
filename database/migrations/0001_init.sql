-- 0001_init.sql: Backward-compatible initial tables for aisaaskit
CREATE TABLE IF NOT EXISTS analyses (
  id TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL UNIQUE,
  actor_key TEXT NOT NULL,
  mode TEXT NOT NULL,
  score INTEGER NOT NULL,
  word_count INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS first_party_events (
  event_id TEXT PRIMARY KEY,
  event_name TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  path TEXT NOT NULL,
  is_internal INTEGER NOT NULL DEFAULT 0,
  traffic TEXT NOT NULL DEFAULT 'human',
  utm_source TEXT,
  props_json TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_name_time ON first_party_events (event_name, occurred_at);
