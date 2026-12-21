// FXA DARK — OSINT Security Bot v12.0.0
// Authorized email self-audits and public-domain DNS checks only.
'use strict';

const TelegramBot = require('node-telegram-bot-api');
const { Pool } = require('pg');
const axios = require('axios');
const http = require('http');

const BOT_TOKEN = process.env.BOT_TOKEN;
const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_IDS = (process.env.ADMIN_ID || '123456789').split(',').map(x => x.trim()).filter(x => /^\d+$/.test(x));
const SUPPORT_USERNAME = (process.env.SUPPORT_USERNAME || 'AshikurFXA').replace(/^@/, '');
const PORT = Number(process.env.PORT || 10000);

const CHANNEL_1_LINK = 'https://t.me/mafia_cyber_world';
const CHANNEL_2_LINK = 'https://t.me/FXA_DARKBackup';
const START_VID = 'http://hc1.checker.in/file2link/videos/file_728042.mp4';
const LURE_VID = 'http://hc1.checker.in/file2link/videos/file_728044.mp4';
const XON_API_URL = 'https://api.xposedornot.com/v1';
const DNS_API = 'https://dns.google/resolve';
const DAILY_BONUS = 10;
const REFERRAL_BONUS = 25;
const RATE_LIMIT_LOOKUP = 5;
const SESSION_TTL = 5 * 60 * 1000;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

if (!BOT_TOKEN || !DATABASE_URL) {
  console.error('BOT_TOKEN and DATABASE_URL are required.');
  process.exit(1);
}

const ssl = /dpg-[a-z0-9-]+-a/i.test(DATABASE_URL) && !/\.render\.com/i.test(DATABASE_URL)
  ? false : { rejectUnauthorized: false };
const connectionString = DATABASE_URL
  .replace(/[?&]sslmode=[^&]*/gi, '')
  .replace(/[?&]channel_binding=[^&]*/gi, '')
  .replace(/\?&/, '?')
  .replace(/[?&]$/, '');

const pool = new Pool({ connectionString, ssl, max: 10, connectionTimeoutMillis: 10000, idleTimeoutMillis: 30000 });
const api = axios.create({ timeout: 20000, maxRedirects: 3, maxContentLength: MAX_VIDEO_BYTES, headers: { 'User-Agent': 'FXA-DARK/12.0.0' } });
const sessions = new Map();
const videoCache = new Map();
let bot;
let botUsername = '';

const WELCOME_CAPTION = `☠️ ═══ 𝙁𝙓𝘼 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 ═══ ☠️

⛧ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 𝘼𝘾𝘾𝙀𝙎𝙎 𝙂𝘼𝙏𝙀 ⛧

🚨 𝙎𝙔𝙎𝙏𝙀𝙈 𝙒𝘼𝙍𝙉𝙄𝙉𝙂 🚨

⚠️ Warning! You are standing at the gate of PHANTOM SYSTEM. 🕷️

🔒 To enter the main command center, you must join both channels below. ☠️

━━━━━━━━━━━━━━━━━━

☠️ 𝘼𝘾𝘾𝙀𝙎𝙎 𝙋𝙍𝙊𝙏𝙊𝘾𝙊𝙇 ⚔️

⛧ 🔴 𝙎𝙏𝙀𝙋 01 — 𝙊𝙁𝙁𝙄𝘾𝙄𝘼𝙇 𝘾𝙃𝘼𝙉𝙉𝙀𝙇

⛧ 🔵 𝙎𝙏𝙀𝙋 02 — 𝘽𝘼𝘾𝙆𝙐𝙋 𝘾𝙃𝘼𝙉𝙉𝙀𝙇

⛧ 🟢 𝙎𝙏𝙀𝙋 03 — 𝙑𝙀𝙍𝙄𝙁𝙔 𝘼𝘾𝘾𝙀𝙎𝙎

━━━━━━━━━━━━━━━━━━

🩸 After joining both channels, click VERIFY. 🔓

⚡ The system will verify your membership.

☠️ Once VERIFIED, PHANTOM COMMAND CENTER will unlock for you. 🔥

━━━━━━━━━━━━━━━━━━

⚡ 𝙔𝙊𝙐𝙍 𝘼𝘾𝘾𝙀𝙎𝙎.
🩸 𝙔𝙊𝙐𝙍 𝙄𝘿𝙀𝙉𝙏𝙄𝙏𝙔.
☠️ 𝙔𝙊𝙐𝙍 𝙋𝙃𝘼𝙉𝙏𝙊𝙈.`;

const MAIN_MENU_CAPTION = `☠️ ═══ 𝙁𝙓𝘼 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 ═══ ☠️

⛧ 𝙒𝙀𝙇𝘾𝙊𝙈𝙀 𝙏𝙊 𝙏𝙃𝙀 𝘿𝘼𝙍𝙆 𝙎𝙄𝘿𝙀 ⛧

「 ⚡ 𝙎𝙔𝙎𝙏𝙀𝙈 𝘼𝘾𝘾𝙀𝙎𝙎 𝙂𝙍𝘼𝙉𝙏𝙀𝘿 ⚡ 」

⚠️ You have entered a world where
behind every piece of information lies
an unknown mystery. 🕷️

☠️ Here silence is power,
🩸 information is identity,
⚡ and technology is our weapon. 🔥

━━━━━━━━━━━━━━━━━━

◈ 👑 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 𝘾𝙊𝙈𝙈𝘼𝙉𝘿 𝘾𝙀𝙉𝙏𝙀𝙍
◈ 🔍 𝙓𝙋𝙊𝙎𝙀𝘿𝙊𝙍𝙉𝙊𝙏 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 𝙎𝙔𝙎𝙏𝙀𝙈
◈ 🧠 𝙄𝙉𝙏𝙀𝙇𝙇𝙄𝙂𝙀𝙉𝘾𝙀 • 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 • 𝙏𝙀𝘾𝙃𝙉𝙊𝙇𝙊𝙂𝙔
◈ 🕸️ 𝘼𝘿𝙑𝘼𝙉𝘾𝙀𝘿 𝙊𝙎𝙄𝙉𝙏 𝙎𝙔𝙎𝙏𝙀𝙈

━━━━━━━━━━━━━━━━━━

🩸 𝘾𝙃𝙊𝙊𝙎𝙀 𝙔𝙊𝙐𝙍 𝘿𝙀𝙎𝙏𝙄𝙉𝘼𝙏𝙄𝙊𝙉 ⚔️

Select your desired system from the command menu below. 🎯

⚡ 𝙉𝙊 𝙇𝙄𝙈𝙄𝙏𝙎. 𝙊𝙉𝙇𝙔 𝙄𝙉𝙏𝙀𝙇𝙇𝙄𝙂𝙀𝙉𝘾𝙀. 🔥
☠️ 𝙋𝙊𝙒𝙀𝙍𝙀𝘿 𝘽𝙔 𝙁𝙓𝘼 𝘿𝘼𝙍𝙆 ☠️`;

const REPLY_MAP = {
  '🩵 📧 Email Lookup': 'email_lookup',
  '🟢 👤 Username Lookup': 'username_lookup',
  '🔴 📞 Phone Lookup': 'phone_lookup',
  '🩵 🌐 Domain Lookup': 'domain_lookup',
  '🔴 🛡 Breach Detection': 'breach_detection',
  '🟢 📚 Breach Sources': 'breach_sources',
  '🟣 📊 Search Statistics': 'search_stats',
  '🔴 🕒 Search History': 'search_history',
  '🟢 🎁 Refer & Earn': 'refer',
  '🟡 💰 My Balance': 'balance',
  '🩵 👤 My Profile': 'profile',
  '🟢 🆘 Support': 'support'
};

const ADMIN_MAP = {
  '🟣 📊 Bot Statistics': 'stats', '🩵 👥 User Info': 'userinfo',
  '🔴 🚫 Block User': 'block', '🟢 ✅ Unblock User': 'unblock',
  '🟢 💰 Add Balance': 'addbal', '🔴 💸 Remove Balance': 'rembal',
  '🟣 📢 Broadcast': 'broadcast', '🟢 🎁 Referral Mgmt': 'referral',
  '🟡 🚀 Bonus Mgmt': 'bonus', '🩵 📡 Channel Mgmt': 'channels',
  '🟡 ⭐ Star Rating Mgmt': 'rating', '🔴 📊 Usage History': 'usage',
  '🩵 🎛 Service Toggle': 'services', '🟣 🔌 API Management': 'api',
  '🔴 🔙 Close Admin': 'close'
};

const SERVICE_KEYS = ['email_lookup', 'username_lookup', 'phone_lookup', 'domain_lookup', 'breach_detection', 'breach_sources', 'search_stats', 'search_history', 'refer', 'balance', 'profile', 'support'];
const MAIN_KEYBOARD = {
  keyboard: [
    [{ text: '🩵 📧 Email Lookup' }, { text: '🟢 👤 Username Lookup' }],
    [{ text: '🔴 📞 Phone Lookup' }, { text: '🩵 🌐 Domain Lookup' }],
    [{ text: '🔴 🛡 Breach Detection' }, { text: '🟢 📚 Breach Sources' }],
    [{ text: '🟣 📊 Search Statistics' }, { text: '🔴 🕒 Search History' }],
    [{ text: '🟢 🎁 Refer & Earn' }, { text: '🟡 💰 My Balance' }],
    [{ text: '🩵 👤 My Profile' }, { text: '🟢 🆘 Support' }]
  ],
  resize_keyboard: true, is_persistent: true, one_time_keyboard: false
};
const ADMIN_KEYBOARD = {
  keyboard: [
    [{ text: '🟣 📊 Bot Statistics' }, { text: '🩵 👥 User Info' }],
    [{ text: '🔴 🚫 Block User' }, { text: '🟢 ✅ Unblock User' }],
    [{ text: '🟢 💰 Add Balance' }, { text: '🔴 💸 Remove Balance' }],
    [{ text: '🟣 📢 Broadcast' }, { text: '🟢 🎁 Referral Mgmt' }],
    [{ text: '🟡 🚀 Bonus Mgmt' }, { text: '🩵 📡 Channel Mgmt' }],
    [{ text: '🟡 ⭐ Star Rating Mgmt' }, { text: '🔴 📊 Usage History' }],
    [{ text: '🩵 🎛 Service Toggle' }, { text: '🟣 🔌 API Management' }],
    [{ text: '🔴 🔙 Close Admin' }]
  ],
  resize_keyboard: true, is_persistent: true, one_time_keyboard: false
};
const BACK_INLINE = { inline_keyboard: [[{ text: '🩵 🔙 Back to Main Menu', callback_data: 'back_main' }]] };

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isAdmin = id => ADMIN_IDS.includes(String(id));

async function db(sql, params = []) { return pool.query(sql, params); }

async function initDatabase() {
  let ready = false;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try { await db('SELECT 1'); ready = true; break; }
    catch (err) {
      console.error(`Database attempt ${attempt}/5 failed: ${err.message}`);
      if (attempt < 5) await sleep(1000 * (2 ** (attempt - 1)));
    }
  }
  if (!ready) throw new Error('PostgreSQL connection failed after five attempts.');

  await db(`CREATE TABLE IF NOT EXISTS users (
    telegram_id BIGINT PRIMARY KEY, username TEXT, first_name TEXT, last_name TEXT,
    language TEXT DEFAULT 'en', balance NUMERIC(12,2) DEFAULT 0,
    referral_count INT DEFAULT 0, referred_by BIGINT, is_blocked BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE, last_daily_bonus TIMESTAMP, last_lookup_at TIMESTAMP,
    rating INT, rating_at TIMESTAMP, join_date TIMESTAMP DEFAULT NOW()
  )`);
  await db(`CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL, amount NUMERIC(12,2) NOT NULL,
    type TEXT NOT NULL, description TEXT, created_at TIMESTAMP DEFAULT NOW()
  )`);
  await db(`CREATE TABLE IF NOT EXISTS usage_history (
    id BIGSERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL, service TEXT NOT NULL,
    query_value TEXT, status TEXT DEFAULT 'success', created_at TIMESTAMP DEFAULT NOW()
  )`);
  await db('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  await db(`CREATE TABLE IF NOT EXISTS ratings (
    id BIGSERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5), created_at TIMESTAMP DEFAULT NOW()
  )`);
  await db('CREATE INDEX IF NOT EXISTS idx_usage_user ON usage_history(telegram_id, created_at DESC)');
  await db('CREATE INDEX IF NOT EXISTS idx_usage_service ON usage_history(service)');
  await db('CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(telegram_id, created_at DESC)');
  await db('CREATE INDEX IF NOT EXISTS idx_users_join_date ON users(join_date)');

  const defaults = { ch1_link: CHANNEL_1_LINK, ch2_link: CHANNEL_2_LINK, rating_editable: '0' };
  for (const key of SERVICE_KEYS) defaults[`svc_${key}`] = '1';
  for (const [key, value] of Object.entries(defaults)) {
    await db('INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO NOTHING', [key, value]);
  }
  console.log('PostgreSQL schema ready.');
}

async function getSetting(key) {
  const r = await db('SELECT value FROM settings WHERE key=$1', [key]);
  return r.rows[0]?.value ?? null;
}
async function setSetting(key, value) {
  await db('INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value', [key, String(value)]);
}
async function getUser(id) {
  const r = await db('SELECT * FROM users WHERE telegram_id=$1', [String(id)]);
  return r.rows[0] || null;
}
async function clearSession(id) { sessions.delete(String(id)); }
function setSession(id, action, data = {}) { sessions.set(String(id), { action, data, ts: Date.now() }); }
function getSession(id) {
  const s = sessions.get(String(id));
  if (!s) return null;
  if (Date.now() - s.ts > SESSION_TTL) { sessions.delete(String(id)); return null; }
  return s;
}
function extractPublicChannel(link) {
  if (!link || /t\.me\/(?:\+|joinchat)/i.test(link)) return null;
  const m = link.match(/t\.me\/([A-Za-z0-9_]{3,})\/?/i);
  return m ? `@${m[1]}` : null;
}

async function ensureUser(msg, refPayload) {
  const id = String(msg.from.id);
  const r = await db(`INSERT INTO users(telegram_id,username,first_name,last_name)
    VALUES($1,$2,$3,$4)
    ON CONFLICT(telegram_id) DO UPDATE SET username=EXCLUDED.username,
    first_name=EXCLUDED.first_name,last_name=EXCLUDED.last_name RETURNING *`,
  [id, msg.from.username || null, msg.from.first_name || null, msg.from.last_name || null]);
  const user = r.rows[0];
  if (!refPayload || !/^\d+$/.test(refPayload) || String(refPayload) === id || user.referred_by) return user;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ref = await client.query('UPDATE users SET referral_count=referral_count+1 WHERE telegram_id=$1 AND telegram_id<>$2 RETURNING telegram_id', [String(refPayload), id]);
    if (ref.rowCount) {
      await client.query('UPDATE users SET referred_by=$1 WHERE telegram_id=$2 AND referred_by IS NULL', [String(refPayload), id]);
      await client.query('UPDATE users SET balance=balance+$1 WHERE telegram_id=$2', [REFERRAL_BONUS, String(refPayload)]);
      await client.query("INSERT INTO transactions(telegram_id,amount,type,description) VALUES($1,$2,'referral','Referral bonus')", [String(refPayload), REFERRAL_BONUS]);
    }
    await client.query('COMMIT');
  } catch (e) { await client.query('ROLLBACK'); console.error('Referral error:', e.message); }
  finally { client.release(); }
  return getUser(id);
}

async function addBalance(id, amount, type, description) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0 || n > 1000000) throw new Error('Amount must be between 0 and 1,000,000.');
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await c.query('UPDATE users SET balance=balance+$1 WHERE telegram_id=$2 RETURNING balance', [n, String(id)]);
    if (!r.rowCount) throw new Error('User not found.');
    await c.query('INSERT INTO transactions(telegram_id,amount,type,description) VALUES($1,$2,$3,$4)', [String(id), n, type, description]);
    await c.query('COMMIT');
    return r.rows[0].balance;
  } catch (e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}
async function removeBalance(id, amount, description) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0 || n > 1000000) throw new Error('Invalid amount.');
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await c.query('UPDATE users SET balance=balance-$1 WHERE telegram_id=$2 AND balance >= $1 RETURNING balance', [n, String(id)]);
    if (!r.rowCount) throw new Error('User not found or insufficient balance.');
    await c.query("INSERT INTO transactions(telegram_id,amount,type,description) VALUES($1,$2,'debit',$3)", [String(id), -n, description]);
    await c.query('COMMIT');
    return r.rows[0].balance;
  } catch (e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}

async function checkMembership(userId) {
  const [link1, link2] = await Promise.all([getSetting('ch1_link'), getSetting('ch2_link')]);
  const c1 = extractPublicChannel(link1), c2 = extractPublicChannel(link2);
  if (!c1 || !c2) return { joined: false, error: 'PRIVATE_LINK' };
  try {
    const [m1, m2] = await Promise.all([bot.getChatMember(c1, userId), bot.getChatMember(c2, userId)]);
    const accepted = s => ['member', 'administrator', 'creator'].includes(s.status);
    return { joined: accepted(m1) && accepted(m2), error: null };
  } catch (e) {
    console.error('Membership verification failed:', e.message);
    return { joined: false, error: 'CHECK_FAILED' };
  }
}

async function sendVideoGuaranteed(chatId, url, caption, keyboard) {
  const opts = { caption, parse_mode: 'HTML', supports_streaming: true, reply_markup: keyboard };
  try { return await bot.sendVideo(chatId, url, { ...opts, timeout: 60000 }); }
  catch (firstError) {
    console.error('Remote video send failed:', firstError.message);
    try {
      let buffer = videoCache.get(url);
      if (!buffer) {
        const response = await api.get(url, { responseType: 'arraybuffer', timeout: 60000 });
        buffer = Buffer.from(response.data);
        if (buffer.length > MAX_VIDEO_BYTES) throw new Error('Video exceeds 50 MB limit.');
        videoCache.set(url, buffer);
      }
      return await bot.sendVideo(chatId, buffer, opts, { filename: 'fxa.mp4', contentType: 'video/mp4' });
    } catch (secondError) {
      console.error('Video download/send failed:', secondError.message);
      return bot.sendMessage(chatId, caption, { parse_mode: 'HTML', reply_markup: keyboard });
    }
  }
}

async function sendWelcome(chatId) {
  const ch1 = await getSetting('ch1_link');
  const ch2 = await getSetting('ch2_link');
  const keyboard = { inline_keyboard: [
    [{ text: '☠️ OFFICIAL CHANNEL', url: ch1 }],
    [{ text: '🕷️ BACKUP CHANNEL', url: ch2 }],
    [{ text: '🔓 VERIFY ACCESS', callback_data: 'verify_join' }]
  ] };
  await sendVideoGuaranteed(chatId, START_VID, WELCOME_CAPTION, keyboard);
}

async function sendMainMenu(chatId) {
  await sendVideoGuaranteed(chatId, LURE_VID, MAIN_MENU_CAPTION, undefined);
  await bot.sendMessage(chatId, '🎛 Main menu activated.', { reply_markup: MAIN_KEYBOARD });
}

async function processingAnimation(chatId) {
  const frames = [
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■□□□□□□□□□] 10%</code>\n\n🔍 Connecting to XposedOrNot…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■□□□□□□□] 30%</code>\n\n🌐 Querying breach databases…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■□□□□□] 50%</code>\n\n📡 Parsing leak records…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■■■□□□] 70%</code>\n\n🔎 Cross-referencing sources…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■■■■■□] 90%</code>\n\n⚡ Compiling results…',
    '✅ <b>PROCESSING COMPLETE</b>\n\n<code>[■■■■■■■■■■] 100%</code>\n\n👻 FXA PHANTOM READY'
  ];
  const m = await bot.sendMessage(chatId, frames[0], { parse_mode: 'HTML' });
  for (let i = 1; i < frames.length; i++) {
    await sleep(700);
    try { await bot.editMessageText(frames[i], { chat_id: chatId, message_id: m.message_id, parse_mode: 'HTML' }); }
    catch (_) { /* Telegram may reject an unchanged or outdated edit. */ }
  }
  return m;
}

async function recordUsage(userId, service, value, status = 'success') {
  await db('INSERT INTO usage_history(telegram_id,service,query_value,status) VALUES($1,$2,$3,$4)', [String(userId), service, value ? String(value).slice(0, 254) : null, status]);
}
async function enforceLookupLimit(userId, chatId) {
  const u = await getUser(userId);
  if (u?.last_lookup_at) {
    const elapsed = (Date.now() - new Date(u.last_lookup_at).getTime()) / 1000;
    if (elapsed < RATE_LIMIT_LOOKUP) {
      await bot.sendMessage(chatId, `⏱ Please wait <b>${Math.ceil(RATE_LIMIT_LOOKUP - elapsed)} s</b> before your next lookup.`, { parse_mode: 'HTML' });
      return false;
    }
  }
  return true;
}
async function markLookup(userId) {
  await db('UPDATE users SET last_lookup_at=NOW() WHERE telegram_id=$1', [String(userId)]);
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function validDomain(value) {
  if (value.length > 253 || value.includes('://') || value.includes('/') || value.includes('@')) return false;
  return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
}
async function lookupEmail(email, analytics = false) {
  const encoded = encodeURIComponent(email);
  if (analytics) {
    const r = await api.get(`${XON_API_URL}/breach-analytics`, { params: { email } });
    return { analytics: true, data: r.data };
  }
  try {
    const r = await api.get(`${XON_API_URL}/check-email/${encoded}`);
    return { analytics: false, data: r.data };
  } catch (e) {
    if (e.response?.status === 404) return { analytics: false, data: { breaches: [], status: 'not_found' } };
    throw e;
  }
}
function formatBreachReport(result, email) {
  if (result.analytics) {
    const d = result.data || {};
    const metrics = Array.isArray(d.BreachMetrics) ? d.BreachMetrics.slice(0, 20) : [];
    let text = `🛡 <b>BREACH ANALYTICS — SELF-CHECK</b>\n\n📧 <code>${escapeHTML(email)}</code>\nExposure score: <b>${escapeHTML(d.ExposureScore ?? 'N/A')}</b>\nRisk level: <b>${escapeHTML(d.Risk?.risk_label ?? 'N/A')}</b>\n\n`;
    text += metrics.length ? metrics.map((x, i) => `${i + 1}. <b>${escapeHTML(x.breach || 'Unknown')}</b> — ${escapeHTML(x.xposed_date || 'Date unavailable')} — ${escapeHTML(x.password_risk || 'Risk unavailable')}`).join('\n') : 'No detailed breach metrics were returned.';
    return text + '\n\n🔐 Source: XposedOrNot API';
  }
  const raw = result.data?.breaches;
  const breaches = Array.isArray(raw) ? (Array.isArray(raw[0]) ? raw[0] : raw) : [];
  const unique = [...new Set(breaches.map(x => typeof x === 'string' ? x : '').filter(Boolean))].slice(0, 20);
  if (!unique.length) return `🛡 <b>XPOSEDORNOT REPORT</b>\n\n📧 <code>${escapeHTML(email)}</code>\n\n✅ No breaches were reported by this source.\n\n🔐 Source: XposedOrNot API`;
  return `🛡 <b>XPOSEDORNOT REPORT</b>\n\n📧 <code>${escapeHTML(email)}</code>\n\n⚠️ Reported breach count: <b>${unique.length}</b>\n\n${unique.map((x, i) => `${i + 1}. ${escapeHTML(x)}`).join('\n')}\n\n🔐 Source: XposedOrNot API`;
}

async function lookupDNS(domain) {
  const types = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME', 'SOA'];
  const results = await Promise.all(types.map(async type => {
    try {
      const r = await api.get(DNS_API, { params: { name: domain, type } });
      return { type, records: (r.data.Answer || []).map(a => a.data).slice(0, 10) };
    } catch (_) { return { type, records: [] }; }
  }));
  const allTxt = results.find(x => x.type === 'TXT')?.records || [];
  const spf = allTxt.filter(x => x.toLowerCase().includes('v=spf1'));
  const dmarcResult = await api.get(DNS_API, { params: { name: `_dmarc.${domain}`, type: 'TXT' } }).catch(() => ({ data: {} }));
  const dmarc = (dmarcResult.data.Answer || []).map(x => x.data).filter(x => x.toLowerCase().includes('v=dmarc1'));
  return { results, spf, dmarc };
}
function formatDNS(domain, report) {
  let out = `🌐 <b>DOMAIN DNS AUDIT</b>\n\nDomain: <code>${escapeHTML(domain)}</code>\n`;
  for (const item of report.results) {
    out += `\n<b>${item.type}</b>\n`;
    out += item.records.length ? item.records.map(x => `• <code>${escapeHTML(x)}</code>`).join('\n') : '• No records returned';
    out += '\n';
  }
  out += `\n<b>SPF</b>\n${report.spf.length ? report.spf.map(x => `• <code>${escapeHTML(x)}</code>`).join('\n') : '• No SPF record detected'}`;
  out += `\n\n<b>DMARC</b>\n${report.dmarc.length ? report.dmarc.map(x => `• <code>${escapeHTML(x)}</code>`).join('\n') : '• No DMARC record detected'}`;
  return out;
}

async function requireVerified(userId, chatId) {
  const u = await getUser(userId);
  if (!u || !u.is_verified) {
    await bot.sendMessage(chatId, '🔒 Please complete channel verification first.');
    return false;
  }
  const membership = await checkMembership(userId);
  if (!membership.joined) {
    await bot.sendMessage(chatId, membership.error === 'PRIVATE_LINK'
      ? '⚠️ Channel link is private. Admin must use a public @username link.'
      : '⚠️ Access check failed. Please join both channels and verify again.');
    return false;
  }
  return true;
}

async function startService(key, chatId, userId) {
  if (!await requireVerified(userId, chatId)) return;
  if (await getSetting(`svc_${key}`) !== '1') {
    await bot.sendMessage(chatId, '⚠️ Service is currently disabled.');
    return;
  }

  const prompts = {
    email_lookup: ['xon_email', '📧 <b>Email Lookup</b>\n\n━━━━━━━━━━━━━━━━━━━━\nSend your OWN email address to check if it appeared in data breaches.\n\n🔒 Self-check only — for your own privacy audit.\n\n🔍 Source: XposedOrNot API (Free)\n━━━━━━━━━━━━━━━━━━━━'],
    breach_detection: ['xon_analytics', '🛡 <b>Breach Detection</b>\n\nSend your OWN email for detailed breach analytics.\n\n🔒 Self-check only — use only with your own data.'],
    domain_lookup: ['dns_domain', '🌐 <b>Domain Lookup</b>\n\nSend a domain (e.g. example.com) for a public DNS audit.\n\n🔒 Public DNS records only.'],
    username_lookup: [null, '⚠️ Username lookups are disabled. This bot supports email self-audits and public DNS checks only.'],
    phone_lookup: [null, '⚠️ Phone lookups are disabled. This bot supports email self-audits and public DNS checks only.']
  };

  if (key === 'breach_sources') {
    await bot.sendMessage(chatId, '<b>📚 Public Breach References</b>\n\nAdobe (2013)\nLinkedIn (2012/2021)\nCollection #1\nFacebook (2019)\nYahoo (2013/2014)\nMySpace (2013)\nTwitter (2022)\nDropbox (2012)\nCanva (2019)\n\n🔗 https://xposedornot.com', { parse_mode: 'HTML', ...mainKeyboardOptions() });
    return;
  }
  if (key === 'search_stats') {
    const r = await db(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '24 hours')::int AS day
      FROM usage_history WHERE service LIKE 'XposedOrNot%' AND telegram_id=$1`, [String(userId)]);
    await bot.sendMessage(chatId, `📊 <b>Your Search Statistics</b>\n\nTotal: ${r.rows[0].total}\nLast 24 hours: ${r.rows[0].day}`, { parse_mode: 'HTML' });
    return;
  }
  if (key === 'search_history') {
    const r = await db('SELECT service,query_value,status,created_at FROM usage_history WHERE telegram_id=$1 ORDER BY created_at DESC LIMIT 20', [String(userId)]);
    const body = r.rows.length ? r.rows.map((x, i) => `${i + 1}. ${escapeHTML(x.service)} — <code>${escapeHTML(x.query_value || '')}</code>\n   ${escapeHTML(x.status)} · ${escapeHTML(x.created_at.toISOString())}`).join('\n') : 'No searches recorded.';
    await bot.sendMessage(chatId, `🕒 <b>Your Search History</b>\n\n${body}`, { parse_mode: 'HTML' });
    return;
  }
  if (key === 'refer') {
    const u = await getUser(userId);
    await bot.sendMessage(chatId, `🎁 <b>Refer & Earn</b>\n\nYour link:\nhttps://t.me/${botUsername}?start=${userId}\n\nSuccessful referrals: <b>${u.referral_count}</b>\nReward per referral: <b>${REFERRAL_BONUS}</b> credits`, { parse_mode: 'HTML' });
    return;
  }
  if (key === 'balance') {
    const u = await getUser(userId);
    const t = await db('SELECT amount,type,description,created_at FROM transactions WHERE telegram_id=$1 ORDER BY created_at DESC LIMIT 10', [String(userId)]);
    const history = t.rows.length ? t.rows.map(x => `${escapeHTML(x.type)}: ${escapeHTML(x.amount)} — ${escapeHTML(x.description || '')}`).join('\n') : 'No transactions.';
    await bot.sendMessage(chatId, `💰 <b>Balance:</b> ${escapeHTML(u.balance)}\n\n<b>Recent transactions</b>\n${history}`, { parse_mode: 'HTML' });
    return;
  }
  if (key === 'profile') {
    const u = await getUser(userId);
    await bot.sendMessage(chatId, `👤 <b>Profile</b>\n\nTelegram ID: <code>${userId}</code>\nUsername: @${escapeHTML(u.username || 'N/A')}\nName: ${escapeHTML(u.first_name || '')}\nBalance: ${escapeHTML(u.balance)}\nReferrals: ${u.referral_count}\nJoined: ${escapeHTML(u.join_date.toISOString())}\nRating: ${escapeHTML(u.rating ?? 'Not rated')}`, { parse_mode: 'HTML' });
    return;
  }
  if (key === 'support') {
    await bot.sendMessage(chatId, `🟢 🆘 Support: @${escapeHTML(SUPPORT_USERNAME)}`, {
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: [[{ text: 'Contact Support', url: `https://t.me/${SUPPORT_USERNAME}` }]] }
    });
    return;
  }

  const [action, prompt] = prompts[key] || [];
  if (!action) return bot.sendMessage(chatId, prompt || 'Unavailable.');
  setSession(userId, action);
  await bot.sendMessage(chatId, `${prompt}\n\n<i>Use only with your own data.</i>`, { parse_mode: 'HTML', reply_markup: BACK_INLINE });
}

async function handleLookupInput(msg, session) {
  const userId = String(msg.from.id), chatId = msg.chat.id, value = (msg.text || '').trim();
  if (value === '/cancel' || value === '🩵 🔙 Back to Main Menu') {
    clearSession(userId);
    return bot.sendMessage(chatId, 'Returned to the main menu.', { reply_markup: MAIN_KEYBOARD });
  }
  if (!await requireVerified(userId, chatId)) { clearSession(userId); return; }
  if (!await enforceLookupLimit(userId, chatId)) return;

  let progress;
  try {
    if (session.action === 'xon_email' || session.action === 'xon_analytics') {
      if (!validEmail(value)) return bot.sendMessage(chatId, '❌ Enter a valid email address that you own.');
      progress = await processingAnimation(chatId);
      const result = await lookupEmail(value, session.action === 'xon_analytics');
      await recordUsage(userId, session.action === 'xon_analytics' ? 'XposedOrNot Analytics' : 'XposedOrNot Email', value);
      await markLookup(userId);
      clearSession(userId);
      return bot.sendMessage(chatId, formatBreachReport(result, value), { parse_mode: 'HTML', reply_markup: MAIN_KEYBOARD });
    }
    if (session.action === 'dns_domain') {
      if (!validDomain(value)) return bot.sendMessage(chatId, '❌ Enter a valid public domain, such as example.com.');
      progress = await processingAnimation(chatId);
      const result = await lookupDNS(value);
      await recordUsage(userId, 'Google DNS', value);
      await markLookup(userId);
      clearSession(userId);
      return bot.sendMessage(chatId, formatDNS(value, result), { parse_mode: 'HTML', reply_markup: MAIN_KEYBOARD });
    }
  } catch (e) {
    console.error('Lookup failed:', e.message);
    await recordUsage(userId, session.action, value, 'error').catch(() => {});
    clearSession(userId);
    return bot.sendMessage(chatId, '⚠️ The lookup service is temporarily unavailable. Please try again later.', { reply_markup: MAIN_KEYBOARD });
  }
}

async function showAdmin(chatId) {
  await bot.sendMessage(chatId, '🛠 <b>FXA DARK ADMIN PANEL</b>\nSelect an administrative action.', { parse_mode: 'HTML', reply_markup: ADMIN_KEYBOARD });
}
async function adminAction(msg, action) {
  const chatId = msg.chat.id, adminId = String(msg.from.id);
  if (!isAdmin(adminId)) return;
  if (action === 'close') {
    clearSession(adminId);
    return bot.sendMessage(chatId, 'Admin panel closed.', { reply_markup: MAIN_KEYBOARD });
  }
  if (action === 'stats') {
    const [u, v] = await Promise.all([db('SELECT COUNT(*)::int AS n FROM users'), db('SELECT COUNT(*)::int AS n FROM usage_history')]);
    return bot.sendMessage(chatId, `📊 <b>Bot Statistics</b>\nUsers: ${u.rows[0].n}\nLookups: ${v.rows[0].n}`, { parse_mode: 'HTML' });
  }
  if (action === 'api') {
    const [xon, dns] = await Promise.all([
      api.get(`${XON_API_URL}/check-email/test@example.com`).then(() => 'reachable').catch(e => e.response?.status === 404 ? 'reachable' : 'unavailable'),
      api.get(DNS_API, { params: { name: 'example.com', type: 'A' } }).then(() => 'reachable').catch(() => 'unavailable')
    ]);
    return bot.sendMessage(chatId, `🔌 <b>API Status</b>\nXposedOrNot: ${xon}\nGoogle DNS: ${dns}`, { parse_mode: 'HTML' });
  }
  if (action === 'usage') {
    const r = await db('SELECT service,COUNT(*)::int AS total FROM usage_history GROUP BY service ORDER BY total DESC LIMIT 10');
    return bot.sendMessage(chatId, `📊 <b>Usage History</b>\n${r.rows.map(x => `${escapeHTML(x.service)}: ${x.total}`).join('\n') || 'No usage yet.'}`, { parse_mode: 'HTML' });
  }
  if (action === 'referral') {
    const r = await db('SELECT COUNT(*)::int AS users,COALESCE(SUM(referral_count),0)::int AS referrals FROM users');
    return bot.sendMessage(chatId, `🎁 <b>Referral Overview</b>\nUsers: ${r.rows[0].users}\nSuccessful referrals: ${r.rows[0].referrals}\nReward: ${REFERRAL_BONUS}`, { parse_mode: 'HTML' });
  }
  if (action === 'bonus') {
    setSession(adminId, 'adm_bonus');
    return bot.sendMessage(chatId, `Send a Telegram user ID to grant the daily bonus (${DAILY_BONUS} credits).`, { reply_markup: BACK_INLINE });
  }
  if (action === 'channels') {
    return bot.sendMessage(chatId, 'Choose channel setting:', { reply_markup: { inline_keyboard: [
      [{ text: 'Edit official channel', callback_data: 'set_ch1' }],
      [{ text: 'Edit backup channel', callback_data: 'set_ch2' }]
    ] } });
  }
  if (action === 'rating') {
    const enabled = (await getSetting('rating_editable')) === '1';
    return bot.sendMessage(chatId, `Rating editing is currently ${enabled ? 'enabled' : 'disabled'}.`, { reply_markup: { inline_keyboard: [[{ text: enabled ? 'Disable' : 'Enable', callback_data: 'toggle_rating' }]] } });
  }
  if (action === 'services') {
    const rows = [];
    for (const key of SERVICE_KEYS) {
      const on = (await getSetting(`svc_${key}`)) === '1';
      rows.push([{ text: `${on ? '🟢' : '🔴'} ${key}`, callback_data: `toggle_svc:${key}` }]);
    }
    return bot.sendMessage(chatId, '🎛 Toggle a service:', { reply_markup: { inline_keyboard: rows } });
  }
  const prompts = {
    userinfo: ['adm_target_user', 'Send the numeric Telegram user ID.'],
    block: ['adm_block', 'Send the numeric Telegram user ID to block.'],
    unblock: ['adm_unblock', 'Send the numeric Telegram user ID to unblock.'],
    addbal: ['adm_addbal', 'Send: user_id amount'],
    rembal: ['adm_rembal', 'Send: user_id amount'],
    broadcast: ['adm_broadcast', 'Send the broadcast message text.']
  };
  if (prompts[action]) {
    setSession(adminId, prompts[action][0]);
    return bot.sendMessage(chatId, prompts[action][1], { reply_markup: BACK_INLINE });
  }
}

async function handleAdminInput(msg, session) {
  const id = String(msg.from.id), chatId = msg.chat.id, value = (msg.text || '').trim();
  if (!isAdmin(id)) return clearSession(id);
  try {
    if (session.action === 'adm_broadcast') {
      if (!value || value.length > 4000) return bot.sendMessage(chatId, 'Message must be between 1 and 4000 characters.');
      const users = await db('SELECT telegram_id FROM users WHERE is_blocked=FALSE');
      let sent = 0;
      for (const u of users.rows) {
        try { await bot.sendMessage(String(u.telegram_id), value); sent++; } catch (_) {}
      }
      clearSession(id);
      return bot.sendMessage(chatId, `Broadcast completed. Delivered: ${sent}/${users.rowCount}.`, { reply_markup: ADMIN_KEYBOARD });
    }
    if (session.action === 'adm_bonus') {
      if (!/^\d+$/.test(value)) return bot.sendMessage(chatId, 'Send a valid numeric Telegram user ID.');
      const u = await getUser(value);
      if (!u) return bot.sendMessage(chatId, 'User not found.');
      const today = await db('UPDATE users SET last_daily_bonus=NOW() WHERE telegram_id=$1 AND (last_daily_bonus IS NULL OR last_daily_bonus < CURRENT_DATE) RETURNING telegram_id', [value]);
      if (!today.rowCount) return bot.sendMessage(chatId, 'Daily bonus was already granted today.');
      await addBalance(value, DAILY_BONUS, 'daily_bonus', 'Admin-granted daily bonus');
      clearSession(id);
      return bot.sendMessage(chatId, `Granted ${DAILY_BONUS} credits to ${value}.`);
    }
    if (session.action === 'adm_target_user') {
      if (!/^\d+$/.test(value)) return bot.sendMessage(chatId, 'Send a valid numeric Telegram user ID.');
      const u = await getUser(value);
      clearSession(id);
      return bot.sendMessage(chatId, u ? `ID: ${u.telegram_id}\nUsername: @${escapeHTML(u.username || 'N/A')}\nBalance: ${u.balance}\nBlocked: ${u.is_blocked}\nVerified: ${u.is_verified}` : 'User not found.');
    }
    if (session.action === 'adm_block' || session.action === 'adm_unblock') {
      if (!/^\d+$/.test(value)) return bot.sendMessage(chatId, 'Send a valid numeric Telegram user ID.');
      const blocked = session.action === 'adm_block';
      const r = await db('UPDATE users SET is_blocked=$1 WHERE telegram_id=$2', [blocked, value]);
      clearSession(id);
      return bot.sendMessage(chatId, r.rowCount ? `User ${value} ${blocked ? 'blocked' : 'unblocked'}.` : 'User not found.');
    }
    if (session.action === 'adm_addbal' || session.action === 'adm_rembal') {
      const parts = value.split(/\s+/);
      if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !Number.isFinite(Number(parts[1]))) return bot.sendMessage(chatId, 'Format: user_id amount');
      const result = session.action === 'adm_addbal'
        ? await addBalance(parts[0], parts[1], 'admin_credit', 'Admin balance adjustment')
        : await removeBalance(parts[0], parts[1], 'Admin balance adjustment');
      clearSession(id);
      return bot.sendMessage(chatId, `Balance updated. New balance: ${result}`);
    }
  } catch (e) {
    console.error('Admin action failed:', e.message);
    return bot.sendMessage(chatId, `Action failed: ${escapeHTML(e.message)}`);
  }
}

async function handleCallback(q) {
  const data = q.data || '', userId = String(q.from.id), chatId = q.message?.chat?.id;
  try {
    if (data === 'verify_join') {
      const result = await checkMembership(userId);
      if (result.error === 'PRIVATE_LINK') return bot.answerCallbackQuery(q.id, { text: '⚠️ Admin must configure public channel usernames.', show_alert: true }).catch(() => {});
      if (!result.joined) return bot.answerCallbackQuery(q.id, { text: '⚠️ ACCESS DENIED! Join both channels first.', show_alert: true }).catch(() => {});
      await db('UPDATE users SET is_verified=TRUE WHERE telegram_id=$1', [userId]);
      await bot.answerCallbackQuery(q.id, { text: '✅ Verification Successful!' }).catch(() => {});
      if (chatId) {
        await bot.deleteMessage(chatId, q.message.message_id).catch(() => {});
        await sendMainMenu(chatId);
      }
      return;
    }
    if (data === 'back_main') {
      clearSession(userId);
      await bot.answerCallbackQuery(q.id).catch(() => {});
      if (chatId) await bot.sendMessage(chatId, 'Main menu.', { reply_markup: MAIN_KEYBOARD });
      return;
    }
    if (!isAdmin(userId)) return bot.answerCallbackQuery(q.id, { text: 'Not authorized.', show_alert: true }).catch(() => {});
    if (data === 'set_ch1' || data === 'set_ch2') {
      setSession(userId, data);
      await bot.answerCallbackQuery(q.id).catch(() => {});
      return bot.sendMessage(chatId, 'Send a public Telegram channel link such as https://t.me/channelname.');
    }
    if (data === 'toggle_rating') {
      const current = await getSetting('rating_editable');
      await setSetting('rating_editable', current === '1' ? '0' : '1');
      await bot.answerCallbackQuery(q.id, { text: 'Rating setting updated.' }).catch(() => {});
      return;
    }
    if (data.startsWith('toggle_svc:')) {
      const key = data.split(':')[1];
      if (!SERVICE_KEYS.includes(key)) return bot.answerCallbackQuery(q.id, { text: 'Unknown service.' }).catch(() => {});
      const current = await getSetting(`svc_${key}`);
      await setSetting(`svc_${key}`, current === '1' ? '0' : '1');
      await bot.answerCallbackQuery(q.id, { text: `${key} updated.` }).catch(() => {});
      return;
    }
    await bot.answerCallbackQuery(q.id).catch(() => {});
  } catch (e) {
    console.error('Callback error:', e.message);
    await bot.answerCallbackQuery(q.id, { text: 'Action failed.', show_alert: true }).catch(() => {});
  }
}

function attachBotHandlers() {
  bot.onText(/^\/start(?:\s+(.+))?$/, async (msg, match) => {
    try {
      const user = await ensureUser(msg, match?.[1]);
      if (user.is_blocked) return bot.sendMessage(msg.chat.id, '🚫 ACCESS DENIED');
      clearSession(msg.from.id);
      await sendWelcome(msg.chat.id);
    } catch (e) { console.error('/start failed:', e.message); }
  });

  bot.onText(/^\/admin$/, async msg => {
    try {
      if (!isAdmin(msg.from.id)) return bot.sendMessage(msg.chat.id, '🚫 Admin access denied.');
      await showAdmin(msg.chat.id);
    } catch (e) { console.error('/admin failed:', e.message); }
  });

  bot.on('callback_query', q => handleCallback(q).catch(e => console.error('Callback handler:', e.message)));

  bot.on('message', async msg => {
    if (!msg.text || msg.text.startsWith('/start') || msg.text === '/admin') return;
    const userId = String(msg.from.id), chatId = msg.chat.id;
    try {
      let user = await getUser(userId);
      if (!user) {
        user = await ensureUser(msg, null);
        await sendWelcome(chatId);
        return;
      }
      if (user.is_blocked) return bot.sendMessage(chatId, '🚫 ACCESS DENIED');
      const session = getSession(userId);
      if (session) {
        if (session.action.startsWith('adm_')) return handleAdminInput(msg, session);
        if (session.action === 'set_ch1' || session.action === 'set_ch2') {
          const channel = extractPublicChannel(msg.text.trim());
          if (!channel) return bot.sendMessage(chatId, 'Invalid public channel link. Private invite links are not accepted.');
          await setSetting(session.action === 'set_ch1' ? 'ch1_link' : 'ch2_link', `https://t.me/${channel.slice(1)}`);
          clearSession(userId);
          return bot.sendMessage(chatId, 'Channel link updated.', { reply_markup: ADMIN_KEYBOARD });
        }
        return handleLookupInput(msg, session);
      }
      if (REPLY_MAP[msg.text]) return startService(REPLY_MAP[msg.text], chatId, userId);
      if (isAdmin(userId) && ADMIN_MAP[msg.text]) return adminAction(msg, ADMIN_MAP[msg.text]);
    } catch (e) { console.error('Message handler failed:', e.message); }
  });

  bot.on('polling_error', e => console.error('Telegram polling error:', e.message));
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('FXA DARK BOT IS RUNNING');
  }
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok', uptime: process.uptime(), memory: process.memoryUsage() }));
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received. Shutting down.`);
  try { if (bot) await bot.stopPolling(); } catch (_) {}
  try { await pool.end(); } catch (_) {}
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('unhandledRejection', reason => console.error('Unhandled rejection:', reason));
process.on('uncaughtException', error => console.error('Uncaught exception:', error));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

async function main() {
  console.log('🚀 FXA DARK bot starting...');
  await initDatabase();
  bot = new TelegramBot(BOT_TOKEN, { polling: false });
  const me = await bot.getMe();
  botUsername = me.username;
  console.log(`✅ Telegram API auth OK: @${botUsername}`);
  attachBotHandlers();
  await bot.startPolling();
  console.log(`✅ FXA DARK v12.0.0 online — @${botUsername}`);
  console.log(`Admin IDs: ${ADMIN_IDS.join(', ')}`);
  console.log(`Channel links: ${CHANNEL_1_LINK}, ${CHANNEL_2_LINK}`);
  console.log(`Support: @${SUPPORT_USERNAME}`);
  server.listen(PORT, '0.0.0.0', () => console.log(`HTTP health server listening on ${PORT}`));
}

main().catch(error => {
  console.error('Fatal startup error:', error);
  process.exit(1);
});
