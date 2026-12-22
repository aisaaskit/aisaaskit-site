-- 0004_user_center.sql: Account profiles and unified billing orders
CREATE TABLE IF NOT EXISTS account_profiles (
  account TEXT PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  company_name TEXT,
  avatar_url TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS billing_orders (
  id TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  plan TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'paddle',
  amount_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_billing_orders_account_created
  ON billing_orders (account, created_at DESC);
