CREATE TABLE IF NOT EXISTS paddle_orders (
  transaction_id TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES accounts(id),
  price_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','paid','revoked'))
);
CREATE INDEX IF NOT EXISTS paddle_account_status ON paddle_orders(account,status);
CREATE TABLE IF NOT EXISTS paddle_events (
  event_id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL REFERENCES paddle_orders(transaction_id),
  event_type TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);
