/**
 * ═══════════════════════════════════════════════════════════════
 *  ☠️  FXA DARK — ULTIMATE TELEGRAM BOT
 *  🔥  DARK COMMAND CENTER
 *  ⚡  POWERED BY FXA DARK
 * ═══════════════════════════════════════════════════════════════
 *  SINGLE-FILE PRODUCTION BOT
 *  Force Join: LINK-ONLY (no numeric ID required)
 *  Database: PostgreSQL (Render persistent)
 *  Framework: node-telegram-bot-api (Polling)
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

const TelegramBot = require('node-telegram-bot-api');
const { Pool } = require('pg');
const axios = require('axios');

/* ═══════════════════════════════════════════════════════════════
 *  ⚙️  CONFIGURATION — EDIT ONLY WHAT YOU NEED
 * ═══════════════════════════════════════════════════════════════ */

const CONFIG = {
  // ⬇️⬇️⬇️ YOUR TWO CHANNEL LINKS (ID লাগবে না) ⬇️⬇️⬇️
  CHANNEL_1_LINK: 'https://t.me/mafia_cyber_world',
  CHANNEL_2_LINK: 'https://t.me/FXA_DARKBackup',

  // ⬇️ EDIT ADMIN_ID ONLY (comma-separated for multiple admins)
  ADMIN_ID: process.env.ADMIN_ID || '123456789',

  // Bot branding
  BOT_NAME: 'FXA DARK',
  BOT_VERSION: '3.7.1',

  // Economy
  DAILY_BONUS: 10,
  REFERRAL_BONUS: 25,

  // Rate limits (seconds)
  RATE_LIMIT_SMS: 60,
  RATE_LIMIT_CALL: 120,

  // SMS / Call API endpoints (optional — leave blank to show "Not Configured")
  SMS_API_URL: process.env.SMS_API_URL || '',
  SMS_API_KEY: process.env.SMS_API_KEY || '',
  CALL_API_URL: process.env.CALL_API_URL || '',
  CALL_API_KEY: process.env.CALL_API_KEY || '',

  // Supported languages
  LANGUAGES: ['en', 'bn']
};

/* ═══════════════════════════════════════════════════════════════
 *  🌐 ENV VALIDATION
 * ═══════════════════════════════════════════════════════════════ */

const BOT_TOKEN    = process.env.BOT_TOKEN;
const DATABASE_URL = process.env.DATABASE_URL;

if (!BOT_TOKEN) {
  console.error('❌ FATAL: BOT_TOKEN environment variable is required.');
  process.exit(1);
}
if (!DATABASE_URL) {
  console.error('❌ FATAL: DATABASE_URL environment variable is required.');
  process.exit(1);
}

const ADMIN_IDS = CONFIG.ADMIN_ID.split(',').map(s => s.trim()).filter(Boolean);
const isAdmin = (id) => ADMIN_IDS.includes(String(id));

/* ═══════════════════════════════════════════════════════════════
 *  🔗 LINK HELPERS — extract @username or chat ID from link
 * ═══════════════════════════════════════════════════════════════ */

/**
 * Convert a Telegram channel link to a chat identifier usable by getChatMember.
 * Supports:
 *   https://t.me/username          → @username
 *   https://t.me/username/123      → @username
 *   @username                      → @username
 *   -1001234567890                 → -1001234567890
 *   https://t.me/+AbCdEf           → (private invite — not usable by getChatMember)
 */
function linkToChatId(link) {
  if (!link) return null;
  const s = String(link).trim();

  // Already numeric ID
  if (/^-?\d+$/.test(s)) return s;

  // Already @username
  if (s.startsWith('@')) return s;

  // t.me/username or t.me/username/anything
  const m = s.match(/t\.me\/([A-Za-z0-9_]{3,})\/?/);
  if (m && !s.includes('t.me/+') && !s.includes('t.me/joinchat')) {
    return '@' + m[1];
  }

  // Private invite link — cannot be verified via getChatMember
  return null;
}

/* ═══════════════════════════════════════════════════════════════
 *  🗄️  POSTGRESQL DATABASE
 * ═══════════════════════════════════════════════════════════════ */

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes('render.com') || process.env.PGSSL === 'true'
    ? { rejectUnauthorized: false }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on('error', (err) => console.error('DB pool error:', err.message));

async function query(text, params) {
  try {
    return await pool.query(text, params);
  } catch (err) {
    console.error('DB query error:', err.message);
    throw err;
  }
}

async function initDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      telegram_id BIGINT PRIMARY KEY,
      username TEXT,
      first_name TEXT,
      last_name TEXT,
      language TEXT DEFAULT 'en',
      balance NUMERIC(12,2) DEFAULT 0,
      referral_count INTEGER DEFAULT 0,
      referred_by BIGINT,
      is_blocked BOOLEAN DEFAULT FALSE,
      is_verified BOOLEAN DEFAULT FALSE,
      last_daily_bonus TIMESTAMP,
      last_sms_at TIMESTAMP,
      last_call_at TIMESTAMP,
      rating INTEGER,
      rating_at TIMESTAMP,
      join_date TIMESTAMP DEFAULT NOW()
    );
  `);
  await query(`CREATE INDEX IF NOT EXISTS idx_users_referred_by ON users(referred_by);`);

  await query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id SERIAL PRIMARY KEY,
      telegram_id BIGINT NOT NULL,
      amount NUMERIC(12,2) NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
  await query(`CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions(telegram_id, created_at DESC);`);

  await query(`
    CREATE TABLE IF NOT EXISTS usage_history (
      id SERIAL PRIMARY KEY,
      telegram_id BIGINT NOT NULL,
      service TEXT NOT NULL,
      target TEXT,
      result TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
  await query(`CREATE INDEX IF NOT EXISTS idx_usage_user ON usage_history(telegram_id, created_at DESC);`);

  await query(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS ratings (
      id SERIAL PRIMARY KEY,
      telegram_id BIGINT NOT NULL UNIQUE,
      stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // Seed default settings (channel links only — no IDs needed)
  const defaults = {
    ch1_link: CONFIG.CHANNEL_1_LINK,
    ch2_link: CONFIG.CHANNEL_2_LINK,
    svc_gmail:   '1',
    svc_number:  '1',
    svc_sms:     '1',
    svc_call:    '1',
    svc_camera:  '1',
    svc_balance: '1',
    svc_refer:   '1',
    svc_bonus:   '1',
    svc_profile: '1',
    svc_history: '1',
    svc_help:    '1',
    svc_settings:'1',
    rating_editable: '0'
  };
  for (const [k, v] of Object.entries(defaults)) {
    await query(`INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO NOTHING`, [k, v]);
  }
  console.log('✅ Database initialized');
}

async function getSetting(key, fallback = null) {
  const r = await query(`SELECT value FROM settings WHERE key=$1`, [key]);
  return r.rows[0]?.value ?? fallback;
}
async function setSetting(key, value) {
  await query(`INSERT INTO settings(key,value) VALUES($1,$2)
               ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value`, [key, String(value)]);
}

async function getUser(id) {
  const r = await query(`SELECT * FROM users WHERE telegram_id=$1`, [id]);
  return r.rows[0] || null;
}

async function ensureUserWithReferral(msg, refId) {
  const from = msg.from;
  const existing = await getUser(from.id);
  if (existing) {
    await query(`UPDATE users SET username=$1, first_name=$2, last_name=$3 WHERE telegram_id=$4`,
      [from.username || null, from.first_name || null, from.last_name || null, from.id]);
    return existing;
  }
  let validRef = null;
  if (refId && String(refId) !== String(from.id)) {
    const ref = await getUser(Number(refId));
    if (ref) validRef = Number(refId);
  }
  await query(
    `INSERT INTO users(telegram_id, username, first_name, last_name, referred_by)
     VALUES($1,$2,$3,$4,$5)`,
    [from.id, from.username || null, from.first_name || null, from.last_name || null, validRef]
  );
  if (validRef) {
    await query(`UPDATE users SET referral_count = referral_count + 1 WHERE telegram_id=$1`, [validRef]);
    await addBalance(validRef, CONFIG.REFERRAL_BONUS, 'referral', `Referral bonus for user ${from.id}`);
  }
  return await getUser(from.id);
}

async function addBalance(id, amount, type, description) {
  await query(`UPDATE users SET balance = balance + $1 WHERE telegram_id=$2`, [amount, id]);
  await query(
    `INSERT INTO transactions(telegram_id, amount, type, description) VALUES($1,$2,$3,$4)`,
    [id, amount, type, description || '']
  );
}
async function deductBalance(id, amount, type, description) {
  return addBalance(id, -Math.abs(amount), type, description);
}

async function logUsage(id, service, target, result) {
  await query(
    `INSERT INTO usage_history(telegram_id, service, target, result) VALUES($1,$2,$3,$4)`,
    [id, service, target || null, result || null]
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  🚀 BOT INIT
 * ═══════════════════════════════════════════════════════════════ */

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
console.log('🤖 FXA DARK bot starting...');

/* ═══════════════════════════════════════════════════════════════
 *  🎨 UI HELPERS
 * ═══════════════════════════════════════════════════════════════ */

const SEP = '━━━━━━━━━━━━━━━━━━━━';

function welcomeText() {
  return (
    `⭐⭐⭐ <b>FXA DARK</b> ⭐⭐⭐\n\n` +
    `☠️ <b>WELCOME TO THE DARK COMMAND CENTER</b> ☠️\n\n` +
    `⚡ <b>SYSTEM INITIALIZED</b>\n` +
    `🔐 <b>ACCESS VERIFICATION REQUIRED</b>\n` +
    `👑 <b>POWERED BY FXA DARK</b>\n\n` +
    `${SEP}\n` +
    `📢 <b>Join Both Channels Below</b>\n` +
    `✅ <b>Then Press VERIFY JOIN</b>\n` +
    `${SEP}\n`
  );
}

function welcomeKeyboard(ch1Link, ch2Link) {
  return {
    inline_keyboard: [
      [{ text: '📢 JOIN CHANNEL 01', url: ch1Link }],
      [{ text: '📢 JOIN CHANNEL 02', url: ch2Link }],
      [{ text: '✅ VERIFY JOIN', callback_data: 'verify_join' }]
    ]
  };
}

function mainMenuText() {
  return (
    `☠️ <b>FXA DARK — MAIN MENU 🔥</b>\n\n` +
    `${SEP}\n\n` +
    `📧 01. Gmail Info\n` +
    `📱 02. Number Info\n` +
    `💬 03. SMS Test\n\n` +
    `📞 04. Call Test\n` +
    `📷 05. Camera Security\n` +
    `💰 06. My Balance\n\n` +
    `🎁 07. Refer & Earn\n` +
    `🚀 08. Telegram Bonus\n` +
    `👤 09. My Profile\n\n` +
    `📊 10. Usage History\n` +
    `🆘 11. Help & Support\n` +
    `⚙️ 12. Settings\n\n` +
    `${SEP}\n\n` +
    `⚡ <b>POWERED BY FXA DARK</b>`
  );
}

function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: '📧 Gmail Info', callback_data: 'svc_gmail' },
        { text: '📱 Number Info', callback_data: 'svc_number' }
      ],
      [
        { text: '💬 SMS Test', callback_data: 'svc_sms' },
        { text: '📞 Call Test', callback_data: 'svc_call' }
      ],
      [
        { text: '📷 Camera Security', callback_data: 'svc_camera' },
        { text: '💰 My Balance', callback_data: 'svc_balance' }
      ],
      [
        { text: '🎁 Refer & Earn', callback_data: 'svc_refer' },
        { text: '🚀 Telegram Bonus', callback_data: 'svc_bonus' }
      ],
      [
        { text: '👤 My Profile', callback_data: 'svc_profile' },
        { text: '📊 Usage History', callback_data: 'svc_history' }
      ],
      [
        { text: '🆘 Help & Support', callback_data: 'svc_help' },
        { text: '⚙️ Settings', callback_data: 'svc_settings' }
      ],
      [{ text: '🔙 BACK TO WELCOME', callback_data: 'back_welcome' }]
    ]
  };
}

function backToMainKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '🔙 BACK TO MAIN MENU', callback_data: 'back_main' }]
    ]
  };
}

function adminMenuText() {
  return (
    `👑 <b>FXA DARK — ADMIN PANEL</b>\n\n` +
    `${SEP}\n\n` +
    `Choose an action below:\n\n` +
    `${SEP}\n` +
    `⚡ POWERED BY FXA DARK`
  );
}

function adminMenuKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '📊 BOT STATISTICS', callback_data: 'adm_stats' }],
      [{ text: '👥 USER INFO', callback_data: 'adm_userinfo' }],
      [{ text: '🚫 BLOCK USER', callback_data: 'adm_block' }],
      [{ text: '✅ UNBLOCK USER', callback_data: 'adm_unblock' }],
      [{ text: '💰 ADD BALANCE', callback_data: 'adm_addbal' }],
      [{ text: '💸 REMOVE BALANCE', callback_data: 'adm_rembal' }],
      [{ text: '📢 BROADCAST', callback_data: 'adm_broadcast' }],
      [{ text: '🎁 REFERRAL MGMT', callback_data: 'adm_referral' }],
      [{ text: '🚀 BONUS MGMT', callback_data: 'adm_bonus' }],
      [{ text: '📡 CHANNEL MGMT', callback_data: 'adm_channels' }],
      [{ text: '⭐ STAR RATING MGMT', callback_data: 'adm_rating' }],
      [{ text: '📊 USAGE HISTORY', callback_data: 'adm_usage' }],
      [{ text: '🎛 SERVICE TOGGLE', callback_data: 'adm_services' }],
      [{ text: '🔌 API MANAGEMENT', callback_data: 'adm_api' }],
      [{ text: '🔙 CLOSE ADMIN', callback_data: 'back_main' }]
    ]
  };
}

/* ═══════════════════════════════════════════════════════════════
 *  🔐 FORCE JOIN VERIFICATION (LINK-BASED)
 * ═══════════════════════════════════════════════════════════════ */

/**
 * Check membership using ONLY the channel link stored in settings.
 * The bot must be an admin in both channels for this to work.
 */
async function checkMembership(userId) {
  const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
  const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);

  const ch1Id = linkToChatId(ch1Link);
  const ch2Id = linkToChatId(ch2Link);

  const results = { ch1: false, ch2: false, ch1Error: null, ch2Error: null };

  if (!ch1Id) {
    results.ch1Error = 'PRIVATE_LINK';
  } else {
    try {
      const m1 = await bot.getChatMember(ch1Id, userId);
      results.ch1 = ['member', 'administrator', 'creator'].includes(m1.status);
    } catch (e) {
      results.ch1Error = e.message;
      results.ch1 = false;
    }
  }

  if (!ch2Id) {
    results.ch2Error = 'PRIVATE_LINK';
  } else {
    try {
      const m2 = await bot.getChatMember(ch2Id, userId);
      results.ch2 = ['member', 'administrator', 'creator'].includes(m2.status);
    } catch (e) {
      results.ch2Error = e.message;
      results.ch2 = false;
    }
  }

  return results;
}

async function showWelcome(chatId, editMessageId = null) {
  const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
  const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);
  const opts = {
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: welcomeKeyboard(ch1Link, ch2Link)
  };
  if (editMessageId) {
    return bot.editMessageText(welcomeText(), { chat_id: chatId, message_id: editMessageId, ...opts });
  }
  return bot.sendMessage(chatId, welcomeText(), opts);
}

async function showMainMenu(chatId, userId, editMessageId = null) {
  const opts = {
    parse_mode: 'HTML',
    reply_markup: mainMenuKeyboard()
  };
  if (editMessageId) {
    return bot.editMessageText(mainMenuText(), { chat_id: chatId, message_id: editMessageId, ...opts });
  }
  return bot.sendMessage(chatId, mainMenuText(), opts);
}

/* ═══════════════════════════════════════════════════════════════
 *  🧭 SESSION STATE
 * ═══════════════════════════════════════════════════════════════ */

const sessions = new Map();

function setSession(userId, action, data = {}) {
  sessions.set(String(userId), { action, data, ts: Date.now() });
}
function clearSession(userId) {
  sessions.delete(String(userId));
}
function getSession(userId) {
  return sessions.get(String(userId)) || null;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of sessions) {
    if (now - v.ts > 5 * 60 * 1000) sessions.delete(k);
  }
}, 60 * 1000);

/* ═══════════════════════════════════════════════════════════════
 *  🛡 RATE LIMIT HELPERS
 * ═══════════════════════════════════════════════════════════════ */

async function checkRateLimit(userId, kind) {
  const u = await getUser(userId);
  if (!u) return { ok: true };
  const now = Date.now();
  if (kind === 'sms' && u.last_sms_at) {
    const diff = (now - new Date(u.last_sms_at).getTime()) / 1000;
    if (diff < CONFIG.RATE_LIMIT_SMS) {
      return { ok: false, wait: Math.ceil(CONFIG.RATE_LIMIT_SMS - diff) };
    }
  }
  if (kind === 'call' && u.last_call_at) {
    const diff = (now - new Date(u.last_call_at).getTime()) / 1000;
    if (diff < CONFIG.RATE_LIMIT_CALL) {
      return { ok: false, wait: Math.ceil(CONFIG.RATE_LIMIT_CALL - diff) };
    }
  }
  return { ok: true };
}

async function markRateLimit(userId, kind) {
  if (kind === 'sms') await query(`UPDATE users SET last_sms_at=NOW() WHERE telegram_id=$1`, [userId]);
  if (kind === 'call') await query(`UPDATE users SET last_call_at=NOW() WHERE telegram_id=$1`, [userId]);
}

/* ═══════════════════════════════════════════════════════════════
 *  🎯 START COMMAND
 * ═══════════════════════════════════════════════════════════════ */

bot.onText(/\/start(?: (.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const refPayload = match && match[1] ? match[1].trim() : null;

  try {
    await ensureUserWithReferral(msg, refPayload);

    const u = await getUser(userId);
    if (u?.is_blocked) {
      return bot.sendMessage(chatId, '🚫 <b>ACCESS DENIED</b>\n\nYour account has been blocked by the administrator.', { parse_mode: 'HTML' });
    }

    await showWelcome(chatId);
  } catch (err) {
    console.error('/start error:', err);
    bot.sendMessage(chatId, '⚠️ An error occurred. Please try again.').catch(() => {});
  }
});

/* ═══════════════════════════════════════════════════════════════
 *  👑 ADMIN COMMAND (/admin)
 * ═══════════════════════════════════════════════════════════════ */

bot.onText(/\/admin/, async (msg) => {
  if (!isAdmin(msg.from.id)) {
    return bot.sendMessage(msg.chat.id, '🚫 Admin access required.');
  }
  bot.sendMessage(msg.chat.id, adminMenuText(), {
    parse_mode: 'HTML',
    reply_markup: adminMenuKeyboard()
  });
});

/* ═══════════════════════════════════════════════════════════════
 *  🔘 CALLBACK QUERY HANDLER (MAIN)
 * ═══════════════════════════════════════════════════════════════ */

bot.on('callback_query', async (cb) => {
  const userId = cb.from.id;
  const chatId = cb.message.chat.id;
  const messageId = cb.message.message_id;
  const data = cb.data;

  try {
    await bot.answerCallbackQuery(cb.id).catch(() => {});

    const u = await getUser(userId);
    if (u?.is_blocked) {
      return bot.answerCallbackQuery(cb.id, { text: '🚫 You are blocked.', show_alert: true }).catch(() => {});
    }

    /* ── VERIFY JOIN ── */
    if (data === 'verify_join') {
      const m = await checkMembership(userId);

      // If a channel link is a private invite link, show a helpful message
      if (m.ch1Error === 'PRIVATE_LINK' || m.ch2Error === 'PRIVATE_LINK') {
        return bot.answerCallbackQuery(cb.id, {
          text: '⚠️ Channel link is a private invite link.\n\nAdmin must use a public @username link (e.g. t.me/YourChannel) for verification to work.',
          show_alert: true
        });
      }

      if (!m.ch1 || !m.ch2) {
        return bot.answerCallbackQuery(cb.id, {
          text: '⚠️ ACCESS DENIED!\n\n☠️ You Must Join Both Channels First!\n\n📢 Please Join Our Channels Then Verify Again.',
          show_alert: true
        });
      }

      await query(`UPDATE users SET is_verified=TRUE WHERE telegram_id=$1`, [userId]);
      await bot.answerCallbackQuery(cb.id, {
        text: '✅ Verification Successful!\n\n☠️ Welcome to FXA DARK Command Center.',
        show_alert: true
      });
      await showMainMenu(chatId, userId);
      return;
    }

    /* ── BACK TO WELCOME ── */
    if (data === 'back_welcome') {
      return showWelcome(chatId, messageId);
    }

    /* ── BACK TO MAIN ── */
    if (data === 'back_main') {
      clearSession(userId);
      return showMainMenu(chatId, userId, messageId);
    }

    /* ── LANGUAGE SWITCH ── */
    if (data.startsWith('set_lang_')) {
      const lang = data.replace('set_lang_', '');
      await query(`UPDATE users SET language=$1 WHERE telegram_id=$2`, [lang, userId]);
      return showMainMenu(chatId, userId, messageId);
    }

    /* ── MAIN MENU FEATURES (gated by membership) ── */
    if (data.startsWith('svc_')) {
      const m = await checkMembership(userId);
      if (!m.ch1 || !m.ch2) {
        return bot.answerCallbackQuery(cb.id, {
          text: '⚠️ ACCESS DENIED!\n\n☠️ You Must Join Both Channels First!',
          show_alert: true
        });
      }
      const svcKey = data.replace('svc_', '');
      const map = {
        gmail: 'svc_gmail', number: 'svc_number', sms: 'svc_sms', call: 'svc_call',
        camera: 'svc_camera', balance: 'svc_balance', refer: 'svc_refer', bonus: 'svc_bonus',
        profile: 'svc_profile', history: 'svc_history', help: 'svc_help', settings: 'svc_settings'
      };
      const settingKey = map[svcKey];
      if (settingKey) {
        const enabled = await getSetting(settingKey, '1');
        if (enabled !== '1') {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ This service is currently disabled.', show_alert: true });
        }
      }
      return handleService(cb, svcKey, chatId, messageId, userId);
    }

    /* ── ADMIN CALLBACKS ── */
    if (data.startsWith('adm_')) {
      if (!isAdmin(userId)) {
        return bot.answerCallbackQuery(cb.id, { text: '🚫 Admin access required.', show_alert: true });
      }
      return handleAdmin(cb, data, chatId, messageId, userId);
    }

  } catch (err) {
    console.error('Callback error:', err);
    bot.answerCallbackQuery(cb.id, { text: '⚠️ Error occurred. Try again.', show_alert: true }).catch(() => {});
  }
});

/* ═══════════════════════════════════════════════════════════════
 *  🎯 SERVICE HANDLER
 * ═══════════════════════════════════════════════════════════════ */

async function handleService(cb, svc, chatId, messageId, userId) {
  const u = await getUser(userId);

  switch (svc) {
    case 'gmail': {
      setSession(userId, 'gmail_input');
      return bot.editMessageText(
        `📧 <b>GMAIL INFO</b>\n\n${SEP}\n` +
        `Send me an email address to analyze.\n\n` +
        `🔍 <i>Public information only — Domain, Provider, MX, SPF, DMARC</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'number': {
      setSession(userId, 'number_input');
      return bot.editMessageText(
        `📱 <b>NUMBER INFO</b>\n\n${SEP}\n` +
        `Send me a phone number with country code (e.g. <code>+8801XXXXXXXXX</code>).\n\n` +
        `🔍 <i>Public validity, country, carrier & type info only</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'sms': {
      setSession(userId, 'sms_input');
      return bot.editMessageText(
        `💬 <b>SMS TEST</b>\n\n${SEP}\n` +
        `Send a number you <b>own or have permission</b> to test.\n\n` +
        `🚫 <i>SMS bombing / spam is strictly forbidden.</i>\n` +
        `⏱ Cooldown: ${CONFIG.RATE_LIMIT_SMS}s between requests\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'call': {
      setSession(userId, 'call_input');
      return bot.editMessageText(
        `📞 <b>CALL TEST</b>\n\n${SEP}\n` +
        `Send a number you <b>own or have permission</b> to test.\n\n` +
        `🚫 <i>Call bombing / harassment is strictly forbidden.</i>\n` +
        `⏱ Cooldown: ${CONFIG.RATE_LIMIT_CALL}s between requests\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'camera': {
      return bot.editMessageText(
        `📷 <b>CAMERA SECURITY</b>\n\n${SEP}\n` +
        `This service is designed for <b>authorized</b> camera & permission review.\n\n` +
        `✅ <b>Permitted:</b>\n` +
        `• Review camera permission policies\n` +
        `• Audit device security settings\n` +
        `• Generate security checklists\n\n` +
        `🚫 <b>Forbidden:</b>\n` +
        `• Activating cameras without consent\n` +
        `• Covert photo capture\n` +
        `• Location collection without permission\n\n` +
        `${SEP}\n📩 For a security audit request, contact admin via Help & Support.`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'balance': {
      const bal = Number(u?.balance || 0).toFixed(2);
      const tx = await query(
        `SELECT amount, type, description, created_at FROM transactions
         WHERE telegram_id=$1 ORDER BY created_at DESC LIMIT 10`, [userId]
      );
      let hist = tx.rows.length
        ? tx.rows.map(r => `• ${r.amount >= 0 ? '➕' : '➖'} <b>${Number(r.amount).toFixed(2)}</b> <i>(${r.type})</i> — ${new Date(r.created_at).toLocaleString()}`).join('\n')
        : '<i>No transactions yet.</i>';
      return bot.editMessageText(
        `💰 <b>MY BALANCE</b>\n\n${SEP}\n` +
        `💵 Current Balance: <b>${bal}</b>\n\n${SEP}\n` +
        `📊 <b>Recent Transactions</b>\n${hist}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'refer': {
      const botInfo = await bot.getMe();
      const link = `https://t.me/${botInfo.username}?start=${userId}`;
      return bot.editMessageText(
        `🎁 <b>REFER & EARN</b>\n\n${SEP}\n` +
        `🔗 Your Referral Link:\n<code>${link}</code>\n\n` +
        `👥 Total Referrals: <b>${u?.referral_count || 0}</b>\n` +
        `💰 Bonus per Referral: <b>${CONFIG.REFERRAL_BONUS}</b>\n\n${SEP}\n` +
        `Share your link — earn automatic bonus on each verified signup.`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'bonus': {
      const last = u?.last_daily_bonus ? new Date(u.last_daily_bonus).getTime() : 0;
      const now = Date.now();
      const day = 24 * 60 * 60 * 1000;
      if (last && now - last < day) {
        const waitH = Math.floor((day - (now - last)) / 3600000);
        const waitM = Math.floor(((day - (now - last)) % 3600000) / 60000);
        return bot.editMessageText(
          `🚀 <b>TELEGRAM BONUS</b>\n\n${SEP}\n` +
          `⏳ Already claimed today.\n⏰ Next claim in <b>${waitH}h ${waitM}m</b>\n${SEP}`,
          { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
        );
      }
      await addBalance(userId, CONFIG.DAILY_BONUS, 'daily_bonus', 'Daily bonus');
      await query(`UPDATE users SET last_daily_bonus=NOW() WHERE telegram_id=$1`, [userId]);
      return bot.editMessageText(
        `🚀 <b>TELEGRAM BONUS</b>\n\n${SEP}\n` +
        `✅ <b>Claimed successfully!</b>\n💰 +${CONFIG.DAILY_BONUS} added to your balance.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'profile': {
      const joinDate = u?.join_date ? new Date(u.join_date).toLocaleString() : 'N/A';
      const rating = u?.rating ? `${'⭐'.repeat(u.rating)} (${u.rating}/5)` : '<i>Not rated</i>';
      return bot.editMessageText(
        `👤 <b>MY PROFILE</b>\n\n${SEP}\n` +
        `🆔 Telegram ID: <code>${userId}</code>\n` +
        `👤 Username: @${u?.username || 'N/A'}\n` +
        `📝 First Name: ${u?.first_name || 'N/A'}\n` +
        `💰 Balance: <b>${Number(u?.balance || 0).toFixed(2)}</b>\n` +
        `👥 Referrals: <b>${u?.referral_count || 0}</b>\n` +
        `📅 Join Date: ${joinDate}\n` +
        `⭐ Your Rating: ${rating}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'history': {
      const rows = await query(
        `SELECT service, target, result, created_at FROM usage_history
         WHERE telegram_id=$1 ORDER BY created_at DESC LIMIT 15`, [userId]
      );
      const body = rows.rows.length
        ? rows.rows.map(r => `• <b>${r.service}</b> — ${r.target || '-'}\n  <i>${new Date(r.created_at).toLocaleString()}</i>`).join('\n')
        : '<i>No usage history yet.</i>';
      return bot.editMessageText(
        `📊 <b>USAGE HISTORY</b>\n\n${SEP}\n${body}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'help': {
      setSession(userId, 'rating_input');
      return bot.editMessageText(
        `🆘 <b>HELP & SUPPORT</b>\n\n${SEP}\n` +
        `📩 Contact Admin: ${ADMIN_IDS.map(id => `<a href="tg://user?id=${id}">Admin ${id}</a>`).join(', ')}\n\n` +
        `⭐ <b>Rate FXA DARK</b>\nSend a number from 1 to 5 to rate us.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'settings': {
      return bot.editMessageText(
        `⚙️ <b>SETTINGS</b>\n\n${SEP}\n` +
        `🌐 Language: <b>${u?.language === 'bn' ? 'বাংলা' : 'English'}</b>\n${SEP}`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🇬🇧 English', callback_data: 'set_lang_en' }, { text: '🇧🇩 বাংলা', callback_data: 'set_lang_bn' }],
              [{ text: '🔙 BACK TO MAIN MENU', callback_data: 'back_main' }]
            ]
          }
        }
      );
    }
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  🧠 TEXT MESSAGE HANDLER (session inputs)
 * ═══════════════════════════════════════════════════════════════ */

bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  const userId = msg.from.id;
  const chatId = msg.chat.id;
  const session = getSession(userId);
  if (!session) return;

  try {
    const u = await getUser(userId);
    if (u?.is_blocked) return;

    switch (session.action) {
      case 'gmail_input': {
        clearSession(userId);
        const email = msg.text.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return bot.sendMessage(chatId, '⚠️ Invalid email format. Send a valid email.', { reply_markup: backToMainKeyboard() });
        }
        const domain = email.split('@')[1].toLowerCase();
        await bot.sendMessage(chatId, '🔍 <i>Analyzing...</i>', { parse_mode: 'HTML' });
        const info = await analyzeEmail(email, domain);
        await logUsage(userId, 'Gmail Info', email, 'OK');
        return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
      }
      case 'number_input': {
        clearSession(userId);
        const raw = msg.text.trim();
        const clean = raw.replace(/[^\d+]/g, '');
        if (clean.length < 7) {
          return bot.sendMessage(chatId, '⚠️ Invalid number. Use country code, e.g. <code>+8801XXXXXXXXX</code>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        const info = analyzeNumber(clean);
        await logUsage(userId, 'Number Info', clean, 'OK');
        return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
      }
      case 'sms_input': {
        clearSession(userId);
        if (!CONFIG.SMS_API_URL || !CONFIG.SMS_API_KEY) {
          return bot.sendMessage(chatId, '⚠️ <b>SMS API — Not Configured</b>\n\nPlease contact admin to enable this service.', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        const rl = await checkRateLimit(userId, 'sms');
        if (!rl.ok) {
          return bot.sendMessage(chatId, `⏱ <b>Rate limit</b>\n\nPlease wait <b>${rl.wait}s</b> before next SMS test.`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        const number = msg.text.trim().replace(/[^\d+]/g, '');
        if (number.length < 7) {
          return bot.sendMessage(chatId, '⚠️ Invalid number format.', { reply_markup: backToMainKeyboard() });
        }
        try {
          const r = await axios.post(CONFIG.SMS_API_URL, { to: number, message: 'FXA DARK SMS TEST' }, {
            headers: { Authorization: `Bearer ${CONFIG.SMS_API_KEY}` }, timeout: 10000
          });
          await markRateLimit(userId, 'sms');
          await logUsage(userId, 'SMS Test', number, 'sent');
          return bot.sendMessage(chatId, `✅ <b>SMS Test Sent</b>\n\n📱 To: <code>${number}</code>\n📡 Status: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        } catch (e) {
          await logUsage(userId, 'SMS Test', number, 'failed');
          return bot.sendMessage(chatId, `❌ <b>SMS API Error</b>\n\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
      }
      case 'call_input': {
        clearSession(userId);
        if (!CONFIG.CALL_API_URL || !CONFIG.CALL_API_KEY) {
          return bot.sendMessage(chatId, '⚠️ <b>Call API — Not Configured</b>\n\nPlease contact admin to enable this service.', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        const rl = await checkRateLimit(userId, 'call');
        if (!rl.ok) {
          return bot.sendMessage(chatId, `⏱ <b>Rate limit</b>\n\nPlease wait <b>${rl.wait}s</b> before next call test.`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        const number = msg.text.trim().replace(/[^\d+]/g, '');
        if (number.length < 7) {
          return bot.sendMessage(chatId, '⚠️ Invalid number format.', { reply_markup: backToMainKeyboard() });
        }
        try {
          const r = await axios.post(CONFIG.CALL_API_URL, { to: number, action: 'test' }, {
            headers: { Authorization: `Bearer ${CONFIG.CALL_API_KEY}` }, timeout: 10000
          });
          await markRateLimit(userId, 'call');
          await logUsage(userId, 'Call Test', number, 'sent');
          return bot.sendMessage(chatId, `✅ <b>Call Test Initiated</b>\n\n📱 To: <code>${number}</code>\n📡 Status: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        } catch (e) {
          await logUsage(userId, 'Call Test', number, 'failed');
          return bot.sendMessage(chatId, `❌ <b>Call API Error</b>\n\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
      }
      case 'rating_input': {
        clearSession(userId);
        const stars = parseInt(msg.text.trim(), 10);
        if (isNaN(stars) || stars < 1 || stars > 5) {
          return bot.sendMessage(chatId, '⚠️ Send a number from 1 to 5.', { reply_markup: backToMainKeyboard() });
        }
        const editable = (await getSetting('rating_editable', '0')) === '1';
        const existing = await query(`SELECT id FROM ratings WHERE telegram_id=$1`, [userId]);
        if (existing.rows.length > 0 && !editable) {
          return bot.sendMessage(chatId, '⚠️ You have already rated. Rating is locked by admin.', { reply_markup: backToMainKeyboard() });
        }
        if (existing.rows.length > 0) {
          await query(`UPDATE ratings SET stars=$1, created_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
        } else {
          await query(`INSERT INTO ratings(telegram_id, stars) VALUES($1,$2)`, [userId, stars]);
        }
        await query(`UPDATE users SET rating=$1, rating_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
        return bot.sendMessage(chatId, `⭐ <b>Thank you!</b>\n\nYou rated FXA DARK: ${'⭐'.repeat(stars)} (${stars}/5)`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
      }
      case 'adm_target_user': {
        const targetId = parseInt(msg.text.trim(), 10);
        if (isNaN(targetId)) {
          clearSession(userId);
          return bot.sendMessage(chatId, '⚠️ Invalid user ID.');
        }
        const target = await getUser(targetId);
        if (!target) {
          clearSession(userId);
          return bot.sendMessage(chatId, '⚠️ User not found.');
        }
        const action = session.data.action;

        // For balance actions, transition to amount input
        if (action === 'addbal' || action === 'rembal') {
          setSession(userId, 'adm_balance_amount', { action: action === 'addbal' ? 'add' : 'remove', targetId });
          return bot.sendMessage(chatId, `💰 Send the amount to ${action === 'addbal' ? 'ADD to' : 'REMOVE from'} <code>${targetId}</code>:`, { parse_mode: 'HTML' });
        }

        clearSession(userId);
        if (action === 'block') {
          await query(`UPDATE users SET is_blocked=TRUE WHERE telegram_id=$1`, [targetId]);
          return bot.sendMessage(chatId, `✅ User <code>${targetId}</code> blocked.`, { parse_mode: 'HTML' });
        }
        if (action === 'unblock') {
          await query(`UPDATE users SET is_blocked=FALSE WHERE telegram_id=$1`, [targetId]);
          return bot.sendMessage(chatId, `✅ User <code>${targetId}</code> unblocked.`, { parse_mode: 'HTML' });
        }
        if (action === 'userinfo') {
          const tx = await query(`SELECT COUNT(*) FROM transactions WHERE telegram_id=$1`, [targetId]);
          const usage = await query(`SELECT COUNT(*) FROM usage_history WHERE telegram_id=$1`, [targetId]);
          return bot.sendMessage(chatId,
            `👤 <b>USER INFORMATION</b>\n\n${SEP}\n` +
            `🆔 ID: <code>${target.telegram_id}</code>\n` +
            `👤 Username: @${target.username || 'N/A'}\n` +
            `📝 Name: ${target.first_name || 'N/A'}\n` +
            `💰 Balance: <b>${Number(target.balance || 0).toFixed(2)}</b>\n` +
            `👥 Referrals: <b>${target.referral_count || 0}</b>\n` +
            `🚫 Blocked: ${target.is_blocked ? 'YES' : 'NO'}\n` +
            `✅ Verified: ${target.is_verified ? 'YES' : 'NO'}\n` +
            `📅 Joined: ${target.join_date ? new Date(target.join_date).toLocaleString() : 'N/A'}\n` +
            `📊 Transactions: ${tx.rows[0].count}\n` +
            `📈 Usage Records: ${usage.rows[0].count}\n${SEP}`,
            { parse_mode: 'HTML' });
        }
        return bot.sendMessage(chatId, '✅ Done.');
      }
      case 'adm_balance_amount': {
        const amount = parseFloat(msg.text.trim());
        if (isNaN(amount) || amount <= 0) {
          clearSession(userId);
          return bot.sendMessage(chatId, '⚠️ Invalid amount.');
        }
        const action = session.data.action;
        const targetId = session.data.targetId;
        clearSession(userId);
        if (action === 'add') {
          await addBalance(targetId, amount, 'admin_add', `Added by admin ${userId}`);
          return bot.sendMessage(chatId, `✅ Added <b>${amount}</b> to <code>${targetId}</code>.`, { parse_mode: 'HTML' });
        } else {
          await deductBalance(targetId, amount, 'admin_remove', `Removed by admin ${userId}`);
          return bot.sendMessage(chatId, `✅ Removed <b>${amount}</b> from <code>${targetId}</code>.`, { parse_mode: 'HTML' });
        }
      }
      case 'adm_broadcast': {
        clearSession(userId);
        const text = msg.text;
        const users = await query(`SELECT telegram_id FROM users WHERE is_blocked=FALSE`);
        let sent = 0, failed = 0;
        const statusMsg = await bot.sendMessage(chatId, `📢 Broadcasting to ${users.rows.length} users...`);
        for (const row of users.rows) {
          try {
            await bot.sendMessage(row.telegram_id, `📢 <b>FXA DARK BROADCAST</b>\n\n${SEP}\n\n${text}\n\n${SEP}`, { parse_mode: 'HTML' });
            sent++;
          } catch (e) { failed++; }
          await new Promise(r => setTimeout(r, 50));
        }
        return bot.editMessageText(`📢 <b>Broadcast Complete</b>\n\n✅ Sent: ${sent}\n❌ Failed: ${failed}`, { chat_id: chatId, message_id: statusMsg.message_id, parse_mode: 'HTML' });
      }
      case 'adm_channel_edit': {
        const key = session.data.key;
        clearSession(userId);
        await setSetting(key, msg.text.trim());
        return bot.sendMessage(chatId, `✅ <code>${key}</code> updated.`, { parse_mode: 'HTML' });
      }
      case 'adm_api_edit': {
        const key = session.data.key;
        clearSession(userId);
        await setSetting(key, msg.text.trim());
        return bot.sendMessage(chatId, `✅ <code>${key}</code> updated.`, { parse_mode: 'HTML' });
      }
    }
  } catch (err) {
    console.error('Message handler error:', err);
    bot.sendMessage(chatId, '⚠️ Error occurred. Please try again.').catch(() => {});
  }
});

/* ═══════════════════════════════════════════════════════════════
 *  📧 EMAIL ANALYZER (public info only)
 * ═══════════════════════════════════════════════════════════════ */

const KNOWN_PROVIDERS = {
  'gmail.com': 'Google / Gmail',
  'googlemail.com': 'Google / Gmail',
  'yahoo.com': 'Yahoo Mail',
  'outlook.com': 'Microsoft Outlook',
  'hotmail.com': 'Microsoft Hotmail',
  'live.com': 'Microsoft Live',
  'icloud.com': 'Apple iCloud',
  'protonmail.com': 'ProtonMail',
  'proton.me': 'ProtonMail',
  'aol.com': 'AOL Mail',
  'zoho.com': 'Zoho Mail',
  'mail.com': 'Mail.com',
  'yandex.com': 'Yandex Mail',
  'gmx.com': 'GMX Mail'
};

async function analyzeEmail(email, domain) {
  const provider = KNOWN_PROVIDERS[domain] || 'Unknown / Custom Domain';
  let mx = 'N/A', spf = 'Not checked', dmarc = 'Not checked';
  try {
    const mxRes = await axios.get(`https://dns.google/resolve?name=${domain}&type=MX`, { timeout: 8000 });
    if (mxRes.data?.Answer?.length) mx = mxRes.data.Answer.map(a => a.data).join(', ');
    else mx = 'No MX records found';
  } catch (e) { mx = 'Lookup failed'; }
  try {
    const spfRes = await axios.get(`https://dns.google/resolve?name=${domain}&type=TXT`, { timeout: 8000 });
    const txts = (spfRes.data?.Answer || []).map(a => a.data).filter(t => t.includes('v=spf1'));
    spf = txts.length ? txts.join(' | ') : 'No SPF record';
  } catch (e) { spf = 'Lookup failed'; }
  try {
    const dmarcRes = await axios.get(`https://dns.google/resolve?name=_dmarc.${domain}&type=TXT`, { timeout: 8000 });
    const txts = (dmarcRes.data?.Answer || []).map(a => a.data).filter(t => t.includes('v=DMARC1'));
    dmarc = txts.length ? txts.join(' | ') : 'No DMARC record';
  } catch (e) { dmarc = 'Lookup failed'; }

  return (
    `📧 <b>GMAIL / EMAIL INFO</b>\n\n${SEP}\n` +
    `📩 Email: <code>${email}</code>\n` +
    `🌐 Domain: <code>${domain}</code>\n` +
    `🏢 Provider: <b>${provider}</b>\n\n${SEP}\n` +
    `📡 <b>DNS Records (public)</b>\n` +
    `MX: <code>${mx}</code>\n` +
    `SPF: <code>${spf}</code>\n` +
    `DMARC: <code>${dmarc}</code>\n${SEP}\n\n` +
    `🔒 <i>Public information only — no private data accessed.</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  📱 NUMBER ANALYZER (public / structural info)
 * ═══════════════════════════════════════════════════════════════ */

const COUNTRY_CODES = {
  '1':   { country: 'USA / Canada', code: '+1' },
  '7':   { country: 'Russia / Kazakhstan', code: '+7' },
  '20':  { country: 'Egypt', code: '+20' },
  '27':  { country: 'South Africa', code: '+27' },
  '30':  { country: 'Greece', code: '+30' },
  '31':  { country: 'Netherlands', code: '+31' },
  '32':  { country: 'Belgium', code: '+32' },
  '33':  { country: 'France', code: '+33' },
  '34':  { country: 'Spain', code: '+34' },
  '39':  { country: 'Italy', code: '+39' },
  '40':  { country: 'Romania', code: '+40' },
  '41':  { country: 'Switzerland', code: '+41' },
  '43':  { country: 'Austria', code: '+43' },
  '44':  { country: 'United Kingdom', code: '+44' },
  '45':  { country: 'Denmark', code: '+45' },
  '46':  { country: 'Sweden', code: '+46' },
  '47':  { country: 'Norway', code: '+47' },
  '48':  { country: 'Poland', code: '+48' },
  '49':  { country: 'Germany', code: '+49' },
  '51':  { country: 'Peru', code: '+51' },
  '52':  { country: 'Mexico', code: '+52' },
  '54':  { country: 'Argentina', code: '+54' },
  '55':  { country: 'Brazil', code: '+55' },
  '56':  { country: 'Chile', code: '+56' },
  '57':  { country: 'Colombia', code: '+57' },
  '58':  { country: 'Venezuela', code: '+58' },
  '60':  { country: 'Malaysia', code: '+60' },
  '61':  { country: 'Australia', code: '+61' },
  '62':  { country: 'Indonesia', code: '+62' },
  '63':  { country: 'Philippines', code: '+63' },
  '64':  { country: 'New Zealand', code: '+64' },
  '65':  { country: 'Singapore', code: '+65' },
  '66':  { country: 'Thailand', code: '+66' },
  '81':  { country: 'Japan', code: '+81' },
  '82':  { country: 'South Korea', code: '+82' },
  '84':  { country: 'Vietnam', code: '+84' },
  '86':  { country: 'China', code: '+86' },
  '90':  { country: 'Turkey', code: '+90' },
  '91':  { country: 'India', code: '+91' },
  '92':  { country: 'Pakistan', code: '+92' },
  '93':  { country: 'Afghanistan', code: '+93' },
  '94':  { country: 'Sri Lanka', code: '+94' },
  '95':  { country: 'Myanmar', code: '+95' },
  '98':  { country: 'Iran', code: '+98' },
  '212': { country: 'Morocco', code: '+212' },
  '213': { country: 'Algeria', code: '+213' },
  '216': { country: 'Tunisia', code: '+216' },
  '218': { country: 'Libya', code: '+218' },
  '234': { country: 'Nigeria', code: '+234' },
  '254': { country: 'Kenya', code: '+254' },
  '255': { country: 'Tanzania', code: '+255' },
  '256': { country: 'Uganda', code: '+256' },
  '880': { country: 'Bangladesh', code: '+880' },
  '966': { country: 'Saudi Arabia', code: '+966' },
  '971': { country: 'UAE', code: '+971' },
  '972': { country: 'Israel', code: '+972' },
  '973': { country: 'Bahrain', code: '+973' },
  '974': { country: 'Qatar', code: '+974' },
  '975': { country: 'Bhutan', code: '+975' },
  '977': { country: 'Nepal', code: '+977' },
  '992': { country: 'Tajikistan', code: '+992' },
  '993': { country: 'Turkmenistan', code: '+993' },
  '994': { country: 'Azerbaijan', code: '+994' },
  '995': { country: 'Georgia', code: '+995' },
  '996': { country: 'Kyrgyzstan', code: '+996' },
  '998': { country: 'Uzbekistan', code: '+998' }
};

function analyzeNumber(raw) {
  const number = raw.startsWith('+') ? raw : '+' + raw;
  const digits = number.replace(/\D/g, '');
  let matched = null;
  for (const code of Object.keys(COUNTRY_CODES).sort((a, b) => b.length - a.length)) {
    if (digits.startsWith(code)) { matched = { code, ...COUNTRY_CODES[code] }; break; }
  }
  const valid = !!matched && digits.length >= matched.code.length + 5 && digits.length <= 15;
  const local = matched ? digits.slice(matched.code.length) : digits;
  let type = 'Unknown';
  if (matched?.code === '880') {
    if (local.startsWith('1')) type = 'Mobile';
    else type = 'Landline';
  } else {
    type = 'Unknown (carrier lookup not enabled)';
  }

  return (
    `📱 <b>NUMBER INFO</b>\n\n${SEP}\n` +
    `🔢 Number: <code>${number}</code>\n` +
    `✅ Valid: <b>${valid ? 'YES' : 'NO'}</b>\n` +
    `🌍 Country: <b>${matched?.country || 'Unknown'}</b>\n` +
    `📞 Country Code: <code>${matched?.code || 'N/A'}</code>\n` +
    `📡 Operator: <i>Not available</i>\n` +
    `📊 Type: <b>${type}</b>\n${SEP}\n\n` +
    `🔒 <i>Structural / public info only.</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  👑 ADMIN HANDLER
 * ═══════════════════════════════════════════════════════════════ */

async function handleAdmin(cb, data, chatId, messageId, userId) {
  const backToAdmin = {
    inline_keyboard: [[{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]]
  };

  if (data === 'adm_menu') {
    return bot.editMessageText(adminMenuText(), { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: adminMenuKeyboard() });
  }

  if (data === 'adm_stats') {
    const total = await query(`SELECT COUNT(*) FROM users`);
    const active = await query(`SELECT COUNT(*) FROM users WHERE is_blocked=FALSE`);
    const blocked = await query(`SELECT COUNT(*) FROM users WHERE is_blocked=TRUE`);
    const verified = await query(`SELECT COUNT(*) FROM users WHERE is_verified=TRUE`);
    const balance = await query(`SELECT COALESCE(SUM(balance),0) AS total FROM users`);
    const tx = await query(`SELECT COUNT(*) FROM transactions`);
    const usage = await query(`SELECT COUNT(*) FROM usage_history`);
    return bot.editMessageText(
      `📊 <b>BOT STATISTICS</b>\n\n${SEP}\n` +
      `👥 Total Users: <b>${total.rows[0].count}</b>\n` +
      `🟢 Active: <b>${active.rows[0].count}</b>\n` +
      `🚫 Blocked: <b>${blocked.rows[0].count}</b>\n` +
      `✅ Verified: <b>${verified.rows[0].count}</b>\n` +
      `💰 Total Balance: <b>${Number(balance.rows[0].total).toFixed(2)}</b>\n` +
      `📊 Transactions: <b>${tx.rows[0].count}</b>\n` +
      `📈 Usage Records: <b>${usage.rows[0].count}</b>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }

  if (data === 'adm_userinfo') {
    setSession(userId, 'adm_target_user', { action: 'userinfo' });
    return bot.editMessageText('👤 <b>USER INFO</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_block') {
    setSession(userId, 'adm_target_user', { action: 'block' });
    return bot.editMessageText('🚫 <b>BLOCK USER</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_unblock') {
    setSession(userId, 'adm_target_user', { action: 'unblock' });
    return bot.editMessageText('✅ <b>UNBLOCK USER</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_addbal' || data === 'adm_rembal') {
    setSession(userId, 'adm_target_user', { action: data === 'adm_addbal' ? 'addbal' : 'rembal' });
    return bot.editMessageText('💰 Send the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_broadcast') {
    setSession(userId, 'adm_broadcast');
    return bot.editMessageText('📢 <b>BROADCAST</b>\n\nSend the message text to broadcast to all active users.', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_referral') {
    const r = await query(`SELECT COUNT(*) AS c FROM users WHERE referred_by IS NOT NULL`);
    return bot.editMessageText(
      `🎁 <b>REFERRAL MANAGEMENT</b>\n\n${SEP}\n` +
      `👥 Total Referred Users: <b>${r.rows[0].c}</b>\n` +
      `💰 Bonus per Referral: <b>${CONFIG.REFERRAL_BONUS}</b>\n${SEP}\n\n` +
      `<i>To change bonus, edit CONFIG.REFERRAL_BONUS in code.</i>`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
  if (data === 'adm_bonus') {
    return bot.editMessageText(
      `🚀 <b>BONUS MANAGEMENT</b>\n\n${SEP}\n` +
      `💰 Daily Bonus: <b>${CONFIG.DAILY_BONUS}</b>\n` +
      `⏱ Cooldown: 24 hours\n${SEP}\n\n` +
      `<i>To change, edit CONFIG.DAILY_BONUS in code.</i>`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
  if (data === 'adm_channels') {
    const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
    const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);
    return bot.editMessageText(
      `📡 <b>CHANNEL MANAGEMENT</b>\n\n${SEP}\n` +
      `📢 Channel 01 Link: <code>${ch1Link}</code>\n\n` +
      `📢 Channel 02 Link: <code>${ch2Link}</code>\n${SEP}\n\n` +
      `<i>Use public @username links (t.me/username). Private invite links cannot be verified automatically.</i>`,
      {
        chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '✏️ EDIT CH1 LINK', callback_data: 'adm_ch_edit:ch1_link' }],
            [{ text: '✏️ EDIT CH2 LINK', callback_data: 'adm_ch_edit:ch2_link' }],
            [{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]
          ]
        }
      }
    );
  }
  if (data === 'adm_rating') {
    const total = await query(`SELECT COUNT(*) AS c, COALESCE(AVG(stars),0) AS a FROM ratings`);
    const dist = await query(`SELECT stars, COUNT(*) AS c FROM ratings GROUP BY stars ORDER BY stars DESC`);
    const editable = await getSetting('rating_editable', '0');
    let distStr = '';
    for (let s = 5; s >= 1; s--) {
      const row = dist.rows.find(r => r.stars === s);
      distStr += `${'⭐'.repeat(s)} : <b>${row?.c || 0}</b>\n`;
    }
    return bot.editMessageText(
      `⭐ <b>STAR RATING MANAGEMENT</b>\n\n${SEP}\n` +
      `📊 Total Ratings: <b>${total.rows[0].c}</b>\n` +
      `⭐ Average: <b>${Number(total.rows[0].a).toFixed(2)}</b>\n` +
      `✏️ Editable: <b>${editable === '1' ? 'YES' : 'NO'}</b>\n\n` +
      `${SEP}\n${distStr}${SEP}`,
      {
        chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: editable === '1' ? '🔒 LOCK RATING' : '✏️ ALLOW RATING EDIT', callback_data: 'adm_toggle_rating' }],
            [{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]
          ]
        }
      }
    );
  }
  if (data === 'adm_usage') {
    const r = await query(`SELECT service, COUNT(*) AS c FROM usage_history GROUP BY service ORDER BY c DESC LIMIT 20`);
    const body = r.rows.length ? r.rows.map(x => `• ${x.service}: <b>${x.c}</b>`).join('\n') : '<i>No usage yet.</i>';
    return bot.editMessageText(
      `📊 <b>USAGE HISTORY (Global)</b>\n\n${SEP}\n${body}\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
  if (data === 'adm_services') {
    const keys = ['svc_gmail','svc_number','svc_sms','svc_call','svc_camera','svc_balance','svc_refer','svc_bonus','svc_profile','svc_history','svc_help','svc_settings'];
    const labels = {
      svc_gmail: '📧 Gmail Info', svc_number: '📱 Number Info', svc_sms: '💬 SMS Test',
      svc_call: '📞 Call Test', svc_camera: '📷 Camera', svc_balance: '💰 Balance',
      svc_refer: '🎁 Referral', svc_bonus: '🚀 Bonus', svc_profile: '👤 Profile',
      svc_history: '📊 History', svc_help: '🆘 Help', svc_settings: '⚙️ Settings'
    };
    const kb = [];
    for (const k of keys) {
      const v = await getSetting(k, '1');
      kb.push([{ text: `${v === '1' ? '🟢' : '🔴'} ${labels[k]}`, callback_data: `adm_svc_toggle:${k}` }]);
    }
    kb.push([{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]);
    return bot.editMessageText(
      `🎛 <b>SERVICE TOGGLE</b>\n\n${SEP}\nTap a service to toggle ON/OFF:\n\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } }
    );
  }
  if (data === 'adm_api') {
    const smsUrl = CONFIG.SMS_API_URL || 'Not set';
    const smsKey = CONFIG.SMS_API_KEY ? '✅ SET' : '❌ NOT SET';
    const callUrl = CONFIG.CALL_API_URL || 'Not set';
    const callKey = CONFIG.CALL_API_KEY ? '✅ SET' : '❌ NOT SET';
    return bot.editMessageText(
      `🔌 <b>API MANAGEMENT</b>\n\n${SEP}\n` +
      `📩 SMS API URL: <code>${smsUrl}</code>\n` +
      `🔑 SMS API KEY: <b>${smsKey}</b>\n\n` +
      `📞 Call API URL: <code>${callUrl}</code>\n` +
      `🔑 Call API KEY: <b>${callKey}</b>\n${SEP}\n\n` +
      `<i>Set via Render Environment Variables: SMS_API_URL, SMS_API_KEY, CALL_API_URL, CALL_API_KEY</i>`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  👑 ADMIN SECOND CALLBACK HANDLER (colon-delimited actions)
 * ═══════════════════════════════════════════════════════════════ */

bot.on('callback_query', async (cb) => {
  const data = cb.data || '';
  if (!data.startsWith('adm_')) return;
  const userId = cb.from.id;
  const chatId = cb.message.chat.id;
  const messageId = cb.message.message_id;
  if (!isAdmin(userId)) return;
  try {
    if (data.startsWith('adm_ch_edit:')) {
      const key = data.split(':')[1];
      setSession(userId, 'adm_channel_edit', { key });
      return bot.editMessageText(
        `✏️ Send new value for <code>${key}</code>:\n\n<i>Example: https://t.me/YourChannel</i>`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: { inline_keyboard: [[{ text: '🔙 BACK TO CHANNELS', callback_data: 'adm_channels' }]] }
        }
      );
    }
    if (data.startsWith('adm_api_edit:')) {
      const key = data.split(':')[1];
      setSession(userId, 'adm_api_edit', { key });
      return bot.editMessageText(`✏️ Send new value for <code>${key}</code>:`, {
        chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: '🔙 BACK TO API', callback_data: 'adm_api' }]] }
      });
    }
    if (data.startsWith('adm_svc_toggle:')) {
      const key = data.split(':')[1];
      const cur = await getSetting(key, '1');
      await setSetting(key, cur === '1' ? '0' : '1');
      await bot.answerCallbackQuery(cb.id, { text: `Toggled ${key}` }).catch(() => {});
      return handleAdmin(cb, 'adm_services', chatId, messageId, userId);
    }
    if (data === 'adm_toggle_rating') {
      const cur = await getSetting('rating_editable', '0');
      await setSetting('rating_editable', cur === '1' ? '0' : '1');
      await bot.answerCallbackQuery(cb.id, { text: 'Rating editability toggled' }).catch(() => {});
      return handleAdmin(cb, 'adm_rating', chatId, messageId, userId);
    }
  } catch (err) {
    console.error('Admin callback error:', err);
    bot.answerCallbackQuery(cb.id, { text: '⚠️ Error' }).catch(() => {});
  }
});

/* ═══════════════════════════════════════════════════════════════
 *  🛡 GLOBAL ERROR HANDLERS
 * ═══════════════════════════════════════════════════════════════ */

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

/* ═══════════════════════════════════════════════════════════════
 *  🚀 BOOT
 * ═══════════════════════════════════════════════════════════════ */

(async () => {
  try {
    await initDatabase();
    const me = await bot.getMe();
    console.log(`✅ ${CONFIG.BOT_NAME} v${CONFIG.BOT_VERSION} online as @${me.username}`);
    console.log(`👑 Admin IDs: ${ADMIN_IDS.join(', ')}`);
    console.log(`📢 Channel 01: ${CONFIG.CHANNEL_1_LINK}`);
    console.log(`📢 Channel 02: ${CONFIG.CHANNEL_2_LINK}`);
  } catch (err) {
    console.error('❌ Boot error:', err);
    process.exit(1);
  }
})();
