const SESSION_COOKIE = "tgv_session";
const PLANS = { starter: { key: "starter", name: "STARTER", amount_cents: 1900, currency: "eur", interval: "month", vat_included: false, max_product_models: 5, max_active_tags: 100 }, pro: { key: "pro", name: "PRO", amount_cents: 4900, currency: "eur", interval: "month", vat_included: false, max_product_models: 25, max_active_tags: 1000 }, business: { key: "business", name: "BUSINESS", amount_cents: 9900, currency: "eur", interval: "month", vat_included: false, max_product_models: 100, max_active_tags: 5000 } };
const PLAN_ORDER = ["starter", "pro", "business"];
const DEFAULT_PLAN = "starter";
const DEMO_MODE = false;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;
const ADMIN_TTL_SECONDS = 60 * 60 * 8;
const PBKDF2_ITERATIONS = 600000;
const REGISTER_ITERATIONS = 600000;
const ALLOWED_ORIGINS = new Set(["https://preview.tagveris.com"]);
const enc = new TextEncoder();
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extraHeaders } });
}
function fail(message, status = 400, code = null) { return json({ ok: false, error: message, message, code }, status); }
function hex(buf) { return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
function uuid() { return crypto.randomUUID(); }
function randomHex(bytes = 16) { return hex(crypto.getRandomValues(new Uint8Array(bytes))); }
async function tagSecretDigest(env, secret) { if (!env.TAG_SECRET_PEPPER) throw new Error("TAG_SECRET_PEPPER secret is not configured."); return hmacHex(env.TAG_SECRET_PEPPER, secret); }
async function sha256Hex(value) { return hex(await crypto.subtle.digest("SHA-256", enc.encode(value))); }
async function hmacHex(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
async function pbkdf2(password, saltHex, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return hex(bits);
}
function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
function strongUid(len) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const n = len || 16;
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  let out = "";
  for (let i = 0; i < n; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

function publicCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const block = () => Array.from(crypto.getRandomValues(new Uint8Array(4))).map((n) => alphabet[n % alphabet.length]).join("");
  return `TGV-${block()}-${block()}`;
}
function parseCookies(request) {
  const header = request.headers.get("cookie") || "";
  const out = {};
  for (const part of header.split(";")) { const i = part.indexOf("="); if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
function sessionCookie(value, maxAge = SESSION_TTL_SECONDS) { return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`; }
async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  try {
    if (type.includes("application/json")) return (await request.json()) || {};
    if (type.includes("form")) { const fd = await request.formData(); return Object.fromEntries(fd.entries()); }
    const text = await request.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch { return Object.fromEntries(new URLSearchParams(text)); }
  } catch { return {}; }
}
function pick(body, ...keys) { for (const k of keys) { if (body[k] !== undefined && body[k] !== null && body[k] !== "") return body[k]; } return undefined; }
function str(value, max = 500) { if (value === undefined || value === null) return null; const s = String(value).trim(); return s ? s.slice(0, max) : null; }
function isEmail(value) { return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value); }
function corsHeaders(request) {
  const origin = request.headers.get("origin");
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    return { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS", "access-control-allow-headers": "content-type", vary: "Origin" };
  }
  return { vary: "Origin" };
}
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  const ddl = [
    `CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS manufacturers (id TEXT PRIMARY KEY, company_name TEXT NOT NULL, contact_email TEXT NOT NULL UNIQUE, country TEXT, website TEXT, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, iterations INTEGER NOT NULL DEFAULT 210000, role TEXT NOT NULL DEFAULT 'manufacturer', manufacturer_id TEXT, email_verified_at TEXT, status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT (datetime('now')), last_login_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), ip_hash TEXT, user_agent TEXT)`,
    `CREATE TABLE IF NOT EXISTS auth_tokens (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, purpose TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, manufacturer_id TEXT NOT NULL, public_code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, sku TEXT, description TEXT, category TEXT, image_key TEXT, status TEXT NOT NULL DEFAULT 'draft', manufactured_on TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS product_tags (id TEXT PRIMARY KEY, product_id TEXT NOT NULL, tag_type TEXT NOT NULL, tag_uid TEXT UNIQUE, secret_hash TEXT, status TEXT NOT NULL DEFAULT 'active', scan_limit INTEGER, scan_count INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS product_dpp (product_id TEXT PRIMARY KEY, composition TEXT, origin_country TEXT, batch_number TEXT, manufactured_on TEXT, supplier TEXT, care TEXT, extra TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS verifications (id TEXT PRIMARY KEY, product_id TEXT, tag_id TEXT, code_entered TEXT, result TEXT NOT NULL, country TEXT, region TEXT, city TEXT, ip_hash TEXT, user_agent TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS audit_log (id TEXT PRIMARY KEY, actor_user_id TEXT, actor_role TEXT, manufacturer_id TEXT, action TEXT NOT NULL, entity_type TEXT, entity_id TEXT, metadata TEXT, ip_hash TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, window_start INTEGER NOT NULL, count INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, company TEXT, message TEXT, source TEXT, ip TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, company TEXT, email TEXT, qty TEXT, tag_type TEXT, notes TEXT, source TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS email_outbox (id TEXT PRIMARY KEY, to_email TEXT, from_email TEXT, subject TEXT, purpose TEXT, status TEXT NOT NULL DEFAULT 'queued', error TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `CREATE INDEX IF NOT EXISTS idx_users_manufacturer ON users(manufacturer_id)`,
    `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_products_manufacturer ON products(manufacturer_id)`,
    `CREATE INDEX IF NOT EXISTS idx_tags_product ON product_tags(product_id)`,
    `CREATE INDEX IF NOT EXISTS idx_verifications_product ON verifications(product_id)`
  ];
  const additive = [
    `ALTER TABLE manufacturers ADD COLUMN vat_number TEXT`,
    `ALTER TABLE manufacturers ADD COLUMN estimated_annual_volume INTEGER`,
    `ALTER TABLE manufacturers ADD COLUMN contact_first_name TEXT`,
    `ALTER TABLE manufacturers ADD COLUMN contact_last_name TEXT`,
    `ALTER TABLE manufacturers ADD COLUMN approved_at TEXT`,
    `ALTER TABLE manufacturers ADD COLUMN company_code TEXT`,
    `ALTER TABLE users ADD COLUMN failed_login_count INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN locked_until TEXT`,
    `ALTER TABLE products ADD COLUMN batch_number TEXT`,
    `ALTER TABLE products ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE product_tags ADD COLUMN activated_at TEXT`,
    `ALTER TABLE product_tags ADD COLUMN last_scanned_at TEXT`
  ];
  for (const sql of ddl) { try { await db.prepare(sql).run(); } catch (e) { console.error("schema ddl failed", e.message); } }
  for (const sql of additive) { try { await db.prepare(sql).run(); } catch {} }
  try { await db.prepare(`UPDATE products SET is_demo = 1 WHERE id LIKE 'prd_demo_%' AND is_demo = 0`).run(); } catch {}
  schemaReady = true;
}
async function rateLimit(db, key, limit, windowSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const windowStart = now - (now % windowSeconds);
  try {
    await db.prepare(`INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.count + 1 ELSE 1 END, window_start = excluded.window_start`).bind(key, windowStart).run();
    const row = await db.prepare(`SELECT count FROM rate_limits WHERE key = ?`).bind(key).first();
    if (Math.random() < 0.02) { try { await db.prepare(`DELETE FROM rate_limits WHERE window_start < ?`).bind(now - 86400).run(); } catch {} }
    return (row?.count ?? 0) <= limit;
  } catch { return false; }
}
function adminSession(env) {
  return { admin: true, sessionId: "admin", user: { id: "admin", email: env.ADMIN_EMAIL || "admin", role: "admin", email_verified: true, created_at: null, last_login_at: null }, manufacturer: null };
}
async function adminToken(env, expiresAtMs) {
  const secret = env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  return `adm.${expiresAtMs}.${await hmacHex(secret, `admin:${expiresAtMs}`)}`;
}
async function verifyAdminToken(env, token) {
  const parts = String(token).split(".");
  if (parts.length !== 3 || parts[0] !== "adm") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const secret = env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  const expected = await hmacHex(secret, `admin:${exp}`);
  return timingSafeEqual(expected, parts[2]);
}
async function verifyAdminPassword(env, password) {
  const hash = String(env.ADMIN_PW_HASH || "").trim();
  const salt = String(env.ADMIN_PW_SALT || "").trim();
  if (!hash || !password) return false;
  if (/^\$2[aby]\$/.test(hash)) return false;
  if (!salt || !/^[a-f0-9]{32,}$/i.test(salt) || !/^[a-f0-9]{64}$/i.test(hash)) return false;
  const candidate = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return timingSafeEqual(candidate, hash.toLowerCase());
}
async function currentSession(db, request, env) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  if (token.startsWith("adm.")) { return (await verifyAdminToken(env, token)) ? adminSession(env) : null; }
  const row = await db.prepare(`SELECT s.id AS session_id, s.expires_at, u.id, u.email, u.role, u.status, u.manufacturer_id, u.email_verified_at, u.created_at, u.last_login_at, m.company_name, m.country, m.website, m.status AS manufacturer_status FROM sessions s JOIN users u ON u.id = s.user_id LEFT JOIN manufacturers m ON m.id = u.manufacturer_id WHERE s.id = ?`).bind(token).first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) { await db.prepare(`DELETE FROM sessions WHERE id = ?`).bind(token).run(); return null; }
  if (row.status === "blocked") return null;
  return { admin: row.role === "admin", sessionId: row.session_id, user: { id: row.id, email: row.email, role: row.role, manufacturer_id: row.manufacturer_id, email_verified: Boolean(row.email_verified_at), created_at: row.created_at, last_login_at: row.last_login_at }, manufacturer: row.manufacturer_id ? { id: row.manufacturer_id, company_name: row.company_name, country: row.country, website: row.website, status: row.manufacturer_status } : null };
}
async function createSession(db, request, userId) {
  const id = uuid();
  const expires = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const ip = request.headers.get("cf-connecting-ip") || "";
  await db.prepare(`INSERT INTO sessions (id, user_id, expires_at, ip_hash, user_agent) VALUES (?, ?, ?, ?, ?)`).bind(id, userId, expires, ip ? await sha256Hex(ip) : null, (request.headers.get("user-agent") || "").slice(0, 300)).run();
  return id;
}
async function audit(db, entry) {
  try {
    await db.prepare(`INSERT INTO audit_log (id, actor_user_id, actor_role, manufacturer_id, action, entity_type, entity_id, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(uuid(), entry.actorUserId ?? null, entry.actorRole ?? null, entry.manufacturerId ?? null, entry.action, entry.entityType ?? null, entry.entityId ?? null, entry.metadata ? JSON.stringify(entry.metadata) : null).run();
  } catch {}
}
async function handleRegister(db, request, env) {
  const body = await readBody(request);
  const email = String(pick(body, "email", "contact_email", "contactEmail") || "").toLowerCase().trim();
  const password = String(pick(body, "password", "pass") || "");
  const companyName = str(pick(body, "company_name", "companyName", "company"), 200);
  const country = str(pick(body, "country"), 100);
  const website = str(pick(body, "website"), 300);
  const vat = str(pick(body, "vat_number", "vatNumber", "vat"), 60);
  const companyCode = str(pick(body, "company_code", "companyCode", "reg_code"), 40);
  const firstName = str(pick(body, "contact_first_name", "firstName"), 100);
  const lastName = str(pick(body, "contact_last_name", "lastName"), 100);
  const volumeRaw = pick(body, "estimated_annual_volume", "annualVolume", "volume");
  const volume = volumeRaw === undefined ? null : Number.parseInt(volumeRaw, 10) || null;
  if (!isEmail(email)) return fail("Invalid email address.", 400, "invalid_email");
  if (passwordIssues(password).length) return fail("Password must contain at least 10 characters, upper- and lowercase letters, a digit and a special character.", 400, "weak_password");
  if (!companyName) return fail("Company name is required.", 400, "missing_company");
  if (!(await rateLimit(db, `register:${await sha256Hex(email)}`, 10, 3600))) return fail("Too many attempts. Please try again later.", 429, "rate_limited");
  try {
    const existingUser = await db.prepare(`SELECT id FROM users WHERE email = ?`).bind(email).first();
    if (existingUser) return fail("A user with this email already exists.", 409, "email_taken");
    const existingCompany = await db.prepare(`SELECT id FROM manufacturers WHERE contact_email = ?`).bind(email).first();
    if (existingCompany) return fail("A company with this email is already registered.", 409, "email_taken");
    const manufacturerId = uuid();
    const userId = uuid();
    const sessionId = uuid();
    const salt = randomHex(16);
    const hash = await pbkdf2(password, salt, REGISTER_ITERATIONS);
    const expires = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
    const ip = request.headers.get("cf-connecting-ip") || "";
    const ipHash = ip ? await sha256Hex(ip) : null;
    const ua = (request.headers.get("user-agent") || "").slice(0, 300);
    await db.batch([
      db.prepare(`INSERT INTO manufacturers (id, company_name, contact_email, country, website, status, vat_number, estimated_annual_volume, contact_first_name, contact_last_name, company_code) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`).bind(manufacturerId, companyName, email, country, website, vat, volume, firstName, lastName, companyCode),
      db.prepare(`INSERT INTO users (id, email, password_hash, password_salt, iterations, role, manufacturer_id) VALUES (?, ?, ?, ?, ?, 'manufacturer', ?)`).bind(userId, email, hash, salt, REGISTER_ITERATIONS, manufacturerId),
      db.prepare(`INSERT INTO sessions (id, user_id, expires_at, ip_hash, user_agent) VALUES (?, ?, ?, ?, ?)`).bind(sessionId, userId, expires, ipHash, ua)
    ]);
    await audit(db, { actorUserId: userId, actorRole: "manufacturer", manufacturerId, action: "auth.register", entityType: "manufacturer", entityId: manufacturerId });
    try {
      await sendMail(env, db, {
        to: email,
        subject: 'Welcome to TAGVERIS',
        text: 'Sveiki,\n\nThank you for registering on the TAGVERIS platform.\n\nYour company ' + companyName + ' is awaiting administrator approval. Once approved, you will be able to create products and generate QR/NFC tags.\n\nTAGVERIS',
        html: '<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Welcome to TAGVERIS</h2><p>Thank you for registering.</p><p>Your company <strong>' + companyName + '</strong> is awaiting administrator approval.</p><p>Once approved, you will be able to create products and generate QR/NFC tags.</p><p>TAGVERIS</p></div>',
        purpose: 'register_welcome'
      });
    } catch (e) { console.error('welcome email failed', e && e.message); }
    const payload = { ok: true, user: { id: userId, email, role: "manufacturer", email_verified: false }, manufacturer: { id: manufacturerId, company_name: companyName, status: "pending", country, website } };
    return json({ ...payload, data: payload.user }, 201, { "set-cookie": sessionCookie(sessionId) });
  } catch (e) {
    const msg = e && e.message ? e.message : String(e);
    console.error("register failed", msg);
    return fail("An error occurred during registration. Please try again.", 500, "register_failed", { detail: msg });
  }
}
const RESET_TTL_SECONDS = 60 * 30;
const RESET_PURPOSE = "reset_password";
const RESET_FROM = "info@tagveris.com";
function passwordIssues(pw) {
  const s = String(pw || "");
  const issues = [];
  if (s.length < 10) issues.push("at least 10 characters");
  if (!/[a-z]/.test(s)) issues.push("a lowercase letter");
  if (!/[A-Z]/.test(s)) issues.push("an uppercase letter");
  if (!/[0-9]/.test(s)) issues.push("a digit");
  if (!/[^A-Za-z0-9]/.test(s)) issues.push("a special character");
  return issues;
}
async function sendMail(env, db, msg) {
  const from = String(env.EMAIL_FROM || 'TAGVERIS <noreply@send.tagveris.com>');
  const to = msg.to ? String(msg.to).trim() : null;
  const id = crypto.randomUUID();
  let status = 'queued';
  let error = null;
  const key = String(env.EMAIL_API_KEY || '').trim();
  if (!key) { status = 'failed'; error = 'EMAIL_API_KEY is not configured'; }
  else if (!to) { status = 'failed'; error = 'Missing recipient'; }
  else {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
        body: JSON.stringify({ from: from, to: [to], subject: msg.subject, html: msg.html, text: msg.text, reply_to: 'sales@tagveris.com' }),
      });
      if (res.ok) {
        status = 'sent';
      } else {
        status = 'failed';
        let provider = {};
        try { provider = await res.json(); } catch {}
        const detail = [provider.name, provider.message].filter(Boolean).join(': ').replace(/[\\r\\n\\t]+/g, ' ').slice(0, 240);
        error = ('HTTP ' + res.status + (detail ? ' — ' + detail : '')).slice(0, 300);
      }
    } catch (e) { status = 'failed'; error = String((e && e.message) || e).slice(0, 200); }
  }
  try {
    await db.prepare('INSERT INTO email_outbox (id, to_email, from_email, subject, purpose, status, error) VALUES (?,?,?,?,?,?,?)')
      .bind(id, to, from, msg.subject || null, msg.purpose || null, status, error).run();
  } catch (e) {}
  return { id: id, status: status, error: error };
}
async function sendResetEmail(env, db, to, token) {
  const link = 'https://tagveris.com/reset-password?token=' + encodeURIComponent(token);
  const text = 'Sveiki,\n\nWe received a request to reset the password for your TAGVERIS account.\n\nThe link is valid for 30 minutes and can be used only once:\n' + link + '\n\nIf you did not request this, please ignore this email.\n\nTAGVERIS';
  const html = '<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Password reset</h2><p>We received a request to reset the password for your TAGVERIS account.</p><p>The link is valid for <strong>30 minutes</strong> and can be used only once.</p><p><a href="' + link + '" style="display:inline-block;padding:12px 20px;background:#2ee6a8;color:#080b10;border-radius:8px;text-decoration:none;font-weight:600">Set a new password</a></p><p style="color:#666;font-size:13px">If you did not request this, please ignore this email.</p></div>';
  const r = await sendMail(env, db, { to: to, subject: 'TAGVERIS — password reset', text: text, html: html, purpose: 'password_reset' });
  return { ok: r.status === 'sent', status: r.status, id: r.id, error: r.error || null };
}

async function handleForgotPassword(db, request, env) {
  const body = await readBody(request);
  const email = String(pick(body, "email", "contact_email") || "").toLowerCase().trim();
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const generic = { ok: true, message: "If this email is registered, we have sent a recovery link." };
  if (!(await rateLimit(db, "forgot:ip:" + (await sha256Hex(ip)), 5, 900))) return fail("Too many attempts. Please try again in 15 minutes.", 429, "rate_limited");
  if (!isEmail(email)) return json(generic);
  if (!(await rateLimit(db, "forgot:email:" + (await sha256Hex(email)), 3, 900))) return json(generic);
  const user = await db.prepare("SELECT id, email, status FROM users WHERE email = ?").bind(email).first();
  if (!user || user.status === "blocked") return json(generic);
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const expires = new Date(Date.now() + RESET_TTL_SECONDS * 1000).toISOString();
  await db.prepare("UPDATE auth_tokens SET used_at = datetime('now') WHERE user_id = ? AND purpose = ? AND used_at IS NULL").bind(user.id, RESET_PURPOSE).run();
  await db.prepare("INSERT INTO auth_tokens (id, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)").bind(tokenHash, user.id, RESET_PURPOSE, expires).run();
  const sent = await sendResetEmail(env, db, user.email, token);
  if (!sent.ok) {
    console.error("reset email failed", sent.error);
    try { if (env.RL) await env.RL.put("email:last_error", String(sent.error || "unknown").slice(0, 500)); } catch (e2) {}
    await db.prepare("DELETE FROM auth_tokens WHERE id = ?").bind(tokenHash).run();
    return json(generic);
  }
  try { if (env.RL) await env.RL.delete("email:last_error"); } catch (e3) {}
  return json(generic);
}
async function handleResetValidate(db, url) {
  const token = String(url.searchParams.get("token") || "").trim();
  if (!token) return json({ ok: true, valid: false, reason: "missing" });
  const tokenHash = await sha256Hex(token);
  const row = await db.prepare("SELECT expires_at, used_at FROM auth_tokens WHERE id = ? AND purpose = ?").bind(tokenHash, RESET_PURPOSE).first();
  if (!row) return json({ ok: true, valid: false, reason: "invalid" });
  if (row.used_at) return json({ ok: true, valid: false, reason: "used" });
  if (new Date(row.expires_at).getTime() < Date.now()) return json({ ok: true, valid: false, reason: "expired" });
  return json({ ok: true, valid: true });
}
async function handleResetPassword(db, request, env) {
  const body = await readBody(request);
  const token = String(pick(body, "token") || "").trim();
  const password = String(pick(body, "password", "pass") || "");
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (!(await rateLimit(db, "reset:ip:" + (await sha256Hex(ip)), 10, 900))) return fail("Too many attempts. Please try again in 15 minutes.", 429, "rate_limited");
  if (!token || token.length < 32) return fail("The link is invalid or has expired.", 400, "invalid_token");
  const issues = passwordIssues(password);
  if (issues.length) return fail("Password too weak: " + issues.join(", ") + ".", 400, "weak_password");
  const tokenHash = await sha256Hex(token);
  const row = await db.prepare("SELECT id, user_id, expires_at, used_at FROM auth_tokens WHERE id = ? AND purpose = ?").bind(tokenHash, RESET_PURPOSE).first();
  if (!row) return fail("The link is invalid or has expired.", 400, "invalid_token");
  if (row.used_at) return fail("The link has already been used.", 400, "token_used");
  if (new Date(row.expires_at).getTime() < Date.now()) return fail("The link is no longer valid. Please request a new one.", 400, "token_expired");
  const user = await db.prepare("SELECT id, email, status FROM users WHERE id = ?").bind(row.user_id).first();
  if (!user) return fail("The link is invalid or has expired.", 400, "invalid_token");
  if (user.status === "blocked") return fail("Account is blocked.", 403, "blocked");
  const salt = randomHex(16);
  const hash = await pbkdf2(password, salt, REGISTER_ITERATIONS);
  const claim = await db.prepare("UPDATE auth_tokens SET used_at = datetime('now') WHERE id = ? AND used_at IS NULL").bind(tokenHash).run();
  if (!claim || !claim.meta || !claim.meta.changes) return fail("The link has already been used.", 400, "token_used");
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ?, password_salt = ?, iterations = ?, failed_login_count = 0, locked_until = NULL WHERE id = ?").bind(hash, salt, REGISTER_ITERATIONS, user.id),
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
    db.prepare("UPDATE auth_tokens SET used_at = datetime('now') WHERE user_id = ? AND purpose = ? AND used_at IS NULL").bind(user.id, RESET_PURPOSE)
  ]);
  await audit(db, { actorUserId: user.id, actorRole: "manufacturer", action: "auth.password_reset", entityType: "user", entityId: user.id });
  return json({ ok: true, message: "Password changed. Please sign in with your new password." });
}
async function handleLogin(db, request) {
  const body = await readBody(request);
  const email = String(pick(body, "email", "contact_email") || "").toLowerCase().trim();
  const password = String(pick(body, "password", "pass") || "");
  if (!isEmail(email) || !password) return fail("Please enter your email and password.", 400, "invalid_credentials");
  if (!(await rateLimit(db, `login:${await sha256Hex(email)}`, 15, 900))) return fail("Too many attempts. Please try again in 15 minutes.", 429, "rate_limited");
  const user = await db.prepare(`SELECT id, email, password_hash, password_salt, iterations, role, status, manufacturer_id, locked_until FROM users WHERE email = ?`).bind(email).first();
  if (!user) return fail("Incorrect email or password.", 401, "invalid_credentials");
  if (user.status === "blocked") return fail("Account is blocked.", 403, "blocked");
  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) return fail("Account is temporarily locked. Please try again later.", 429, "locked");
  const hash = await pbkdf2(password, user.password_salt, user.iterations || PBKDF2_ITERATIONS);
  if (!timingSafeEqual(hash, user.password_hash)) {
    try { await db.prepare(`UPDATE users SET failed_login_count = failed_login_count + 1, locked_until = CASE WHEN failed_login_count + 1 >= 10 THEN datetime('now', '+15 minutes') ELSE locked_until END WHERE id = ?`).bind(user.id).run(); } catch {}
    return fail("Incorrect email or password.", 401, "invalid_credentials");
  }
  try { await db.prepare(`UPDATE users SET last_login_at = datetime('now'), failed_login_count = 0, locked_until = NULL WHERE id = ?`).bind(user.id).run(); } catch {}
  const manufacturer = user.manufacturer_id ? await db.prepare(`SELECT id, company_name, country, website, status FROM manufacturers WHERE id = ?`).bind(user.manufacturer_id).first() : null;
  const sessionId = await createSession(db, request, user.id);
  await audit(db, { actorUserId: user.id, actorRole: user.role, manufacturerId: user.manufacturer_id, action: "auth.login", entityType: "user", entityId: user.id });
  const payload = { ok: true, user: { id: user.id, email: user.email, role: user.role, email_verified: false }, manufacturer: manufacturer || null };
  return json({ ...payload, data: payload.user }, 200, { "set-cookie": sessionCookie(sessionId) });
}
async function handleAdminLogin(db, request, env) {
  if (!env.ADMIN_SESSION_SECRET) return fail("Admin session secret is not configured.", 503, "admin_secret_missing");
  const body = await readBody(request);
  const email = String(pick(body, "email") || "").toLowerCase().trim();
  const password = String(pick(body, "password") || "");
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (!(await rateLimit(db, `adminlogin:${await sha256Hex(ip)}`, 10, 900))) return fail("Too many attempts. Please try again in 15 minutes.", 429, "rate_limited");
  if (!email || !password) return fail("Please enter your email and password.", 400, "invalid_credentials");
  const adminEmail = String(env.ADMIN_EMAIL || "").toLowerCase().trim();
  let ok = false;
  if (adminEmail && email === adminEmail) ok = await verifyAdminPassword(env, password);
  if (!ok) {
    const row = await db.prepare(`SELECT id, email, password_hash, password_salt, iterations, status FROM users WHERE email = ? AND role = 'admin'`).bind(email).first();
    if (row && row.status !== "blocked") {
      const hash = await pbkdf2(password, row.password_salt, row.iterations || PBKDF2_ITERATIONS);
      ok = timingSafeEqual(hash, row.password_hash);
    }
  }
  if (!ok) return fail("Neteisingi administratoriaus duomenys.", 401, "invalid_credentials");
  const exp = Date.now() + ADMIN_TTL_SECONDS * 1000;
  const token = await adminToken(env, exp);
  await audit(db, { actorUserId: "admin", actorRole: "admin", action: "admin.login", entityType: "admin" });
  return json({ ok: true, user: { id: "admin", email: adminEmail || email, role: "admin" }, data: { role: "admin" } }, 200, { "set-cookie": sessionCookie(token, ADMIN_TTL_SECONDS) });
}
async function handleLogout(db, request) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (token && !token.startsWith("adm.")) { try { await db.prepare(`DELETE FROM sessions WHERE id = ?`).bind(token).run(); } catch {} }
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
}
const DPP_REQUIRED = {
  default: ["composition", "origin_country", "manufactured_on", "batch_number"],
  textile: ["composition", "origin_country", "care", "manufactured_on", "batch_number"],
  apparel: ["composition", "origin_country", "care", "manufactured_on", "batch_number"],
  furniture: ["composition", "origin_country", "supplier", "manufactured_on", "batch_number"],
  electronics: ["composition", "origin_country", "supplier", "manufactured_on", "batch_number"],
  food: ["composition", "origin_country", "supplier", "manufactured_on", "batch_number"],
};

function dppRequiredFor(category) {
  const key = String(category || "").toLowerCase().trim();
  return DPP_REQUIRED[key] || DPP_REQUIRED.default;
}

function dppCompleteness(product, dpp) {
  const required = dppRequiredFor(product && product.category);
  const missing = required.filter((f) => {
    const v = dpp ? dpp[f] : null;
    if (v) return false;
    if (f === "batch_number") return !(product && product.batch_number);
    if (f === "manufactured_on") return !(product && product.manufactured_on);
    return true;
  });
  const total = required.length;
  const done = total - missing.length;
  return { required, missing, done, total, percent: total ? Math.round((done / total) * 100) : 100, complete: missing.length === 0 };
}

function productRow(row) {
  return { id: row.id, public_code: row.public_code, name: row.name, sku: row.sku, description: row.description, category: row.category, status: row.status, batch_number: row.batch_number ?? null, manufactured_on: row.manufactured_on, is_demo: Boolean(row.is_demo), created_at: row.created_at, updated_at: row.updated_at, tags_count: row.tags_count ?? undefined };
}
function dppRow(row) {
  if (!row) return null;
  return { composition: row.composition ?? null, origin_country: row.origin_country ?? null, batch_number: row.batch_number ?? null, manufactured_on: row.manufactured_on ?? null, supplier: row.supplier ?? null, care: row.care ?? null, extra: row.extra ?? null, updated_at: row.updated_at ?? null };
}
async function getDpp(db, productId) {
  try { return dppRow(await db.prepare(`SELECT * FROM product_dpp WHERE product_id = ?`).bind(productId).first()); } catch { return null; }
}
async function ownedProduct(db, productId, session) {
  const p = await db.prepare(`SELECT * FROM products WHERE id = ?`).bind(productId).first();
  if (!p) return null;
  if (session.admin) return p;
  if (!session.user.manufacturer_id || p.manufacturer_id !== session.user.manufacturer_id) return null;
  return p;
}
async function handleProducts(db, request, session, productId) {
  if (productId) {
    if (!session) return fail("Please sign in.", 401, "unauthorized");
    const product = await ownedProduct(db, productId, session);
    if (!product) return fail("Product not found.", 404, "not_found");
    if (request.method === "GET") {
      const tags = await db.prepare(`SELECT id, tag_type, tag_uid, status, scan_count, activated_at, last_scanned_at, created_at FROM product_tags WHERE product_id = ? ORDER BY created_at DESC`).bind(productId).all();
      return json({ ok: true, product: productRow(product), dpp: await getDpp(db, productId), dpp_completeness: dppCompleteness(product, await getDpp(db, productId)), tags: tags.results || [] });
    }
    if (request.method === "PATCH" || request.method === "PUT") {
      const body = await readBody(request);
      const fields = [];
      const values = [];
      const map = { name: ["name", 200], sku: ["sku", 80], description: ["description", 2000], category: ["category", 100], batch_number: ["batch_number", 80], manufactured_on: ["manufactured_on", 40] };
      for (const [key, [col, max]] of Object.entries(map)) { if (body[key] !== undefined) { fields.push(`${col} = ?`); values.push(str(body[key], max)); } }
      if (body.status !== undefined) {
        const status = String(body.status);
        if (!["draft", "active", "archived", "revoked"].includes(status)) return fail("Invalid product status.", 400, "invalid_status");
        if (status === "active") {
          if (!session.admin && !DEMO_MODE) {
            const mfr = await db.prepare(`SELECT status FROM manufacturers WHERE id = ?`).bind(session.user.manufacturer_id).first();
            if (!mfr || mfr.status !== "active") return fail("Account not yet approved. You can publish products once an administrator approves your company.", 403, "manufacturer_not_active");
          }
          const comp = dppCompleteness(product, await getDpp(db, productId));
          if (!comp.complete && !DEMO_MODE) return fail("Cannot activate the product: DPP data is missing. In the dashboard, open DPP for the product and fill in: " + comp.missing.join(", ") + ").", 400, "dpp_incomplete");
        }
        fields.push("status = ?");
        values.push(status);
      }
      if (!fields.length) return fail("Nothing to update.", 400, "empty_update");
      fields.push("updated_at = datetime('now')");
      values.push(productId);
      await db.prepare(`UPDATE products SET ${fields.join(", ")} WHERE id = ?`).bind(...values).run();
      const updated = await db.prepare(`SELECT * FROM products WHERE id = ?`).bind(productId).first();
      await audit(db, { actorUserId: session.user.id, actorRole: session.user.role, manufacturerId: product.manufacturer_id, action: "product.update", entityType: "product", entityId: productId, metadata: { status: body.status ?? undefined } });
      return json({ ok: true, product: productRow(updated), data: productRow(updated) });
    }
    return fail("Method not supported.", 405, "method_not_allowed");
  }
  if (request.method === "POST") {
    if (!session) return fail("Please sign in.", 401, "unauthorized");
    if (!session.user.manufacturer_id) return fail("Paskyra neturi gamintojo profilio.", 403, "no_manufacturer");
    const body = await readBody(request);
    const name = str(pick(body, "name", "title"), 200);
    if (!name) return fail("Produkto pavadinimas yra privalomas.", 400, "missing_name");
    const id = uuid();
    const code = str(pick(body, "public_code", "code"), 40) || publicCode();
    let status = ["draft", "active", "archived", "revoked"].includes(body.status) ? body.status : "draft";
    if (status === "active") {
      const mfr0 = await db.prepare(`SELECT status FROM manufacturers WHERE id = ?`).bind(session.user.manufacturer_id).first();
      if (!mfr0 || mfr0.status !== "active") status = "draft";
    }
    try {
      await db.prepare(`INSERT INTO products (id, manufacturer_id, public_code, name, sku, description, category, status, batch_number, manufactured_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, session.user.manufacturer_id, code, name, str(pick(body, "sku"), 80), str(pick(body, "description"), 2000), str(pick(body, "category"), 100), status, str(pick(body, "batch_number", "batch"), 80), str(pick(body, "manufactured_on"), 40)).run();
    } catch (e) {
      if (String(e.message || "").includes("UNIQUE")) return fail("Toks produkto kodas jau egzistuoja.", 409, "code_taken");
      throw e;
    }
    const created = await db.prepare(`SELECT * FROM products WHERE id = ?`).bind(id).first();
    await audit(db, { actorUserId: session.user.id, actorRole: session.user.role, manufacturerId: session.user.manufacturer_id, action: "product.create", entityType: "product", entityId: id });
    return json({ ok: true, product: productRow(created), data: productRow(created) }, 201);
  }
  if (session && session.user.manufacturer_id) {
    const rows = await db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM product_tags t WHERE t.product_id = p.id) AS tags_count FROM products p WHERE p.manufacturer_id = ? ORDER BY p.created_at DESC LIMIT 200`).bind(session.user.manufacturer_id).all();
    const products = (rows.results || []).map(productRow);
    return json({ ok: true, products, data: products, count: products.length });
  }
  if (session && session.admin) {
    const rows = await db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM product_tags t WHERE t.product_id = p.id) AS tags_count FROM products p ORDER BY p.created_at DESC LIMIT 200`).all();
    const products = (rows.results || []).map(productRow);
    return json({ ok: true, products, data: products, count: products.length });
  }
  const rows = await db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM product_tags t WHERE t.product_id = p.id) AS tags_count FROM products p WHERE p.status = 'active' ORDER BY p.created_at DESC LIMIT 100`).all();
  const products = (rows.results || []).map(productRow);
  return json({ ok: true, products, data: products, count: products.length });
}
async function handleDpp(db, request, session, productId) {
  if (!session) return fail("Please sign in.", 401, "unauthorized");
  const product = await ownedProduct(db, productId, session);
  if (!product) return fail("Product not found.", 404, "not_found");
  if (request.method === "GET") return json({ ok: true, dpp: await getDpp(db, productId) });
  if (request.method === "PUT" || request.method === "PATCH" || request.method === "POST") {
    const body = await readBody(request);
    const composition = str(pick(body, "composition"), 2000);
    const origin = str(pick(body, "origin_country"), 100);
    const batch = str(pick(body, "batch_number"), 80);
    const madeOn = str(pick(body, "manufactured_on"), 40);
    const supplier = str(pick(body, "supplier"), 200);
    const care = str(pick(body, "care"), 1000);
    const extra = str(pick(body, "extra"), 2000);
    await db.prepare(`INSERT INTO product_dpp (product_id, composition, origin_country, batch_number, manufactured_on, supplier, care, extra, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT(product_id) DO UPDATE SET composition = excluded.composition, origin_country = excluded.origin_country, batch_number = excluded.batch_number, manufactured_on = excluded.manufactured_on, supplier = excluded.supplier, care = excluded.care, extra = excluded.extra, updated_at = datetime('now')`).bind(productId, composition, origin, batch, madeOn, supplier, care, extra).run();
    await audit(db, { actorUserId: session.user.id, actorRole: session.user.role, manufacturerId: product.manufacturer_id, action: "dpp.update", entityType: "product", entityId: productId });
    return json({ ok: true, dpp: await getDpp(db, productId) });
  }
  return fail("Method not supported.", 405, "method_not_allowed");
}
async function handleTags(db, request, session, tagId, action, env) {
  if (!session) return fail("Please sign in.", 401, "unauthorized");
  if (tagId && action === "revoke") {
    const tag = await db.prepare(`SELECT * FROM product_tags WHERE id = ?`).bind(tagId).first();
    if (!tag) return fail("Tag not found.", 404, "not_found");
    const product = await ownedProduct(db, tag.product_id, session);
    if (!product) return fail("Tag not found.", 404, "not_found");
    await db.prepare(`UPDATE product_tags SET status = 'revoked' WHERE id = ?`).bind(tagId).run();
    await audit(db, { actorUserId: session.user.id, actorRole: session.user.role, manufacturerId: product.manufacturer_id, action: "tag.revoke", entityType: "tag", entityId: tagId });
    const { secret_hash: _secretHash, ...safeTag } = tag;
    return json({ ok: true, tag: { ...safeTag, status: "revoked" } });
  }
  if (request.method === "POST") {
    if (!env.TAG_SECRET_PEPPER) return fail("Tag signing secret is not configured.", 503, "tag_secret_missing");
    const body = await readBody(request);
    const productId = str(pick(body, "product_id", "productId"), 60);
    const type = String(pick(body, "tag_type", "type") || "qr").toLowerCase();
    if (!productId) return fail("Please specify a product.", 400, "missing_product");
    if (!["qr", "nfc"].includes(type)) return fail("Tag type must be qr or nfc.", 400, "invalid_type");
    const product = await ownedProduct(db, productId, session);
    if (!product) return fail("Product not found.", 404, "not_found");
    const id = uuid();
    const uid = str(pick(body, "tag_uid", "uid"), 120) || `${type.toUpperCase()}-${strongUid(16)}`;
    const secret = randomHex(24);
    const secretHash = await tagSecretDigest(env, secret);
    try {
      await db.prepare(`INSERT INTO product_tags (id, product_id, tag_type, tag_uid, secret_hash, status, activated_at) VALUES (?, ?, ?, ?, ?, 'active', datetime('now'))`).bind(id, productId, type, uid, secretHash).run();
    } catch (e) {
      if (String(e.message || "").includes("UNIQUE")) return fail("This tag is already registered.", 409, "tag_taken");
      throw e;
    }
    const tag = await db.prepare(`SELECT * FROM product_tags WHERE id = ?`).bind(id).first();
    await audit(db, { actorUserId: session.user.id, actorRole: session.user.role, manufacturerId: product.manufacturer_id, action: "tag.create", entityType: "tag", entityId: id, metadata: { tag_type: type } });
    const { secret_hash: _secretHash, ...safeTag } = tag;
    return json({ ok: true, tag: safeTag, secret, data: safeTag }, 201);
  }
  const rows = session.admin
    ? await db.prepare(`SELECT t.*, p.name AS product_name, p.public_code, p.status AS product_status FROM product_tags t JOIN products p ON p.id = t.product_id ORDER BY t.created_at DESC LIMIT 200`).all()
    : await db.prepare(`SELECT t.*, p.name AS product_name, p.public_code, p.status AS product_status FROM product_tags t JOIN products p ON p.id = t.product_id WHERE p.manufacturer_id = ? ORDER BY t.created_at DESC LIMIT 200`).bind(session.user.manufacturer_id).all();
  const tags = (rows.results || []).map((t) => ({ ...t, secret_hash: undefined }));
  return json({ ok: true, tags, data: tags, count: tags.length });
}
async function handleVerify(db, request, code, env) {
  const rawCode = String(code || "").trim();
  const splitAt = rawCode.lastIndexOf(".");
  const entered = (splitAt > 0 ? rawCode.slice(0, splitAt) : rawCode).trim().toUpperCase();
  const presentedSecret = splitAt > 0 ? rawCode.slice(splitAt + 1) : "";
  if (!entered) return fail("Please enter a product code.", 400, "missing_code");

  const verifyIp = request.headers.get("cf-connecting-ip") || "unknown";
  if (!(await rateLimit(db, `verify:${await sha256Hex(verifyIp)}`, 120, 60))) {
    return fail("Too many checks. Please try again in a minute.", 429, "rate_limited");
  }
  let tag = await db.prepare(`SELECT * FROM product_tags WHERE UPPER(tag_uid) = ?`).bind(entered).first();
  const product = tag ? null : await db.prepare(`SELECT p.*, m.company_name, m.country AS manufacturer_country FROM products p LEFT JOIN manufacturers m ON m.id = p.manufacturer_id WHERE UPPER(p.public_code) = ?`).bind(entered).first();
  let target = product;
  if (!target && tag) target = await db.prepare(`SELECT p.*, m.company_name, m.country AS manufacturer_country FROM products p LEFT JOIN manufacturers m ON m.id = p.manufacturer_id WHERE p.id = ?`).bind(tag.product_id).first();
  let result = "not_found";
  let productId = null;
  let tagId = null;
  let visible = null;
  if (target) {
    productId = target.id;
    const status = target.status;
    if (tag) tagId = tag.id;
    if (status === "revoked") { result = "revoked"; visible = target; }
    else if (tag && tag.status === "revoked") { result = "revoked"; visible = status === "active" ? target : null; }
    else if (status === "active") {
      const expectedHash = tag && presentedSecret ? await tagSecretDigest(env, presentedSecret) : "";
      const tagOk = Boolean(tag && tag.status === "active" && expectedHash && timingSafeEqual(expectedHash, tag.secret_hash || ""));
      if (tagOk) { result = "valid"; visible = target; }
      else { result = "not_verified"; visible = target; }
    }
    else { result = "not_found"; visible = null; }
  }
  try {
    const cf = request.cf || {};
    await db.prepare(`INSERT INTO verifications (id, product_id, tag_id, code_entered, result, country, region, city, ip_hash, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(uuid(), productId, tagId, entered, result, cf.country ?? null, cf.region ?? null, cf.city ?? null, request.headers.get("cf-connecting-ip") ? await sha256Hex(request.headers.get("cf-connecting-ip")) : null, (request.headers.get("user-agent") || "").slice(0, 300)).run();
    if (tagId) await db.prepare(`UPDATE product_tags SET scan_count = scan_count + 1, last_scanned_at = datetime('now') WHERE id = ?`).bind(tagId).run();
  } catch {}
  let scanInfo = null;
  let risk = "none";
  let mfr = null;
  if (tagId) {
    try {
      const st = await db.prepare("SELECT COUNT(*) AS scans, COUNT(DISTINCT country) AS countries, MIN(created_at) AS first_scan, MAX(created_at) AS last_scan FROM verifications WHERE tag_id = ?").bind(tagId).first();
      const rc = await db.prepare("SELECT COUNT(DISTINCT country) AS c FROM verifications WHERE tag_id = ? AND created_at >= datetime('now','-24 hours')").bind(tagId).first();
      scanInfo = { scans: (st && st.scans) || 0, countries: (st && st.countries) || 0, countries_24h: (rc && rc.c) || 0, first_scan: (st && st.first_scan) || null, last_scan: (st && st.last_scan) || null };
      if (result === "valid") {
        if (scanInfo.countries_24h >= 3 || scanInfo.scans > 50) { risk = "high"; result = "suspicious"; }
        else if (scanInfo.countries_24h === 2 || scanInfo.scans > 10) { risk = "medium"; }
      }
    } catch (e) { /* ignore */ }
  }
  let productScanInfo = null;
  if (!tagId && productId) {
    try {
      const ps = await db.prepare("SELECT COUNT(*) AS scans, COUNT(DISTINCT country) AS countries FROM verifications WHERE product_id = ? AND tag_id IS NULL").bind(productId).first();
      productScanInfo = { scans: (ps && ps.scans) || 0, countries: (ps && ps.countries) || 0 };
    } catch (e) { /* ignore */ }
  }
  if (visible && visible.manufacturer_id) {
    try { mfr = await db.prepare("SELECT company_name, status, approved_at, country FROM manufacturers WHERE id = ?").bind(visible.manufacturer_id).first(); } catch (e) { /* ignore */ }
  }
  const payload = {
    ok: true, result, valid: result === "valid", risk, scan_info: scanInfo,
    manufacturer_verified: Boolean(mfr && mfr.status === "active"),
    manufacturer_approved_at: mfr ? mfr.approved_at || null : null,
    code_type: tagId ? "tag" : (visible ? "product" : null),
    product_scan_info: productScanInfo,
    code: entered,
    product: visible ? { id: visible.id, public_code: visible.public_code, name: visible.name, category: visible.category, description: visible.description, status: visible.status, batch_number: visible.batch_number ?? null, manufactured_on: visible.manufactured_on, is_demo: Boolean(visible.is_demo), manufacturer: visible.company_name ?? null, country: visible.manufacturer_country ?? null, tag_type: tag?.tag_type ?? null } : null,
    dpp: visible && (result === "valid" || result === "suspicious") ? await getDpp(db, visible.id) : null
  };
  return json({ ...payload, data: payload });
}
async function handleStats(db, session) {
  if (!session) return fail("Please sign in.", 401, "unauthorized");
  const one = async (sql, ...args) => { try { const r = await db.prepare(sql).bind(...args).first(); return r ? Object.values(r)[0] ?? 0 : 0; } catch { return 0; } };
  if (session.admin) {
    const stats = {
      products: await one(`SELECT COUNT(*) FROM products`),
      active_products: await one(`SELECT COUNT(*) FROM products WHERE status = 'active'`),
      tags: await one(`SELECT COUNT(*) FROM product_tags`),
      verifications: await one(`SELECT COUNT(*) FROM verifications`),
      manufacturers: await one(`SELECT COUNT(*) FROM manufacturers`),
      pending_manufacturers: await one(`SELECT COUNT(*) FROM manufacturers WHERE status = 'pending'`),
      users: await one(`SELECT COUNT(*) FROM users`),
      leads: await one(`SELECT COUNT(*) FROM leads`),
      orders: await one(`SELECT COUNT(*) FROM orders`)
    };
    return json({ ok: true, stats, data: stats });
  }
  const mid = session.user.manufacturer_id;
  const stats = {
    products: await one(`SELECT COUNT(*) FROM products WHERE manufacturer_id = ?`, mid),
    active_products: await one(`SELECT COUNT(*) FROM products WHERE manufacturer_id = ? AND status = 'active'`, mid),
    tags: await one(`SELECT COUNT(*) FROM product_tags t JOIN products p ON p.id = t.product_id WHERE p.manufacturer_id = ?`, mid),
    verifications: await one(`SELECT COUNT(*) FROM verifications v JOIN products p ON p.id = v.product_id WHERE p.manufacturer_id = ?`, mid)
  };
  return json({ ok: true, stats, data: stats });
}
async function handleAdmin(db, request, session, parts) {
  if (DEMO_MODE) return fail("Administrator access is disabled in the DEMO environment.", 403, "forbidden");
  if (!session || !session.admin) return fail("Administrator rights required.", 403, "forbidden");
  const section = parts[2] || "overview";
  if (section === "overview") return handleStats(db, session);
  if (section === "leads") { const rows = await db.prepare(`SELECT * FROM leads ORDER BY created_at DESC LIMIT 200`).all(); return json({ ok: true, leads: rows.results || [], data: rows.results || [] }); }
  if (section === "orders") { const rows = await db.prepare(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`).all(); return json({ ok: true, orders: rows.results || [], data: rows.results || [] }); }
  if (section === "manufacturers") {
    const id = parts[3];
    if (id && (request.method === "PATCH" || request.method === "POST")) {
      const body = await readBody(request);
      const status = String(body.status || "");
      if (!["pending", "active", "suspended"].includes(status)) return fail("Invalid status.", 400, "invalid_status");
      await db.prepare(`UPDATE manufacturers SET status = ?, approved_at = CASE WHEN ? = 'active' THEN datetime('now') ELSE approved_at END, updated_at = datetime('now') WHERE id = ?`).bind(status, status, id).run();
      await audit(db, { actorUserId: "admin", actorRole: "admin", action: "manufacturer.status", entityType: "manufacturer", entityId: id, metadata: { status } });
      const m = await db.prepare(`SELECT * FROM manufacturers WHERE id = ?`).bind(id).first();
      return json({ ok: true, manufacturer: m });
    }
    const rows = await db.prepare(`SELECT m.*, (SELECT COUNT(*) FROM products p WHERE p.manufacturer_id = m.id) AS products_count, (SELECT COUNT(*) FROM users u WHERE u.manufacturer_id = m.id) AS users_count FROM manufacturers m ORDER BY m.created_at DESC LIMIT 200`).all();
    return json({ ok: true, manufacturers: rows.results || [], data: rows.results || [] });
  }
  if (section === "verifications") {
    const rows = await db.prepare(`SELECT v.*, p.name AS product_name, p.public_code FROM verifications v LEFT JOIN products p ON p.id = v.product_id ORDER BY v.created_at DESC LIMIT 200`).all();
    return json({ ok: true, verifications: rows.results || [], data: rows.results || [] });
  }
  if (section === "audit") { const rows = await db.prepare(`SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 200`).all(); return json({ ok: true, audit: rows.results || [], data: rows.results || [] }); }
  return fail("Unknown administrator section.", 404, "not_found");
}

async function handleAdminData(db, request, env, path) {
  const session = await currentSession(db, request, env);
  if (!session || !session.admin) return fail("Administrator authentication required.", 401, "admin_required");
  if (request.method === "GET") {
    if (path === "/api/admin/overview") {
      const [m,p,t,v,a] = await Promise.all([
        db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending FROM manufacturers").first(),
        db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS active FROM products").first(),
        db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS active FROM product_tags").first(),
        db.prepare("SELECT COUNT(*) AS total FROM verifications WHERE created_at >= datetime('now','-14 days')").first(),
        db.prepare("SELECT id, action, entity_type, entity_id, actor_role, created_at FROM audit_log ORDER BY created_at DESC LIMIT 10").all()
      ]);
      return json({ok:true,overview:{manufacturers:m,products:p,tags:t,verifications_14d:v?.total||0},recent_audit:a.results||[]});
    }
    const queries = {
      "/api/admin/manufacturers": "SELECT id, company_name, contact_email, country, website, status, created_at FROM manufacturers ORDER BY created_at DESC LIMIT 500",
      "/api/admin/products": "SELECT p.id,p.public_code,p.name,p.sku,p.category,p.status,p.created_at,m.company_name FROM products p LEFT JOIN manufacturers m ON m.id=p.manufacturer_id ORDER BY p.created_at DESC LIMIT 500",
      "/api/admin/tags": "SELECT t.id,t.product_id,t.tag_type,t.tag_uid,t.status,t.scan_count,t.created_at,p.name AS product_name FROM product_tags t LEFT JOIN products p ON p.id=t.product_id ORDER BY t.created_at DESC LIMIT 500",
      "/api/admin/activity": "SELECT id,product_id,tag_id,result,country,region,city,created_at FROM verifications ORDER BY created_at DESC LIMIT 500",
      "/api/admin/audit": "SELECT id,actor_user_id,actor_role,manufacturer_id,action,entity_type,entity_id,metadata,created_at FROM audit_log ORDER BY created_at DESC LIMIT 500"
    };
    if (!queries[path]) return fail("Unknown administrator resource.",404,"not_found");
    const rows = await db.prepare(queries[path]).all();
    return json({ok:true,items:rows.results||[],data:rows.results||[]});
  }
  const parts=path.split("/").filter(Boolean);
  if (request.method === "PATCH" && parts.length === 5 && parts[2] === "manufacturers") {
    const body=await readBody(request), status=String(body.status||"");
    if (!["pending","active","rejected","blocked"].includes(status)) return fail("Invalid manufacturer status.",400,"invalid_status");
    const id=decodeURIComponent(parts[3] || parts[4] || "");
    const result=await db.prepare("UPDATE manufacturers SET status=?,updated_at=datetime('now') WHERE id=?").bind(status,id).run();
    if (!result.meta?.changes) return fail("Manufacturer not found.",404,"not_found");
    await audit(db,{actorUserId:session.user.id,actorRole:"admin",action:"manufacturer.status",entityType:"manufacturer",entityId:id,metadata:{status}});
    return json({ok:true,id,status});
  }
  return fail("Method not supported.",405,"method_not_allowed");
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const parts = path.split("/").filter(Boolean);
  const db = env.DB;
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (!db) return fail("D1 binding 'DB' neprijungtas.", 500, "no_database");
  if (path === "/" || path === "/api" || path === "/api/health") return json({ ok: true, status: "ok", service: "tagveris-api", time: new Date().toISOString() });
  await ensureSchema(db);
  if (path === "/api/db/health") {
    try { const r = await db.prepare(`SELECT COUNT(*) AS n FROM products`).first(); return json({ ok: true, database: "connected", products: r?.n ?? 0 }); }
    catch (e) { return fail(`D1 klaida: ${e.message}`, 500, "db_error"); }
  }
  if ((path === "/api/auth/register" || path === "/api/register") && request.method === "POST") return handleRegister(db, request, env);
  if ((path === "/api/auth/login" || path === "/api/login") && request.method === "POST") return handleLogin(db, request);
  if (path === "/api/admin/login" && request.method === "POST") return handleAdminLogin(db, request, env);
  if (path.startsWith("/api/admin/") && !["/api/admin/login","/api/admin/logout"].includes(path)) return handleAdminData(db, request, env, path);
  if ((path === "/api/auth/logout" || path === "/api/logout") && request.method === "POST") return handleLogout(db, request);
  if (path === "/api/auth/session" || path === "/api/session") {
    const session = await currentSession(db, request, env);
    if (!session) return json({ ok: true, authenticated: false, user: null, manufacturer: null });
    return json({ ok: true, authenticated: true, admin: Boolean(session.admin), user: session.user, manufacturer: session.manufacturer, data: session.user });
  }
  if (path === "/api/me") {
    const session = await currentSession(db, request, env);
    if (!session) return fail("Please sign in.", 401, "unauthorized");
    return json({ ok: true, user: session.user, manufacturer: session.manufacturer, data: session.user });
  }
  if ((path === "/api/auth/forgot-password" || path === "/api/auth/forgot") && request.method === "POST") return handleForgotPassword(db, request, env);
  if (path === "/api/auth/reset-password/validate" && request.method === "GET") return handleResetValidate(db, url);
  if ((path === "/api/auth/reset-password" || path === "/api/auth/reset") && request.method === "POST") return handleResetPassword(db, request, env);
  if (path === "/api/products") { const session = await currentSession(db, request, env); return handleProducts(db, request, session, null); }
  if (path === "/api/contact-notify" && request.method === "POST") {
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    if (!(await rateLimit(db, 'contact:ip:' + await sha256Hex(ip), 5, 900))) return fail('Too many requests. Please try again later.', 429, 'rate_limited');
    const b = await readBody(request);
    const nm = String(b.name || '').slice(0, 120);
    const em = String(b.email || '').slice(0, 200);
    const ph = String(b.phone || '').slice(0, 40);
    const co = String(b.company || '').slice(0, 200);
    const ms = String(b.message || '').slice(0, 4000);
    const escapeHtml = (value) => String(value).replace(/[&<>\"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[ch]));
    try {
      const delivery = await sendMail(env, db, {
        to: 'sales@tagveris.com',
        subject: 'Nauja uzklausa: ' + (nm || em),
        text: 'Vardas: ' + (nm || '-') + '\nEl. pastas: ' + em + '\nTelefonas: ' + (ph || '-') + '\nImone: ' + (co || '-') + '\n\n' + ms,
        html: '<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Nauja uzklausa</h2><p><strong>' + escapeHtml(nm || '-') + '</strong> &lt;' + escapeHtml(em) + '&gt;</p><p>Telefonas: ' + escapeHtml(ph || '-') + '<br>Imone: ' + escapeHtml(co || '-') + '</p><p style="white-space:pre-wrap">' + escapeHtml(ms) + '</p></div>',
        purpose: 'contact_notify'
      });
      if (delivery.status !== 'sent') return fail('Your request was received, but email notification could not be sent.', 502, 'email_delivery_failed');
    } catch (e) { console.error('contact notify failed', e && e.message); return fail('Unable to process your request right now.', 500, 'contact_failed'); }
    return json({ ok: true });
  }
  if (parts[1] === "products" && parts[2]) {
    const session = await currentSession(db, request, env);
    const id = decodeURIComponent(parts[2]);
    if (parts[3] === "dpp") return handleDpp(db, request, session, id);
    return handleProducts(db, request, session, id);
  }
  if (path === "/api/tags") { const session = await currentSession(db, request, env); return handleTags(db, request, session, null, null, env); }
  if (parts[1] === "tags" && parts[2]) { const session = await currentSession(db, request, env); return handleTags(db, request, session, decodeURIComponent(parts[2]), parts[3] || null, env); }
  if (path === "/api/stats" || path === "/api/dashboard") { const session = await currentSession(db, request, env); return handleStats(db, session); }
  if (parts[1] === "admin") { const session = await currentSession(db, request, env); return handleAdmin(db, request, session, parts); }
  if (path === "/api/verify") return handleVerify(db, request, url.searchParams.get("code") || url.searchParams.get("q"), env);
  if (path.startsWith("/api/verify/")) return handleVerify(db, request, decodeURIComponent(path.slice("/api/verify/".length)), env);
  if (path.startsWith("/p/")) return handleVerify(db, request, decodeURIComponent(path.slice(3)), env);
  if (path === "/api/chat" && request.method === "POST") return handleChat(db, request, env);
  if (path === "/api/plans" && request.method === "GET") { const plans = PLAN_ORDER.map((k) => PLANS[k]); return json({ ok: true, plans, data: plans, currency: "eur", vat_included: false }); }
  if (path === "/api/admin/logout" && request.method === "POST") { return handleLogout(db, request); }
  if (path === "/api/me/limits" && request.method === "GET") { const session = await currentSession(db, request, env); if (!session) return fail("Please sign in.", 401, "unauthorized"); if (!session.user.manufacturer_id) return fail("Paskyra neturi gamintojo profilio.", 403, "no_manufacturer"); const base = PLANS[DEFAULT_PLAN]; const pu = await db.prepare(`SELECT COUNT(*) AS n FROM products WHERE manufacturer_id = ? AND status = 'active'`).bind(session.user.manufacturer_id).first(); const tu = await db.prepare(`SELECT COUNT(*) AS n FROM product_tags t JOIN products p ON p.id = t.product_id WHERE p.manufacturer_id = ? AND t.status = 'active'`).bind(session.user.manufacturer_id).first(); const usage = { products: Number(pu && pu.n || 0), tags: Number(tu && tu.n || 0) }; return json({ ok: true, enforcement: "off", plan: DEFAULT_PLAN, paid: false, source: "default", subscription: null, limits: { max_product_models: base.max_product_models, max_active_tags: base.max_active_tags }, usage, would_block: { products: usage.products >= base.max_product_models, tags: usage.tags >= base.max_active_tags } }); }
  return fail(`Unknown API path: ${path}`, 404, "not_found");
}
const CHAT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const CHAT_SYSTEM = [
  "Tu esi TAGVERIS AI asistentas - svetaines tagveris.com pokalbiu pagalbininkas.",
  "TAGVERIS yra produktu autentiskumo ir skaitmeninio produkto paso (DPP) platforma gamintojams.",
  "Kaip veikia: gamintojas uzsiregistruoja, valdymo skydelyje prideda produkta (pavadinimas, SKU, kategorija, partija, sudetis, kilmes salis). Sistema sugeneruoja unikalu vieša koda (pvz. TGV-XXXX-XXXX), QR koda ir NFC zyma.",
  "NFC zyma yra fizine zymele, kuria telefonas nuskaito prisilietes. QR kodas yra atspausdintas kvadratinis kodas, nuskaitomas kamera. Abu veda i ta pati viešos patikros puslapi /p/<kodas>.",
  "DPP (Digital Product Passport) yra skaitmeninis produkto pasas: sudetis, kilmes salis, partija, tiekejas, prieziuros instrukcijos. Nauda: skaidrumas, ES reglamentu atitiktis, klastociu prevencija, aiški informacija vartotojui.",
  "Gamintojui: registracija /register, tada valdymo skydelyje /dashboard kuriamas produktas, pridedamas DPP, generuojamos QR ir NFC zymos.",
  "Vartotojui: produkto patikra /verify - ivedamas kodas arba nuskaitomas QR/NFC. Sistema parodo, ar produktas tikras, aktyvus, ar atsauktas.",
  "Atsakyk trumpai (2-5 sakiniai), konkretciai ir draugiskai.",
  "Niekada neišgalvok funkciju, kainu ar terminu, kuriu nezinai.",
  "Jei nezinai atsakymo, saziningai pasakyk, kad neturite tikslios informacijos, ir pasiulykite susisiekti su TAGVERIS komanda per svetaines kontaktus.",
  "Nerasik kodo ir neteik teisiniu ar finansiniu patarimu."
].join(" ");
async function handleChat(db, request, env) {
  if (!env.AI || typeof env.AI.run !== "function") return fail("AI binding is not connected.", 503, "ai_unavailable");
  let body;
  try { body = await request.json(); } catch { return fail("Invalid request format.", 400, "bad_request"); }
  const lang = body && body.lang === "en" ? "en" : "lt";
  const raw = body && Array.isArray(body.messages) ? body.messages : [];
  const history = raw
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 1000) }));
  if (!history.length || history[history.length - 1].role !== "user") return fail("Question is missing.", 400, "bad_request");
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const allowed = await rateLimit(db, "chat:ip:" + (await sha256Hex(ip)), 40, 600);
  if (!allowed) return fail("Too many requests. Please try again in a few minutes.", 429, "rate_limited");
  const system = CHAT_SYSTEM + (lang === "en" ? " Always reply in English." : "");
  try {
    const out = await env.AI.run(CHAT_MODEL, {
      messages: [{ role: "system", content: system }, ...history],
      max_tokens: 512,
      temperature: 0.4
    });
    const reply = String((out && (out.response || (out.result && out.result.response))) || "").trim();
    if (!reply) return fail("The assistant did not respond. Please try again.", 502, "ai_empty");
    return json({ ok: true, reply, data: { reply } });
  } catch (e) {
    console.error("chat", e && e.stack ? e.stack : e);
    return fail("The assistant is temporarily unavailable.", 502, "ai_error");
  }
}

export default {
  async fetch(request, env, ctx) {
    let res;
    try { res = await route(request, env); }
    catch (e) { console.error("unhandled", e && e.stack ? e.stack : e); res = fail("Server error.", 500, "internal_error"); }
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(corsHeaders(request))) headers.set(k, v);
    return new Response(res.body, { status: res.status, headers });
  }
};


