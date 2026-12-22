-- Local development seed data (never executed against production)
CREATE TABLE IF NOT EXISTS analyses (
  id TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL,
  actor_key TEXT NOT NULL,
  mode TEXT NOT NULL,
  score INTEGER NOT NULL,
  word_count INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO analyses (id, operation_id, actor_key, mode, score, word_count, created_at)
VALUES ('seed-001', 'op-seed-001', 'seed-local', 'quick', 92, 128, '2026-12-20T00:00:00.000Z');
