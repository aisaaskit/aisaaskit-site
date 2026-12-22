-- 0005_paddle_subscriptions.sql: Incremental Paddle subscription, customer, order metadata, and webhook idempotency tables
CREATE TABLE IF NOT EXISTS paddle_subscriptions (
  subscription_id TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  customer_id TEXT,
  price_id TEXT,
  plan TEXT NOT NULL DEFAULT 'pro_monthly',
  status TEXT NOT NULL,
  current_period_end TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_paddle_subscriptions_account
  ON paddle_subscriptions (account, status);
CREATE INDEX IF NOT EXISTS idx_paddle_subscriptions_customer
  ON paddle_subscriptions (customer_id);
CREATE TABLE IF NOT EXISTS paddle_customers (
  customer_id TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_paddle_customers_account
  ON paddle_customers (account);
CREATE TABLE IF NOT EXISTS paddle_order_meta (
  transaction_id TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  plan TEXT NOT NULL,
  subscription_id TEXT,
  customer_id TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_paddle_order_meta_account
  ON paddle_order_meta (account, plan);
CREATE INDEX IF NOT EXISTS idx_paddle_order_meta_subscription
  ON paddle_order_meta (subscription_id);
CREATE TABLE IF NOT EXISTS paddle_webhook_events (
  event_id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);
