-- TAGVERIS preview D1 schema migration v1
-- Idempotent table/index creation; additive columns are applied conditionally below by the migration runner.
CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS manufacturers (id TEXT PRIMARY KEY, company_name TEXT NOT NULL, contact_email TEXT NOT NULL UNIQUE, country TEXT, website TEXT, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, iterations INTEGER NOT NULL DEFAULT 210000, role TEXT NOT NULL DEFAULT 'manufacturer', manufacturer_id TEXT, email_verified_at TEXT, status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT (datetime('now')), last_login_at TEXT);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), ip_hash TEXT, user_agent TEXT);
CREATE TABLE IF NOT EXISTS auth_tokens (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, purpose TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, manufacturer_id TEXT NOT NULL, public_code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, sku TEXT, description TEXT, category TEXT, image_key TEXT, status TEXT NOT NULL DEFAULT 'draft', manufactured_on TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS product_tags (id TEXT PRIMARY KEY, product_id TEXT NOT NULL, tag_type TEXT NOT NULL, tag_uid TEXT UNIQUE, secret_hash TEXT, status TEXT NOT NULL DEFAULT 'active', scan_limit INTEGER, scan_count INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS product_dpp (product_id TEXT PRIMARY KEY, composition TEXT, origin_country TEXT, batch_number TEXT, manufactured_on TEXT, supplier TEXT, care TEXT, extra TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS verifications (id TEXT PRIMARY KEY, product_id TEXT, tag_id TEXT, code_entered TEXT, result TEXT NOT NULL, country TEXT, region TEXT, city TEXT, ip_hash TEXT, user_agent TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS audit_log (id TEXT PRIMARY KEY, actor_user_id TEXT, actor_role TEXT, manufacturer_id TEXT, action TEXT NOT NULL, entity_type TEXT, entity_id TEXT, metadata TEXT, ip_hash TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, window_start INTEGER NOT NULL, count INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, company TEXT, message TEXT, source TEXT, ip TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, company TEXT, email TEXT, qty TEXT, tag_type TEXT, notes TEXT, source TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS email_outbox (id TEXT PRIMARY KEY, to_email TEXT, from_email TEXT, subject TEXT, purpose TEXT, status TEXT NOT NULL DEFAULT 'queued', error TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_users_manufacturer ON users(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_products_manufacturer ON products(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_tags_product ON product_tags(product_id);
CREATE INDEX IF NOT EXISTS idx_verifications_product ON verifications(product_id);
