// Drizzle D1 schema definition (compiled by AppGraph scanner)
export interface TableDef {
  name: string
  columns: Record<string, string>
}

function sqliteTable(name: string, columns: Record<string, string>): TableDef {
  return { name, columns }
}

export const analyses = sqliteTable('analyses', {
  id: 'TEXT PRIMARY KEY',
  operation_id: 'TEXT NOT NULL UNIQUE',
  actor_key: 'TEXT NOT NULL',
  mode: 'TEXT NOT NULL',
  score: 'INTEGER NOT NULL',
  word_count: 'INTEGER NOT NULL',
  created_at: 'TEXT NOT NULL',
})

export const firstPartyEvents = sqliteTable('first_party_events', {
  event_id: 'TEXT PRIMARY KEY',
  event_name: 'TEXT NOT NULL',
  visitor_id: 'TEXT NOT NULL',
  path: 'TEXT NOT NULL',
  is_internal: 'INTEGER NOT NULL DEFAULT 0',
  traffic: 'TEXT NOT NULL DEFAULT "human"',
  utm_source: 'TEXT',
  props_json: 'TEXT NOT NULL DEFAULT "{}"',
  occurred_at: 'TEXT NOT NULL',
})

export const accounts = sqliteTable('accounts', {
  id: 'TEXT PRIMARY KEY',
  pro: 'INTEGER NOT NULL DEFAULT 0',
})
export const sessions = sqliteTable('sessions', {
  id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  expires: 'INTEGER NOT NULL',
})
export const demoOrders = sqliteTable('demo_orders', {
  account: 'TEXT PRIMARY KEY',
  created: 'INTEGER NOT NULL',
})
export const accountProfiles = sqliteTable('account_profiles', {
  account: 'TEXT PRIMARY KEY',
  email: 'TEXT',
  display_name: 'TEXT',
  company_name: 'TEXT',
  avatar_url: 'TEXT',
  created_at: 'INTEGER NOT NULL',
  updated_at: 'INTEGER NOT NULL',
})
export const billingOrders = sqliteTable('billing_orders', {
  id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  plan: 'TEXT NOT NULL',
  provider: 'TEXT NOT NULL DEFAULT "paddle"',
  amount_cents: 'INTEGER NOT NULL DEFAULT 0',
  currency: 'TEXT NOT NULL DEFAULT "USD"',
  status: 'TEXT NOT NULL',
  created_at: 'INTEGER NOT NULL',
})
export const paddleOrders = sqliteTable('paddle_orders', {
  transaction_id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  price_id: 'TEXT NOT NULL',
  status: 'TEXT NOT NULL',
})
export const paddleEvents = sqliteTable('paddle_events', {
  event_id: 'TEXT PRIMARY KEY',
  transaction_id: 'TEXT NOT NULL',
  event_type: 'TEXT NOT NULL',
  occurred_at: 'TEXT NOT NULL',
})
export const paddleSubscriptions = sqliteTable('paddle_subscriptions', {
  subscription_id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  customer_id: 'TEXT',
  price_id: 'TEXT',
  plan: 'TEXT NOT NULL DEFAULT "pro_monthly"',
  status: 'TEXT NOT NULL',
  current_period_end: 'TEXT',
  updated_at: 'TEXT NOT NULL',
})
export const paddleCustomers = sqliteTable('paddle_customers', {
  customer_id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  updated_at: 'TEXT NOT NULL',
})
export const paddleOrderMeta = sqliteTable('paddle_order_meta', {
  transaction_id: 'TEXT PRIMARY KEY',
  account: 'TEXT NOT NULL',
  plan: 'TEXT NOT NULL',
  subscription_id: 'TEXT',
  customer_id: 'TEXT',
  updated_at: 'TEXT NOT NULL',
})
export const paddleWebhookEvents = sqliteTable('paddle_webhook_events', {
  event_id: 'TEXT PRIMARY KEY',
  entity_id: 'TEXT NOT NULL',
  event_type: 'TEXT NOT NULL',
  occurred_at: 'TEXT NOT NULL',
})
