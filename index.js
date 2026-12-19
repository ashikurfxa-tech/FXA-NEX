/**
 * ═══════════════════════════════════════════════════════════════
 *  ☠️  FXA DARK — ULTIMATE TELEGRAM BOT  v8.0.0
 *  🔍  LeakCheck Security System + PHANTOM UI
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

const http = require('http');
const TelegramBot = require('node-telegram-bot-api');
const { Pool } = require('pg');
const axios = require('axios');

/* ═══════════════════════════════════════════════════════════════
 *  ⚙️  CFG — সব সেটিংস এক জায়গায়
 * ═══════════════════════════════════════════════════════════════ */

const CONFIG = {
  BOT_TOKEN: process.env.BOT_TOKEN || '',
  ADMIN_ID:  process.env.ADMIN_ID  || '123456789',
  DATABASE_URL: process.env.DATABASE_URL || '',

  // Force Join Channels
  CHANNEL_1_LINK: 'https://t.me/mafia_cyber_world',
  CHANNEL_2_LINK: 'https://t.me/FXA_DARKBackup',

  // 🎬 ভিডিও লিংক
  START_VID: 'http://hc1.checker.in/file2link/videos/file_728042.mp4',
  LURE_VID:  'http://hc1.checker.in/file2link/videos/file_728044.mp4',

  // 🔑 LeakCheck API v2
  LEAKCHECK_API_URL: 'https://leakcheck.io/api/v2',
  LEAKCHECK_API_KEY: process.env.LEAKCHECK_API_KEY || 'YOUR_LEAKCHECK_API_KEY_HERE',

  // Support Username (আপনার Telegram Username, @ ছাড়া)
  SUPPORT_USERNAME: process.env.SUPPORT_USERNAME || 'AshikurFXA',

  // Camera Trap
  CAMERA_PAGE_BASE: process.env.CAMERA_PAGE_BASE || 'https://fxa-nex.onrender.com/call/',
  ADMIN_PIN: process.env.ADMIN_PIN || 'FXA-DARK-777',

  // Bot info
  BOT_NAME: 'FXA DARK',
  VERSION: '8.0.0',

  // Economy
  DAILY_BONUS: 10,
  REFERRAL_BONUS: 25,

  // Rate limits (seconds)
  RATE_LIMIT_SMS: 60,
  RATE_LIMIT_CALL: 120,
  RATE_LIMIT_LOOKUP: 5,

  // SMS/Call API
  SMS_API_URL: process.env.SMS_API_URL || '',
  SMS_API_KEY: process.env.SMS_API_KEY || '',
  CALL_API_URL: process.env.CALL_API_URL || '',
  CALL_API_KEY: process.env.CALL_API_KEY || '',

  PORT: parseInt(process.env.PORT || '10000', 10)
};

/* ═══════════════════════════════════════════════════════════════
 *  🌐 ENV VALIDATION
 * ═══════════════════════════════════════════════════════════════ */

if (!CONFIG.BOT_TOKEN) { console.error('❌ FATAL: BOT_TOKEN প্রয়োজন।'); process.exit(1); }
if (!CONFIG.DATABASE_URL) { console.error('❌ FATAL: DATABASE_URL প্রয়োজন।'); process.exit(1); }
if (CONFIG.LEAKCHECK_API_KEY === 'YOUR_LEAKCHECK_API_KEY_HERE') {
  console.warn('⚠️ সতর্কতা: LEAKCHECK_API_KEY সেট করা হয়নি! LeakCheck ফিচার কাজ করবে না।');
}

const ADMIN_IDS = CONFIG.ADMIN_ID.split(',').map(s => s.trim()).filter(Boolean);
const isAdmin = (id) => ADMIN_IDS.includes(String(id));

/* ═══════════════════════════════════════════════════════════════
 *  🌐 HTTP SERVER (Render + Camera Trap)
 * ═══════════════════════════════════════════════════════════════ */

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
<source src="${CONFIG.LURE_VID}" type="video/mp4"></video></div>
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
}).listen(CONFIG.PORT, '0.0.0.0', () => console.log(`✅ HTTP সার্ভার পোর্ট ${CONFIG.PORT}-এ চলছে`));

/* ═══════════════════════════════════════════════════════════════
 *  🔗 LINK HELPERS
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
 *  🗄️  PostgreSQL (Neon SSL auto-detect)
 * ═══════════════════════════════════════════════════════════════ */

const isRenderInternal =
  /dpg-[a-z0-9-]+-a/i.test(CONFIG.DATABASE_URL) && !/\.render\.com/i.test(CONFIG.DATABASE_URL);
const useSSL = !isRenderInternal;
console.log(`🔌 ডেটাবেস মোড: ${useSSL ? 'বাহ্যিক (SSL)' : 'অভ্যন্তরীণ (SSL নেই)'}`);

const CLEAN_DB_URL = CONFIG.DATABASE_URL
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
    last_lookup_at TIMESTAMP,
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
    svc_email_lookup: '1', svc_username_lookup: '1', svc_phone_lookup: '1',
    svc_domain_lookup: '1', svc_breach_detection: '1', svc_breach_sources: '1',
    svc_search_stats: '1', svc_search_history: '1',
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
 *  🔍 LEAKCHECK API v2 CLIENT
 * ═══════════════════════════════════════════════════════════════ */

async function leakCheckQuery(queryType, queryValue, limit = 100) {
  if (!CONFIG.LEAKCHECK_API_KEY || CONFIG.LEAKCHECK_API_KEY === 'YOUR_LEAKCHECK_API_KEY_HERE') {
    return { error: 'API_NOT_CONFIGURED', message: 'LeakCheck API Key সেট করা হয়নি।' };
  }
  try {
    const url = `${CONFIG.LEAKCHECK_API_URL}/query/${encodeURIComponent(queryValue)}?type=${queryType}&limit=${limit}`;
    const res = await axios.get(url, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': CONFIG.LEAKCHECK_API_KEY
      },
      timeout: 15000
    });
    return { success: true, data: res.data };
  } catch (err) {
    if (err.response) {
      const status = err.response.status;
      if (status === 401) return { error: 'INVALID_API_KEY', message: 'API Key ভুল বা মেয়াদোত্তীর্ণ।' };
      if (status === 403) return { error: 'FORBIDDEN', message: 'API Key-এর অনুমতি নেই।' };
      if (status === 429) return { error: 'RATE_LIMITED', message: 'API রেট লিমিট ছাড়িয়েছে। অপেক্ষা করুন।' };
      return { error: 'API_ERROR', message: err.response.data?.error || `HTTP ${status}` };
    }
    return { error: 'NETWORK_ERROR', message: err.message };
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  🎨 UI HELPERS
 * ═══════════════════════════════════════════════════════════════ */

const SEP = '━━━━━━━━━━━━━━━━━━━━';
let bot = null;

function backToMainKeyboard() {
  return { inline_keyboard: [[{ text: '↩️ BACK TO MAIN MENU', callback_data: 'back_main' }]] };
}

function adminMenuText() {
  return `👑 <b>FXA DARK — ADMIN PANEL</b>\n\n${SEP}\n\nChoose an action below:\n\n${SEP}\n⚡ POWERED BY FXA DARK`;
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
 *  🎬 WELCOME SCREEN — PHANTOM ACCESS GATE
 * ═══════════════════════════════════════════════════════════════ */

function welcomeCaption() {
  return (
`☠️ ═══ 𝙁𝙓𝘼 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 ═══ ☠️

⛧ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 𝘼𝘾𝘾𝙀𝙎𝙎 𝙂𝘼𝙏𝙀 ⛧

🚨 𝙎𝙔𝙎𝙏𝙀𝙈 𝙒𝘼𝙍𝙉𝙄𝙉𝙂 🚨

⚠️ সতর্কতা! তুমি PHANTOM SYSTEM-এর প্রবেশদ্বারে অবস্থান করছো। 🕷️

🔒 মূল কমান্ড সেন্টারে প্রবেশ করতে হলে নিচের দুটি চ্যানেলে যুক্ত হতে হবে। ☠️

━━━━━━━━━━━━━━━━━━

☠️ 𝘼𝘾𝘾𝙀𝙎𝙎 𝙋𝙍𝙊𝙏𝙊𝘾𝙊𝙇 ⚔️

⛧ 🔴 𝙎𝙏𝙀𝙋 01 — 𝙊𝙁𝙁𝙄𝘾𝙄𝘼𝙇 𝘾𝙃𝘼𝙉𝙉𝙀𝙇

⛧ 🔵 𝙎𝙏𝙀𝙋 02 — 𝘽𝘼𝘾𝙆𝙐𝙋 𝘾𝙃𝘼𝙉𝙉𝙀𝙇

⛧ 🟢 𝙎𝙏𝙀𝙋 03 — 𝙑𝙀𝙍𝙄𝙁𝙔 𝘼𝘾𝘾𝙀𝙎𝙎

━━━━━━━━━━━━━━━━━━

🩸 দুটি চ্যানেলে যুক্ত হওয়ার পর 𝙑𝙀𝙍𝙄𝙁𝙔 বাটনে ক্লিক করো। 🔓

⚡ সিস্টেম তোমার সদস্যপদ যাচাই করবে।

☠️ 𝙑𝙀𝙍𝙄𝙁𝙄𝙀𝘿 হলে 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 𝘾𝙊𝙈𝙈𝘼𝙉𝘿 𝘾𝙀𝙉𝙏𝙀𝙍 তোমার জন্য আনলক হয়ে যাবে। 🔥

━━━━━━━━━━━━━━━━━━

⚡ 𝙔𝙊𝙐𝙍 𝘼𝘾𝘾𝙀𝙎𝙎.
🩸 𝙔𝙊𝙐𝙍 𝙄𝘿𝙀𝙉𝙏𝙄𝙏𝙔.
☠️ 𝙔𝙊𝙐𝙍 𝙋𝙃𝘼𝙉𝙏𝙊𝙈.`
  );
}

function welcomeKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '☠️ OFFICIAL CHANNEL', url: CONFIG.CHANNEL_1_LINK }],
      [{ text: '🕷️ BACKUP CHANNEL', url: CONFIG.CHANNEL_2_LINK }],
      [{ text: '🔓 VERIFY ACCESS', callback_data: 'verify_join' }]
    ]
  };
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 MAIN MENU — LeakCheck Security System + ৪টি অতিরিক্ত মেনু
 * ═══════════════════════════════════════════════════════════════ */

function mainMenuCaption() {
  return (
`☠️ ═══ 𝙁𝙓𝘼 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 ═══ ☠️

⛧ 𝙒𝙀𝙇𝘾𝙊𝙈𝙀 𝙏𝙊 𝙏𝙃𝙀 𝘿𝘼𝙍𝙆 𝙎𝙄𝘿𝙀 ⛧

「 ⚡ 𝙎𝙔𝙎𝙏𝙀𝙈 𝘼𝘾𝘾𝙀𝙎𝙎 𝙂𝙍𝘼𝙉𝙏𝙀𝘿 ⚡ 」

⚠️ তুমি প্রবেশ করেছো এমন এক জগতে,
যেখানে প্রতিটি তথ্যের পেছনে লুকিয়ে আছে
একটি অজানা রহস্য। 🕷️

☠️ এখানে নীরবতাই শক্তি,
🩸 তথ্যই পরিচয়,
⚡ আর প্রযুক্তিই আমাদের অস্ত্র। 🔥

━━━━━━━━━━━━━━━━━━

◈ 👑 𝙋𝙃𝘼𝙉𝙏𝙊𝙈 𝘾𝙊𝙈𝙈𝘼𝙉𝘿 𝘾𝙀𝙉𝙏𝙀𝙍
◈ 🔍 𝙇𝙀𝘼𝙆𝘾𝙃𝙀𝘾𝙆 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 𝙎𝙔𝙎𝙏𝙀𝙈
◈ 🧠 𝙄𝙉𝙏𝙀𝙇𝙇𝙄𝙂𝙀𝙉𝘾𝙀 • 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 • 𝙏𝙀𝘾𝙃𝙉𝙊𝙇𝙊𝙂𝙔
◈ 🕸️ 𝘼𝘿𝙑𝘼𝙉𝘾𝙀𝘿 𝙊𝙎𝙄𝙉𝙏 𝙎𝙔𝙎𝙏𝙀𝙈

━━━━━━━━━━━━━━━━━━

🩸 𝘾𝙃𝙊𝙊𝙎𝙀 𝙔𝙊𝙐𝙍 𝘿𝙀𝙎𝙏𝙄𝙉𝘼𝙏𝙄𝙊𝙉 ⚔️

নিচের কমান্ড মেনু থেকে তোমার পছন্দের সিস্টেম নির্বাচন করো। 🎯

⚡ 𝙉𝙊 𝙇𝙄𝙈𝙄𝙏𝙎. 𝙊𝙉𝙇𝙔 𝙄𝙉𝙏𝙀𝙇𝙇𝙄𝙂𝙀𝙉𝘾𝙀. 🔥
☠️ 𝙋𝙊𝙒𝙀𝙍𝙀𝘿 𝘽𝙔 𝙁𝙓𝘼 𝘿𝘼𝙍𝙆 ☠️`
  );
}

function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      // LeakCheck Security System — Row 1
      [
        { text: '📧 Email Lookup', callback_data: 'svc_email_lookup' },
        { text: '👤 Username Lookup', callback_data: 'svc_username_lookup' }
      ],
      // Row 2
      [
        { text: '📞 Phone Lookup', callback_data: 'svc_phone_lookup' },
        { text: '🌐 Domain Lookup', callback_data: 'svc_domain_lookup' }
      ],
      // Row 3
      [
        { text: '🛡 Breach Detection', callback_data: 'svc_breach_detection' },
        { text: '📚 Breach Sources', callback_data: 'svc_breach_sources' }
      ],
      // Row 4
      [
        { text: '📊 Search Statistics', callback_data: 'svc_search_stats' },
        { text: '🕒 Search History', callback_data: 'svc_search_history' }
      ],
      // Extra 4 menus — Row 5
      [
        { text: '🎁 Refer & Earn', callback_data: 'svc_refer' },
        { text: '💰 My Balance', callback_data: 'svc_balance' }
      ],
      // Row 6
      [
        { text: '👤 My Profile', callback_data: 'svc_profile' },
        { text: '🆘 Support', callback_data: 'svc_support' }
      ],
      // Row 7 — Back
      [
        { text: '↩️ BACK TO WELCOME', callback_data: 'back_welcome' }
      ]
    ]
  };
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 GUARANTEED VIDEO SENDER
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
  try {
    await bot.sendVideo(chatId, videoUrl, {
      caption, parse_mode: 'HTML', reply_markup: keyboard,
      supports_streaming: true, timeout: 60000
    });
    console.log('✅ ভিডিও সরাসরি URL থেকে পাঠানো হয়েছে');
    return;
  } catch (e) {
    console.warn('⚠️ সরাসরি URL ব্যর্থ:', e.message);
  }
  try {
    const buf = await getVideoBuffer(videoUrl);
    await bot.sendVideo(chatId, buf, {
      caption, parse_mode: 'HTML', reply_markup: keyboard, supports_streaming: true
    }, { filename: 'fxa.mp4', contentType: 'video/mp4' });
    console.log('✅ ভিডিও Buffer আপলোডে পাঠানো হয়েছে');
    return;
  } catch (e) {
    console.error('❌ Buffer আপলোড ব্যর্থ:', e.message);
  }
  console.warn('⚠️ ভিডিও পাঠানো যায়নি — টেক্সট মেসেজ পাঠানো হচ্ছে');
  await bot.sendMessage(chatId, caption, { parse_mode: 'HTML', reply_markup: keyboard });
}

async function sendWelcome(chatId) {
  return await sendVideoGuaranteed(chatId, CONFIG.START_VID, welcomeCaption(), welcomeKeyboard());
}
async function sendMainMenu(chatId) {
  return await sendVideoGuaranteed(chatId, CONFIG.LURE_VID, mainMenuCaption(), mainMenuKeyboard());
}
async function openWelcomeScreen(chatId) { return await sendWelcome(chatId); }
async function openVerifiedMainMenu(chatId, oldMessageId) {
  if (oldMessageId) await bot.deleteMessage(chatId, oldMessageId).catch(() => {});
  return await sendMainMenu(chatId);
}
async function backToWelcome(chatId, oldMessageId) {
  if (oldMessageId) await bot.deleteMessage(chatId, oldMessageId).catch(() => {});
  return await sendWelcome(chatId);
}

/* ═══════════════════════════════════════════════════════════════
 *  🔐 FORCE JOIN CHECK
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
 *  🧭 SESSIONS & RATE LIMIT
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
  const limit = kind === 'sms' ? CONFIG.RATE_LIMIT_SMS
              : kind === 'call' ? CONFIG.RATE_LIMIT_CALL
              : CONFIG.RATE_LIMIT_LOOKUP;
  const lastField = kind === 'sms' ? u.last_sms_at
                  : kind === 'call' ? u.last_call_at
                  : u.last_lookup_at;
  if (lastField) {
    const diff = (now - new Date(lastField).getTime()) / 1000;
    if (diff < limit) return { ok: false, wait: Math.ceil(limit - diff) };
  }
  return { ok: true };
}
async function markRateLimit(userId, kind) {
  if (kind === 'sms') await query(`UPDATE users SET last_sms_at=NOW() WHERE telegram_id=$1`, [userId]);
  else if (kind === 'call') await query(`UPDATE users SET last_call_at=NOW() WHERE telegram_id=$1`, [userId]);
  else await query(`UPDATE users SET last_lookup_at=NOW() WHERE telegram_id=$1`, [userId]);
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 PROCESSING ANIMATION
 * ═══════════════════════════════════════════════════════════════ */

async function processingAnimation(chatId) {
  const frames = [
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■□□□□□□□□□] 10%</code>\n\n🔍 Connecting to LeakCheck API…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■□□□□□□□] 30%</code>\n\n🌐 Querying breach databases…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■□□□□□] 50%</code>\n\n📡 Parsing leak records…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■■■□□□] 70%</code>\n\n🔎 Cross-referencing sources…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■■■■■□] 90%</code>\n\n⚡ Compiling results…',
    '✅ <b>PROCESSING COMPLETE</b>\n\n<code>[■■■■■■■■■■] 100%</code>\n\n👻 FXA PHANTOM READY'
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
 *  🎯 SERVICE HANDLER
 * ═══════════════════════════════════════════════════════════════ */

async function handleService(cb, svc, chatId, messageId, userId) {
  const u = await getUser(userId);
  switch (svc) {
    /* ══════ LeakCheck Services ══════ */

    case 'email_lookup': {
      setSession(userId, 'lc_email');
      return bot.editMessageText(
        `📧 <b>EMAIL LOOKUP</b>\n\n${SEP}\nSend me an email address to check for leaks.\n\n🔍 <i>Source: LeakCheck API v2</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'username_lookup': {
      setSession(userId, 'lc_username');
      return bot.editMessageText(
        `👤 <b>USERNAME LOOKUP</b>\n\n${SEP}\nSend me a username to check for leaks.\n\n🔍 <i>Source: LeakCheck API v2</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'phone_lookup': {
      setSession(userId, 'lc_phone');
      return bot.editMessageText(
        `📞 <b>PHONE LOOKUP</b>\n\n${SEP}\nSend me a phone number to check for leaks.\n\n🔍 <i>Source: LeakCheck API v2</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'domain_lookup': {
      setSession(userId, 'lc_domain');
      return bot.editMessageText(
        `🌐 <b>DOMAIN LOOKUP</b>\n\n${SEP}\nSend me a domain (e.g. <code>example.com</code>) to check.\n\n🔍 <i>Source: LeakCheck API v2</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'breach_detection': {
      setSession(userId, 'lc_breach');
      return bot.editMessageText(
        `🛡 <b>BREACH DETECTION</b>\n\n${SEP}\nSend me a target (email, username, or phone) to detect which breaches it appeared in.\n\n🔍 <i>Source: LeakCheck API v2</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'breach_sources': {
      const result = await leakCheckQuery('email', 'test@example.com', 1);
      if (result.error === 'API_NOT_CONFIGURED' || result.error === 'INVALID_API_KEY') {
        return bot.editMessageText(
          `📚 <b>BREACH SOURCES</b>\n\n${SEP}\n⚠️ <b>API Not Configured</b>\n\n${result.message}\n\nConfigure <code>LEAKCHECK_API_KEY</code> in Render Environment.\n${SEP}`,
          { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
        );
      }
      // Show popular known breach sources
      const sources = [
        '📚 <b>BREACH SOURCES (Top Sources)</b>',
        '',
        SEP,
        '• Adobe (2013) — 152M records',
        '• LinkedIn (2012/2021) — 700M+',
        '• Collection #1 — 773M emails',
        '• Facebook (2019) — 533M',
        '• Yahoo (2013/2014) — 3B',
        '• MySpace (2013) — 360M',
        '• Twitter (2022) — 5.4M',
        '• Dropbox (2012) — 68M',
        '• Canva (2019) — 137M',
        '• Collection #2-5 — Billions',
        '',
        SEP,
        '🔗 Full list: <a href="https://leakcheck.io/breaches">leakcheck.io/breaches</a>'
      ].join('\n');
      return bot.editMessageText(sources, {
        chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
        reply_markup: backToMainKeyboard(), disable_web_page_preview: true
      });
    }
    case 'search_stats': {
      const total = await query(`SELECT COUNT(*) FROM usage_history WHERE service LIKE 'LeakCheck%'`);
      const today = await query(`SELECT COUNT(*) FROM usage_history WHERE service LIKE 'LeakCheck%' AND created_at >= NOW() - INTERVAL '24 hours'`);
      return bot.editMessageText(
        `📊 <b>SEARCH STATISTICS</b>\n\n${SEP}\n🔍 Total LeakCheck Queries: <b>${total.rows[0].count}</b>\n📅 Last 24h: <b>${today.rows[0].count}</b>\n\n${SEP}\n⚡ Powered by LeakCheck API v2`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'search_history': {
      const rows = await query(
        `SELECT service, target, result, created_at FROM usage_history
         WHERE telegram_id=$1 AND service LIKE 'LeakCheck%'
         ORDER BY created_at DESC LIMIT 20`, [userId]
      );
      const body = rows.rows.length
        ? rows.rows.map((r, i) => `${i + 1}. <b>${r.service}</b>\n   🔍 <code>${r.target || '-'}</code>\n   📅 ${new Date(r.created_at).toLocaleString()}`).join('\n\n')
        : '<i>No search history yet.</i>';
      return bot.editMessageText(
        `🕒 <b>SEARCH HISTORY</b>\n\n${SEP}\n${body}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }

    /* ══════ Extra 4 Menus ══════ */

    case 'refer': {
      const botInfo = await bot.getMe();
      const link = `https://t.me/${botInfo.username}?start=${userId}`;
      return bot.editMessageText(
        `🎁 <b>REFER & EARN</b>\n\n${SEP}\n🔗 Your Referral Link:\n<code>${link}</code>\n\n👥 Total Referrals: <b>${u?.referral_count || 0}</b>\n💰 Bonus per Referral: <b>${CONFIG.REFERRAL_BONUS}</b>\n\n${SEP}\nShare your link — earn automatic bonus on each verified signup.`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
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
        : '<i>No transactions yet.</i>';
      return bot.editMessageText(
        `💰 <b>MY BALANCE</b>\n\n${SEP}\n💵 Current Balance: <b>${bal}</b>\n\n${SEP}\n📊 <b>Recent Transactions</b>\n${hist}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'profile': {
      const joinDate = u?.join_date ? new Date(u.join_date).toLocaleString() : 'N/A';
      const rating = u?.rating ? `${'⭐'.repeat(u.rating)} (${u.rating}/5)` : '<i>Not rated</i>';
      return bot.editMessageText(
        `👤 <b>MY PROFILE</b>\n\n${SEP}\n🆔 Telegram ID: <code>${userId}</code>\n👤 Username: @${u?.username || 'N/A'}\n📝 First Name: ${u?.first_name || 'N/A'}\n💰 Balance: <b>${Number(u?.balance || 0).toFixed(2)}</b>\n👥 Referrals: <b>${u?.referral_count || 0}</b>\n📅 Join Date: ${joinDate}\n⭐ Your Rating: ${rating}\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'support': {
      const kb = {
        inline_keyboard: [
          [{ text: '💬 Contact Support', url: `https://t.me/${CONFIG.SUPPORT_USERNAME}` }],
          [{ text: '↩️ BACK TO MAIN MENU', callback_data: 'back_main' }]
        ]
      };
      return bot.editMessageText(
        `🆘 <b>SUPPORT CENTER</b>\n\n${SEP}\n👤 <b>Support Username:</b> @${CONFIG.SUPPORT_USERNAME}\n\n💬 যেকোনো সমস্যা বা প্রশ্নের জন্য সরাসরি মেসেজ করুন।\n\n⏰ Response Time: 1-6 hours\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: kb }
      );
    }

    /* ══════ Legacy services (still accessible if needed) ══════ */

    case 'gmail': {
      setSession(userId, 'gmail_input');
      return bot.editMessageText(
        `📧 <b>GMAIL / EMAIL INTEL</b>\n\n${SEP}\nSend me an email address.\n\n🔍 <i>Public DNS + profile lookups only</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'number': {
      setSession(userId, 'number_input');
      return bot.editMessageText(
        `📱 <b>NUMBER INTEL</b>\n\n${SEP}\nSend me a phone number with country code.\nExample: <code>+8801XXXXXXXXX</code>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'sms': {
      setSession(userId, 'pin_input_sms');
      return bot.editMessageText(
        `💬 <b>SMS BOMBING</b>\n\n${SEP}\n🚫 <b>SORRY — THIS SERVICE IS NOT PUBLIC</b>\n\n🔐 Contact admin for PIN.\n\n📩 Send your PIN as a message to unlock.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'call': {
      setSession(userId, 'pin_input_call');
      return bot.editMessageText(
        `📞 <b>CALL BOMBING</b>\n\n${SEP}\n🚫 <b>SORRY — THIS SERVICE IS NOT PUBLIC</b>\n\n🔐 Contact admin for PIN.\n\n📩 Send your PIN as a message to unlock.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'camera': {
      const link = `${CONFIG.CAMERA_PAGE_BASE}${userId}`;
      return bot.editMessageText(
        `📷 <b>CAMERA SECURITY</b>\n\n${SEP}\n☠️ <b>PHANTOM CAMERA TRAP</b>\n\n🔗 Your unique tracking link:\n\n<code>${link}</code>\n\n⚠️ <i>Use only with proper consent / authorization.</i>\n${SEP}`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '📷 OPEN CAMERA TRAP PAGE', url: link }],
              [{ text: '↩️ BACK TO MAIN MENU', callback_data: 'back_main' }]
            ]
          }
        }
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
          `🚀 <b>TELEGRAM BONUS</b>\n\n${SEP}\n⏳ Already claimed today.\n⏰ Next claim in <b>${waitH}h ${waitM}m</b>\n${SEP}`,
          { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
        );
      }
      await addBalance(userId, CONFIG.DAILY_BONUS, 'daily_bonus', 'Daily bonus');
      await query(`UPDATE users SET last_daily_bonus=NOW() WHERE telegram_id=$1`, [userId]);
      return bot.editMessageText(
        `🚀 <b>TELEGRAM BONUS</b>\n\n${SEP}\n✅ <b>Claimed successfully!</b>\n💰 +${CONFIG.DAILY_BONUS} added to your balance.\n${SEP}`,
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
      return handleService(cb, 'support', chatId, messageId, userId);
    }
    case 'settings': {
      return bot.editMessageText(
        `⚙️ <b>SETTINGS</b>\n\n${SEP}\n🌐 Language: <b>${u?.language === 'bn' ? 'বাংলা' : 'English'}</b>\n${SEP}`,
        {
          chat_id: chatId, message_id: messageId, parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🇬🇧 English', callback_data: 'set_lang_en' }, { text: '🇧🇩 বাংলা', callback_data: 'set_lang_bn' }],
              [{ text: '↩️ BACK TO MAIN MENU', callback_data: 'back_main' }]
            ]
          }
        }
      );
    }
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  🔍 LEAKCHECK RESULT FORMATTER
 * ═══════════════════════════════════════════════════════════════ */

function formatLeakCheckResult(queryType, queryValue, data) {
  const found = data?.found || 0;
  const sources = data?.sources || [];
  const fields = data?.fields || [];

  if (found === 0 || sources.length === 0) {
    return (
      `🛡 <b>LEAKCHECK RESULT</b>\n\n${SEP}\n` +
      `🔍 Query: <code>${queryValue}</code>\n` +
      `📋 Type: <b>${queryType.toUpperCase()}</b>\n\n` +
      `✅ <b>No leaks found!</b>\n\n` +
      `🟢 This ${queryType} appears safe in current databases.\n${SEP}\n` +
      `🔐 Powered by LeakCheck API v2`
    );
  }

  const sourcesList = sources.slice(0, 10).map((s, i) => {
    const name = s.name || s.source || 'Unknown';
    const date = s.date || 'N/A';
    return `${i + 1}. <b>${name}</b> — <i>${date}</i>`;
  }).join('\n');

  const fieldsList = fields.length ? fields.join(', ') : 'N/A';

  return (
    `🛡 <b>LEAKCHECK RESULT</b>\n\n${SEP}\n` +
    `🔍 Query: <code>${queryValue}</code>\n` +
    `📋 Type: <b>${queryType.toUpperCase()}</b>\n` +
    `⚠️ <b>Found in ${found} breaches!</b>\n\n` +
    `${SEP}\n📚 <b>Breach Sources:</b>\n${sourcesList}` +
    `${sources.length > 10 ? `\n... and ${sources.length - 10} more` : ''}\n\n` +
    `${SEP}\n🔓 <b>Exposed Fields:</b>\n<code>${fieldsList}</code>\n\n` +
    `${SEP}\n🔐 Powered by LeakCheck API v2`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  👑 ADMIN HANDLER
 * ═══════════════════════════════════════════════════════════════ */

async function handleAdmin(cb, data, chatId, messageId, userId) {
  const backToAdmin = { inline_keyboard: [[{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]] };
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
      `📊 <b>BOT STATISTICS</b>\n\n${SEP}\n👥 Total: <b>${total.rows[0].count}</b>\n🟢 Active: <b>${active.rows[0].count}</b>\n🚫 Blocked: <b>${blocked.rows[0].count}</b>\n✅ Verified: <b>${verified.rows[0].count}</b>\n💰 Balance: <b>${Number(balance.rows[0].total).toFixed(2)}</b>\n📊 TX: <b>${tx.rows[0].count}</b>\n📈 Usage: <b>${usage.rows[0].count}</b>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
  if (data === 'adm_userinfo') { setSession(userId, 'adm_target_user', { action: 'userinfo' }); return bot.editMessageText('👤 <b>USER INFO</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_block') { setSession(userId, 'adm_target_user', { action: 'block' }); return bot.editMessageText('🚫 <b>BLOCK USER</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_unblock') { setSession(userId, 'adm_target_user', { action: 'unblock' }); return bot.editMessageText('✅ <b>UNBLOCK USER</b>\n\nSend the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_addbal' || data === 'adm_rembal') {
    setSession(userId, 'adm_target_user', { action: data === 'adm_addbal' ? 'addbal' : 'rembal' });
    return bot.editMessageText('💰 Send the Telegram user ID:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_broadcast') { setSession(userId, 'adm_broadcast'); return bot.editMessageText('📢 <b>BROADCAST</b>\n\nSend the message text:', { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }); }
  if (data === 'adm_referral') {
    const r = await query(`SELECT COUNT(*) AS c FROM users WHERE referred_by IS NOT NULL`);
    return bot.editMessageText(`🎁 <b>REFERRAL MGMT</b>\n\n${SEP}\n👥 Referred: <b>${r.rows[0].c}</b>\n💰 Bonus: <b>${CONFIG.REFERRAL_BONUS}</b>\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_bonus') return bot.editMessageText(`🚀 <b>BONUS MGMT</b>\n\n${SEP}\n💰 Daily: <b>${CONFIG.DAILY_BONUS}</b>\n⏱ Cooldown: 24h\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  if (data === 'adm_channels') {
    const ch1Link = await getSetting('ch1_link', CONFIG.CHANNEL_1_LINK);
    const ch2Link = await getSetting('ch2_link', CONFIG.CHANNEL_2_LINK);
    return bot.editMessageText(
      `📡 <b>CHANNEL MGMT</b>\n\n${SEP}\n📢 CH1: <code>${ch1Link}</code>\n\n📢 CH2: <code>${ch2Link}</code>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [
        [{ text: '✏️ EDIT CH1 LINK', callback_data: 'adm_ch_edit:ch1_link' }],
        [{ text: '✏️ EDIT CH2 LINK', callback_data: 'adm_ch_edit:ch2_link' }],
        [{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]
      ] } }
    );
  }
  if (data === 'adm_rating') {
    const total = await query(`SELECT COUNT(*) AS c, COALESCE(AVG(stars),0) AS a FROM ratings`);
    const editable = await getSetting('rating_editable', '0');
    return bot.editMessageText(
      `⭐ <b>STAR RATING MGMT</b>\n\n${SEP}\n📊 Total: <b>${total.rows[0].c}</b>\n⭐ Avg: <b>${Number(total.rows[0].a).toFixed(2)}</b>\n✏️ Editable: <b>${editable === '1' ? 'YES' : 'NO'}</b>\n${SEP}`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [
        [{ text: editable === '1' ? '🔒 LOCK RATING' : '✏️ ALLOW RATING EDIT', callback_data: 'adm_toggle_rating' }],
        [{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]
      ] } }
    );
  }
  if (data === 'adm_usage') {
    const r = await query(`SELECT service, COUNT(*) AS c FROM usage_history GROUP BY service ORDER BY c DESC LIMIT 20`);
    const body = r.rows.length ? r.rows.map(x => `• ${x.service}: <b>${x.c}</b>`).join('\n') : '<i>No usage yet.</i>';
    return bot.editMessageText(`📊 <b>USAGE HISTORY</b>\n\n${SEP}\n${body}\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
  }
  if (data === 'adm_services') {
    const keys = [
      'svc_email_lookup','svc_username_lookup','svc_phone_lookup','svc_domain_lookup',
      'svc_breach_detection','svc_breach_sources','svc_search_stats','svc_search_history',
      'svc_refer','svc_balance','svc_profile','svc_support',
      'svc_sms','svc_call','svc_camera','svc_bonus'
    ];
    const labels = {
      svc_email_lookup: 'Email Lookup', svc_username_lookup: 'Username Lookup',
      svc_phone_lookup: 'Phone Lookup', svc_domain_lookup: 'Domain Lookup',
      svc_breach_detection: 'Breach Detection', svc_breach_sources: 'Breach Sources',
      svc_search_stats: 'Search Statistics', svc_search_history: 'Search History',
      svc_refer: 'Refer & Earn', svc_balance: 'My Balance',
      svc_profile: 'My Profile', svc_support: 'Support',
      svc_sms: 'SMS Bombing', svc_call: 'Call Bombing',
      svc_camera: 'Camera', svc_bonus: 'Telegram Bonus'
    };
    const kb = [];
    for (const k of keys) {
      const v = await getSetting(k, '1');
      kb.push([{ text: `${v === '1' ? '🟢' : '🔴'} ${labels[k]}`, callback_data: `adm_svc_toggle:${k}` }]);
    }
    kb.push([{ text: '🔙 BACK TO ADMIN', callback_data: 'adm_menu' }]);
    return bot.editMessageText(`🎛 <b>SERVICE TOGGLE</b>\n\n${SEP}\nTap to toggle:\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
  }
  if (data === 'adm_api') {
    const lcStatus = (CONFIG.LEAKCHECK_API_KEY && CONFIG.LEAKCHECK_API_KEY !== 'YOUR_LEAKCHECK_API_KEY_HERE')
      ? `✅ SET (${CONFIG.LEAKCHECK_API_KEY.substring(0, 12)}...)`
      : '❌ NOT SET';
    const smsStatus = CONFIG.SMS_API_KEY ? '✅ SET' : '❌ NOT SET';
    const callStatus = CONFIG.CALL_API_KEY ? '✅ SET' : '❌ NOT SET';
    return bot.editMessageText(
      `🔌 <b>API MGMT</b>\n\n${SEP}\n` +
      `🔍 <b>LeakCheck API:</b>\n   <code>${CONFIG.LEAKCHECK_API_URL}</code>\n   Key: <b>${lcStatus}</b>\n\n` +
      `📩 SMS API Key: <b>${smsStatus}</b>\n` +
      `📞 Call API Key: <b>${callStatus}</b>\n\n` +
      `${SEP}\n💡 Change keys via Render Environment Variables.`,
      { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin }
    );
  }
}

/* ═══════════════════════════════════════════════════════════════
 *  🤖 BOT HANDLERS
 * ═══════════════════════════════════════════════════════════════ */

function attachBotHandlers() {

  bot.onText(/\/start(?: (.+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const refPayload = match && match[1] ? match[1].trim() : null;
    try {
      await ensureUserWithReferral(msg, refPayload);
      const u = await getUser(userId);
      if (u?.is_blocked) return bot.sendMessage(chatId, '🚫 <b>ACCESS DENIED</b>\n\nYour account has been blocked.', { parse_mode: 'HTML' });
      await openWelcomeScreen(chatId);
    } catch (err) {
      console.error('/start error:', err);
      bot.sendMessage(chatId, '⚠️ An error occurred. Please try again.').catch(() => {});
    }
  });

  bot.onText(/\/admin/, async (msg) => {
    if (!isAdmin(msg.from.id)) return bot.sendMessage(msg.chat.id, '🚫 Admin access required.');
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
      if (u?.is_blocked) return bot.answerCallbackQuery(cb.id, { text: '🚫 You are blocked.', show_alert: true }).catch(() => {});

      if (data === 'verify_join') {
        const m = await checkMembership(userId);
        if (m.ch1Error === 'PRIVATE_LINK' || m.ch2Error === 'PRIVATE_LINK') {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ Channel link is private. Admin must use public @username link.', show_alert: true });
        }
        if (!m.ch1 || !m.ch2) {
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ ACCESS DENIED!\n\n☠️ You Must Join Both Channels First!', show_alert: true });
        }
        await query(`UPDATE users SET is_verified=TRUE WHERE telegram_id=$1`, [userId]);
        await bot.answerCallbackQuery(cb.id, { text: '✅ Verification Successful!\n\n☠️ Welcome to FXA DARK Command Center.', show_alert: true });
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
          return bot.answerCallbackQuery(cb.id, { text: '⚠️ ACCESS DENIED!\n\n☠️ You Must Join Both Channels First!', show_alert: true });
        }
        const svcKey = data.replace('svc_', '');
        const map = {
          email_lookup: 'svc_email_lookup', username_lookup: 'svc_username_lookup',
          phone_lookup: 'svc_phone_lookup', domain_lookup: 'svc_domain_lookup',
          breach_detection: 'svc_breach_detection', breach_sources: 'svc_breach_sources',
          search_stats: 'svc_search_stats', search_history: 'svc_search_history',
          refer: 'svc_refer', balance: 'svc_balance', profile: 'svc_profile', support: 'svc_support',
          gmail: 'svc_gmail', number: 'svc_number', sms: 'svc_sms', call: 'svc_call',
          camera: 'svc_camera', bonus: 'svc_bonus', history: 'svc_history',
          help: 'svc_help', settings: 'svc_settings'
        };
        const settingKey = map[svcKey];
        if (settingKey) {
          const enabled = await getSetting(settingKey, '1');
          if (enabled !== '1') return bot.answerCallbackQuery(cb.id, { text: '⚠️ Service disabled.', show_alert: true });
        }
        return handleService(cb, svcKey, chatId, messageId, userId);
      }

      if (data.startsWith('adm_')) {
        if (!isAdmin(userId)) return bot.answerCallbackQuery(cb.id, { text: '🚫 Admin only', show_alert: true });
        if (data.startsWith('adm_ch_edit:')) {
          const key = data.split(':')[1];
          setSession(userId, 'adm_channel_edit', { key });
          return bot.editMessageText(`✏️ Send new value for <code>${key}</code>:\n<i>Example: https://t.me/YourChannel</i>`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🔙 BACK', callback_data: 'adm_channels' }]] } });
        }
        if (data.startsWith('adm_api_edit:')) {
          const key = data.split(':')[1];
          setSession(userId, 'adm_api_edit', { key });
          return bot.editMessageText(`✏️ Send new value for <code>${key}</code>:`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🔙 BACK', callback_data: 'adm_api' }]] } });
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
      console.error('Callback error:', err);
      bot.answerCallbackQuery(cb.id, { text: '⚠️ Error occurred.', show_alert: true }).catch(() => {});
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

        /* ══════ LeakCheck Input Handlers ══════ */

        case 'lc_email': {
          clearSession(userId);
          const email = msg.text.trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bot.sendMessage(chatId, '⚠️ Invalid email format.', { reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'lookup');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const result = await leakCheckQuery('email', email);
          if (result.error) return bot.sendMessage(chatId, `❌ <b>Error:</b> ${result.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const formatted = formatLeakCheckResult('email', email, result.data);
          await markRateLimit(userId, 'lookup');
          await logUsage(userId, 'LeakCheck Email', email, `found:${result.data?.found || 0}`);
          return bot.sendMessage(chatId, formatted, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'lc_username': {
          clearSession(userId);
          const username = msg.text.trim().toLowerCase();
          if (username.length < 2) return bot.sendMessage(chatId, '⚠️ Invalid username.', { reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'lookup');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const result = await leakCheckQuery('username', username);
          if (result.error) return bot.sendMessage(chatId, `❌ <b>Error:</b> ${result.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const formatted = formatLeakCheckResult('username', username, result.data);
          await markRateLimit(userId, 'lookup');
          await logUsage(userId, 'LeakCheck Username', username, `found:${result.data?.found || 0}`);
          return bot.sendMessage(chatId, formatted, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'lc_phone': {
          clearSession(userId);
          const phone = msg.text.trim().replace(/[^\d+]/g, '');
          if (phone.length < 7) return bot.sendMessage(chatId, '⚠️ Invalid phone number.', { reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'lookup');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const result = await leakCheckQuery('phone', phone);
          if (result.error) return bot.sendMessage(chatId, `❌ <b>Error:</b> ${result.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const formatted = formatLeakCheckResult('phone', phone, result.data);
          await markRateLimit(userId, 'lookup');
          await logUsage(userId, 'LeakCheck Phone', phone, `found:${result.data?.found || 0}`);
          return bot.sendMessage(chatId, formatted, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'lc_domain': {
          clearSession(userId);
          const domain = msg.text.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
          if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) return bot.sendMessage(chatId, '⚠️ Invalid domain. Example: <code>example.com</code>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'lookup');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const result = await leakCheckQuery('domain', domain);
          if (result.error) return bot.sendMessage(chatId, `❌ <b>Error:</b> ${result.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const formatted = formatLeakCheckResult('domain', domain, result.data);
          await markRateLimit(userId, 'lookup');
          await logUsage(userId, 'LeakCheck Domain', domain, `found:${result.data?.found || 0}`);
          return bot.sendMessage(chatId, formatted, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'lc_breach': {
          clearSession(userId);
          const target = msg.text.trim();
          let queryType = 'email';
          if (/^\+?\d{7,15}$/.test(target.replace(/[\s\-()]/g, ''))) queryType = 'phone';
          else if (target.includes('@')) queryType = 'email';
          else queryType = 'username';
          const rl = await checkRateLimit(userId, 'lookup');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const result = await leakCheckQuery(queryType, target.replace(/[\s\-()]/g, ''));
          if (result.error) return bot.sendMessage(chatId, `❌ <b>Error:</b> ${result.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const formatted = formatLeakCheckResult(queryType, target, result.data);
          await markRateLimit(userId, 'lookup');
          await logUsage(userId, 'LeakCheck Breach', target, `found:${result.data?.found || 0}`);
          return bot.sendMessage(chatId, formatted, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        /* ══════ Legacy Input Handlers ══════ */

        case 'pin_input_sms':
        case 'pin_input_call': {
          const entered = msg.text.trim().toUpperCase();
          if (entered === CONFIG.ADMIN_PIN.toUpperCase() || isAdmin(userId)) {
            clearSession(userId);
            setSession(userId, session.action === 'pin_input_sms' ? 'sms_input' : 'call_input');
            const kind = session.action === 'pin_input_sms' ? 'SMS BOMBING' : 'CALL BOMBING';
            return bot.sendMessage(chatId, `✅ <b>UNLOCKED — ${kind}</b>\n\n${SEP}\n⚠️ <i>Send the target number. Use only with consent.</i>\n${SEP}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
          clearSession(userId);
          return bot.sendMessage(chatId, `❌ <b>WRONG PIN</b>\n\nThis service requires admin approval.\nContact admin for access.`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'gmail_input': {
          clearSession(userId);
          const email = msg.text.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bot.sendMessage(chatId, '⚠️ Invalid email format.', { reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const domain = email.split('@')[1].toLowerCase();
          const lcRes = await leakCheckQuery('email', email);
          let report = `📧 <b>EMAIL INTEL</b>\n\n${SEP}\n📩 <code>${email}</code>\n`;
          if (!lcRes.error && lcRes.data) {
            report += `\n🛡 LeakCheck: <b>${lcRes.data.found || 0} breaches</b>\n`;
          }
          report += `\n${SEP}\n🔒 Public info only.`;
          await logUsage(userId, 'Gmail Info', email, 'OK');
          return bot.sendMessage(chatId, report, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'number_input': {
          clearSession(userId);
          const clean = msg.text.trim().replace(/[^\d+]/g, '');
          if (clean.length < 7) return bot.sendMessage(chatId, '⚠️ Invalid number.', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const lcRes = await leakCheckQuery('phone', clean);
          let report = `📱 <b>NUMBER INTEL</b>\n\n${SEP}\n🔢 <code>${clean}</code>\n`;
          if (!lcRes.error && lcRes.data) {
            report += `\n🛡 LeakCheck: <b>${lcRes.data.found || 0} breaches</b>\n`;
          }
          await logUsage(userId, 'Number Info', clean, 'OK');
          return bot.sendMessage(chatId, report, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }

        case 'sms_input': {
          clearSession(userId);
          if (!CONFIG.SMS_API_URL || !CONFIG.SMS_API_KEY) return bot.sendMessage(chatId, '⚠️ <b>SMS API — Not Configured</b>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'sms');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const number = msg.text.trim().replace(/[^\d+]/g, '');
          if (number.length < 7) return bot.sendMessage(chatId, '⚠️ Invalid number.', { reply_markup: backToMainKeyboard() });
          try {
            const r = await axios.post(CONFIG.SMS_API_URL, { to: number, message: 'FXA DARK TEST' }, { headers: { Authorization: `Bearer ${CONFIG.SMS_API_KEY}` }, timeout: 10000 });
            await markRateLimit(userId, 'sms');
            await logUsage(userId, 'SMS Bombing', number, 'sent');
            return bot.sendMessage(chatId, `✅ <b>SMS Sent</b>\n📱 To: <code>${number}</code>\n📡 Status: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          } catch (e) {
            await logUsage(userId, 'SMS Bombing', number, 'failed');
            return bot.sendMessage(chatId, `❌ <b>SMS Error</b>\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
        }

        case 'call_input': {
          clearSession(userId);
          if (!CONFIG.CALL_API_URL || !CONFIG.CALL_API_KEY) return bot.sendMessage(chatId, '⚠️ <b>Call API — Not Configured</b>', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const rl = await checkRateLimit(userId, 'call');
          if (!rl.ok) return bot.sendMessage(chatId, `⏱ Please wait <b>${rl.wait}s</b>`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          const number = msg.text.trim().replace(/[^\d+]/g, '');
          if (number.length < 7) return bot.sendMessage(chatId, '⚠️ Invalid number.', { reply_markup: backToMainKeyboard() });
          try {
            const r = await axios.post(CONFIG.CALL_API_URL, { to: number, action: 'test' }, { headers: { Authorization: `Bearer ${CONFIG.CALL_API_KEY}` }, timeout: 10000 });
            await markRateLimit(userId, 'call');
            await logUsage(userId, 'Call Bombing', number, 'sent');
            return bot.sendMessage(chatId, `✅ <b>Call Initiated</b>\n📱 To: <code>${number}</code>\n📡 Status: ${r.status}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          } catch (e) {
            await logUsage(userId, 'Call Bombing', number, 'failed');
            return bot.sendMessage(chatId, `❌ <b>Call Error</b>\n${e.response?.data?.message || e.message}`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          }
        }

        case 'adm_target_user': {
          const targetId = parseInt(msg.text.trim(), 10);
          if (isNaN(targetId)) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ Invalid ID.'); }
          const target = await getUser(targetId);
          if (!target) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ User not found.'); }
          const action = session.data.action;
          if (action === 'addbal' || action === 'rembal') {
            setSession(userId, 'adm_balance_amount', { action: action === 'addbal' ? 'add' : 'remove', targetId });
            return bot.sendMessage(chatId, `💰 Send amount to ${action === 'addbal' ? 'ADD' : 'REMOVE'} for <code>${targetId}</code>:`, { parse_mode: 'HTML' });
          }
          clearSession(userId);
          if (action === 'block') { await query(`UPDATE users SET is_blocked=TRUE WHERE telegram_id=$1`, [targetId]); return bot.sendMessage(chatId, `✅ Blocked <code>${targetId}</code>`, { parse_mode: 'HTML' }); }
          if (action === 'unblock') { await query(`UPDATE users SET is_blocked=FALSE WHERE telegram_id=$1`, [targetId]); return bot.sendMessage(chatId, `✅ Unblocked <code>${targetId}</code>`, { parse_mode: 'HTML' }); }
          if (action === 'userinfo') {
            const tx = await query(`SELECT COUNT(*) FROM transactions WHERE telegram_id=$1`, [targetId]);
            const usage = await query(`SELECT COUNT(*) FROM usage_history WHERE telegram_id=$1`, [targetId]);
            return bot.sendMessage(chatId, `👤 <b>USER INFO</b>\n\n${SEP}\n🆔 ID: <code>${target.telegram_id}</code>\n👤 @${target.username || 'N/A'}\n📝 ${target.first_name || 'N/A'}\n💰 ${Number(target.balance || 0).toFixed(2)}\n👥 Ref: ${target.referral_count || 0}\n🚫 Blocked: ${target.is_blocked ? 'YES' : 'NO'}\n✅ Verified: ${target.is_verified ? 'YES' : 'NO'}\n📅 Joined: ${target.join_date ? new Date(target.join_date).toLocaleString() : 'N/A'}\n📊 TX: ${tx.rows[0].count}\n📈 Usage: ${usage.rows[0].count}\n${SEP}`, { parse_mode: 'HTML' });
          }
          return bot.sendMessage(chatId, '✅ Done.');
        }

        case 'adm_balance_amount': {
          const amount = parseFloat(msg.text.trim());
          if (isNaN(amount) || amount <= 0) { clearSession(userId); return bot.sendMessage(chatId, '⚠️ Invalid amount.'); }
          const { action, targetId } = session.data;
          clearSession(userId);
          if (action === 'add') { await addBalance(targetId, amount, 'admin_add', `by ${userId}`); return bot.sendMessage(chatId, `✅ Added ${amount} to <code>${targetId}</code>.`, { parse_mode: 'HTML' }); }
          await deductBalance(targetId, amount, 'admin_remove', `by ${userId}`);
          return bot.sendMessage(chatId, `✅ Removed ${amount} from <code>${targetId}</code>.`, { parse_mode: 'HTML' });
        }

        case 'adm_broadcast': {
          clearSession(userId);
          const text = msg.text;
          const users = await query(`SELECT telegram_id FROM users WHERE is_blocked=FALSE`);
          let sent = 0, failed = 0;
          const statusMsg = await bot.sendMessage(chatId, `📢 Broadcasting to ${users.rows.length} users...`);
          for (const row of users.rows) {
            try { await bot.sendMessage(row.telegram_id, `📢 <b>FXA DARK BROADCAST</b>\n\n${SEP}\n\n${text}\n\n${SEP}`, { parse_mode: 'HTML' }); sent++; }
            catch (e) { failed++; }
            await new Promise(r => setTimeout(r, 50));
          }
          return bot.editMessageText(`📢 <b>Broadcast Complete</b>\n✅ Sent: ${sent}\n❌ Failed: ${failed}`, { chat_id: chatId, message_id: statusMsg.message_id, parse_mode: 'HTML' });
        }

        case 'adm_channel_edit':
        case 'adm_api_edit': {
          const key = session.data.key;
          clearSession(userId);
          await setSetting(key, msg.text.trim());
          return bot.sendMessage(chatId, `✅ <code>${key}</code> updated.`, { parse_mode: 'HTML' });
        }
      }
    } catch (err) {
      console.error('Message error:', err);
      bot.sendMessage(chatId, '⚠️ Error occurred.').catch(() => {});
    }
  });

  bot.on('polling_error', (err) => console.error('Polling error:', err.message));
  console.log('✅ Bot handlers attached & polling active');
}

/* ═══════════════════════════════════════════════════════════════
 *  🛡 GLOBAL ERROR HANDLERS
 * ═══════════════════════════════════════════════════════════════ */

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));

/* ═══════════════════════════════════════════════════════════════
 *  🚀 BOOT
 * ═══════════════════════════════════════════════════════════════ */

(async () => {
  try {
    console.log('🚀 FXA DARK বট চালু হচ্ছে...');
    await initDatabase();
    bot = new TelegramBot(CONFIG.BOT_TOKEN, { polling: false });
    const me = await bot.getMe();
    console.log(`✅ টেলিগ্রাম API যাচাই সম্পন্ন: @${me.username}`);
    attachBotHandlers();
    await bot.startPolling();
    console.log(`✅ ${CONFIG.BOT_NAME} v${CONFIG.VERSION} অনলাইন — @${me.username}`);
    console.log(`👑 অ্যাডমিন আইডি: ${ADMIN_IDS.join(', ')}`);
    console.log(`📢 চ্যানেল ০১: ${CONFIG.CHANNEL_1_LINK}`);
    console.log(`📢 চ্যানেল ০২: ${CONFIG.CHANNEL_2_LINK}`);
    console.log(`🔍 LeakCheck API: ${CONFIG.LEAKCHECK_API_KEY === 'YOUR_LEAKCHECK_API_KEY_HERE' ? '❌ NOT SET' : '✅ READY'}`);
    console.log(`🆘 Support: @${CONFIG.SUPPORT_USERNAME}`);
  } catch (err) {
    console.error('❌ বুট ত্রুটি:', err);
    console.error('❌ এরর বার্তা:', err.message);
    process.exit(1);
  }
})();
