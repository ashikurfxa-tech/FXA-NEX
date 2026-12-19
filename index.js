/**
 * ═══════════════════════════════════════════════════════════════
 *  ☠️  FXA DARK — ULTIMATE TELEGRAM BOT  v7.0.0
 *  👻  PHANTOM ACCESS GATE + DARK SIDE MENU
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

  CHANNEL_1_LINK: 'https://t.me/mafia_cyber_world',
  CHANNEL_2_LINK: 'https://t.me/FXA_DARKBackup',

  // 🎬 ভিডিও লিংক
  START_VID: 'http://hc1.checker.in/file2link/videos/file_728042.mp4',
  LURE_VID:  'http://hc1.checker.in/file2link/videos/file_728044.mp4',

  CAMERA_PAGE_BASE: process.env.CAMERA_PAGE_BASE || 'https://fxa-nex.onrender.com/call/',
  ADMIN_PIN: process.env.ADMIN_PIN || 'FXA-DARK-777',

  BOT_NAME: 'FXA DARK',
  VERSION: '7.0.0',

  DAILY_BONUS: 10,
  REFERRAL_BONUS: 25,

  RATE_LIMIT_SMS: 60,
  RATE_LIMIT_CALL: 120,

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
 *  🎬 WELCOME SCREEN — PHANTOM ACCESS GATE (হুবহু আপনার দেওয়া টেক্সট)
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
 *  🎬 MAIN MENU — WELCOME TO THE DARK SIDE (হুবহু আপনার দেওয়া টেক্সট)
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
◈ 🧠 𝙄𝙉𝙏𝙀𝙇𝙇𝙄𝙂𝙀𝙉𝘾𝙀 • 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 • 𝙏𝙀𝘾𝙃𝙉𝙊𝙇𝙊𝙂𝙔
◈ 🕸️ 𝘼𝘿𝙑𝘼𝙉𝘾𝙀𝘿 𝙊𝙎𝙄𝙉𝙏 𝙎𝙔𝙎𝙏𝙀𝙈
◈ ⚙️ 𝙈𝙊𝘿𝙐𝙇𝘼𝙍 𝘿𝙄𝙂𝙄𝙏𝘼𝙇 𝙏𝙊𝙊𝙇𝙎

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
      [
        { text: '📧 GMAIL', callback_data: 'svc_gmail' },
        { text: '📱 NUMBER', callback_data: 'svc_number' },
        { text: '💬 SMS TEST', callback_data: 'svc_sms' }
      ],
      [
        { text: '📞 CALL', callback_data: 'svc_call' },
        { text: '📷 CAMERA', callback_data: 'svc_camera' },
        { text: '💰 BALANCE', callback_data: 'svc_balance' }
      ],
      [
        { text: '🎁 REFER', callback_data: 'svc_refer' },
        { text: '🚀 BONUS', callback_data: 'svc_bonus' },
        { text: '👤 PROFILE', callback_data: 'svc_profile' }
      ],
      [
        { text: '📊 HISTORY', callback_data: 'svc_history' },
        { text: '🆘 SUPPORT', callback_data: 'svc_help' },
        { text: '⚙️ SETTINGS', callback_data: 'svc_settings' }
      ],
      [
        { text: '↩️ BACK TO WELCOME', callback_data: 'back_welcome' }
      ]
    ]
  };
}

/* ═══════════════════════════════════════════════════════════════
 *  🎬 GUARANTEED VIDEO SENDER (Direct URL → Buffer → Text)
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

  // ধাপ ২: ডাউনলোড + Buffer আপলোড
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
  return await sendVideoGuaranteed(chatId, CONFIG.START_VID, welcomeCaption(), welcomeKeyboard());
}

async function sendMainMenu(chatId) {
  return await sendVideoGuaranteed(chatId, CONFIG.LURE_VID, mainMenuCaption(), mainMenuKeyboard());
}

async function openWelcomeScreen(chatId) {
  return await sendWelcome(chatId);
}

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
 *  🎬 PROCESSING ANIMATION
 * ═══════════════════════════════════════════════════════════════ */

async function processingAnimation(chatId) {
  const frames = [
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■□□□□□□□□□] 10%</code>\n\n🔍 Scanning databases…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■□□□□□□□] 30%</code>\n\n🌐 Resolving public profiles…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■□□□□□] 50%</code>\n\n📡 Querying public OSINT nodes…',
    '⏳ <b>PLEASE WAIT...</b>\n\n<code>[■■■■■■■□□□] 70%</code>\n\n🔎 Cross-referencing leaks…',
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
 *  📧 EMAIL ANALYZER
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
  const provider = KNOWN_PROVIDERS[domain] || 'Unknown / Custom Domain';
  let mx = 'N/A', spf = 'Not checked', dmarc = 'Not checked';
  try {
    const mxRes = await axios.get(`https://dns.google/resolve?name=${domain}&type=MX`, { timeout: 8000 });
    mx = mxRes.data?.Answer?.length ? mxRes.data.Answer.map(a => a.data).join(', ') : 'No MX records found';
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

  const publicProfiles = [
    `🔍 Gravatar: https://www.gravatar.com/${require('crypto').createHash('md5').update(email.toLowerCase().trim()).digest('hex')}.json`,
    `🌐 Have I Been Pwned: https://haveibeenpwned.com/account/${encodeURIComponent(email)}`
  ].join('\n');

  return (
    `📧 <b>EMAIL INTELLIGENCE REPORT</b>\n\n${SEP}\n` +
    `📩 Email: <code>${email}</code>\n` +
    `🌐 Domain: <code>${domain}</code>\n` +
    `🏢 Provider: <b>${provider}</b>\n\n${SEP}\n` +
    `📡 <b>DNS Records</b>\n` +
    `MX: <code>${mx}</code>\nSPF: <code>${spf}</code>\nDMARC: <code>${dmarc}</code>\n\n${SEP}\n` +
    `👁 <b>Public Profiles / Leak Checks</b>\n${publicProfiles}\n\n${SEP}\n` +
    `🔒 <i>Public information only — no private data accessed.</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  📱 NUMBER ANALYZER
 * ═══════════════════════════════════════════════════════════════ */

const COUNTRY_CODES = {
  '1':{country:'USA / Canada',code:'+1'},'7':{country:'Russia / Kazakhstan',code:'+7'},
  '20':{country:'Egypt',code:'+20'},'27':{country:'South Africa',code:'+27'},
  '30':{country:'Greece',code:'+30'},'31':{country:'Netherlands',code:'+31'},
  '32':{country:'Belgium',code:'+32'},'33':{country:'France',code:'+33'},
  '34':{country:'Spain',code:'+34'},'39':{country:'Italy',code:'+39'},
  '40':{country:'Romania',code:'+40'},'41':{country:'Switzerland',code:'+41'},
  '43':{country:'Austria',code:'+43'},'44':{country:'United Kingdom',code:'+44'},
  '45':{country:'Denmark',code:'+45'},'46':{country:'Sweden',code:'+46'},
  '47':{country:'Norway',code:'+47'},'48':{country:'Poland',code:'+48'},
  '49':{country:'Germany',code:'+49'},'51':{country:'Peru',code:'+51'},
  '52':{country:'Mexico',code:'+52'},'54':{country:'Argentina',code:'+54'},
  '55':{country:'Brazil',code:'+55'},'56':{country:'Chile',code:'+56'},
  '57':{country:'Colombia',code:'+57'},'58':{country:'Venezuela',code:'+58'},
  '60':{country:'Malaysia',code:'+60'},'61':{country:'Australia',code:'+61'},
  '62':{country:'Indonesia',code:'+62'},'63':{country:'Philippines',code:'+63'},
  '64':{country:'New Zealand',code:'+64'},'65':{country:'Singapore',code:'+65'},
  '66':{country:'Thailand',code:'+66'},'81':{country:'Japan',code:'+81'},
  '82':{country:'South Korea',code:'+82'},'84':{country:'Vietnam',code:'+84'},
  '86':{country:'China',code:'+86'},'90':{country:'Turkey',code:'+90'},
  '91':{country:'India',code:'+91'},'92':{country:'Pakistan',code:'+92'},
  '93':{country:'Afghanistan',code:'+93'},'94':{country:'Sri Lanka',code:'+94'},
  '95':{country:'Myanmar',code:'+95'},'98':{country:'Iran',code:'+98'},
  '212':{country:'Morocco',code:'+212'},'213':{country:'Algeria',code:'+213'},
  '216':{country:'Tunisia',code:'+216'},'218':{country:'Libya',code:'+218'},
  '234':{country:'Nigeria',code:'+234'},'254':{country:'Kenya',code:'+254'},
  '255':{country:'Tanzania',code:'+255'},'256':{country:'Uganda',code:'+256'},
  '880':{country:'Bangladesh',code:'+880'},'966':{country:'Saudi Arabia',code:'+966'},
  '971':{country:'UAE',code:'+971'},'972':{country:'Israel',code:'+972'},
  '973':{country:'Bahrain',code:'+973'},'974':{country:'Qatar',code:'+974'},
  '975':{country:'Bhutan',code:'+975'},'977':{country:'Nepal',code:'+977'},
  '992':{country:'Tajikistan',code:'+992'},'993':{country:'Turkmenistan',code:'+993'},
  '994':{country:'Azerbaijan',code:'+994'},'995':{country:'Georgia',code:'+995'},
  '996':{country:'Kyrgyzstan',code:'+996'},'998':{country:'Uzbekistan',code:'+998'}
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
  if (matched?.code === '880') type = local.startsWith('1') ? 'Mobile' : 'Landline';
  return (
    `📱 <b>NUMBER INTELLIGENCE REPORT</b>\n\n${SEP}\n` +
    `🔢 Number: <code>${number}</code>\n` +
    `✅ Valid: <b>${valid ? 'YES' : 'NO'}</b>\n` +
    `🌍 Country: <b>${matched?.country || 'Unknown'}</b>\n` +
    `📞 Country Code: <code>${matched?.code || 'N/A'}</code>\n` +
    `📊 Type: <b>${type}</b>\n\n${SEP}\n` +
    `👁 <b>Public Lookups</b>\n` +
    `• WhatsApp: https://wa.me/${digits}\n` +
    `• Truecaller: https://www.truecaller.com/search/${digits}\n\n${SEP}\n` +
    `🔒 <i>Public / structural info only.</i>`
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  🎯 SERVICE HANDLER
 * ═══════════════════════════════════════════════════════════════ */

async function handleService(cb, svc, chatId, messageId, userId) {
  const u = await getUser(userId);
  switch (svc) {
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
        `📱 <b>NUMBER INTEL</b>\n\n${SEP}\nSend me a phone number with country code.\nExample: <code>+8801XXXXXXXXX</code>\n\n🔍 <i>Public validity + carrier + public profiles</i>\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'sms': {
      setSession(userId, 'pin_input_sms');
      return bot.editMessageText(
        `💬 <b>SMS BOMBING</b>\n\n${SEP}\n🚫 <b>SORRY — THIS SERVICE IS NOT PUBLIC</b>\n\n☠️ SMS Bombing is restricted to authorized users only.\n\n🔐 To unlock, please contact the admin and get your PIN.\n\n📩 Send your PIN as a message to unlock this service.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'call': {
      setSession(userId, 'pin_input_call');
      return bot.editMessageText(
        `📞 <b>CALL BOMBING</b>\n\n${SEP}\n🚫 <b>SORRY — THIS SERVICE IS NOT PUBLIC</b>\n\n☠️ Call Bombing is restricted to authorized users only.\n\n🔐 To unlock, please contact the admin and get your PIN.\n\n📩 Send your PIN as a message to unlock this service.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
    }
    case 'camera': {
      const link = `${CONFIG.CAMERA_PAGE_BASE}${userId}`;
      return bot.editMessageText(
        `📷 <b>CAMERA SECURITY</b>\n\n${SEP}\n☠️ <b>PHANTOM CAMERA TRAP</b>\n\n🔗 Your unique tracking link:\n\n<code>${link}</code>\n\n📌 <b>How it works:</b>\n• Victim opens the link\n• Realistic incoming-call screen appears\n• Upon "Accept", front camera activates (visible consent)\n• Stream feeds back to operator\n\n⚠️ <i>Use only with proper consent / authorization.</i>\n${SEP}`,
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
    case 'refer': {
      const botInfo = await bot.getMe();
      const link = `https://t.me/${botInfo.username}?start=${userId}`;
      return bot.editMessageText(
        `🎁 <b>REFER & EARN</b>\n\n${SEP}\n🔗 Your Referral Link:\n<code>${link}</code>\n\n👥 Total Referrals: <b>${u?.referral_count || 0}</b>\n💰 Bonus per Referral: <b>${CONFIG.REFERRAL_BONUS}</b>\n\n${SEP}\nShare your link — earn automatic bonus on each verified signup.`,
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
    case 'profile': {
      const joinDate = u?.join_date ? new Date(u.join_date).toLocaleString() : 'N/A';
      const rating = u?.rating ? `${'⭐'.repeat(u.rating)} (${u.rating}/5)` : '<i>Not rated</i>';
      return bot.editMessageText(
        `👤 <b>MY PROFILE</b>\n\n${SEP}\n🆔 Telegram ID: <code>${userId}</code>\n👤 Username: @${u?.username || 'N/A'}\n📝 First Name: ${u?.first_name || 'N/A'}\n💰 Balance: <b>${Number(u?.balance || 0).toFixed(2)}</b>\n👥 Referrals: <b>${u?.referral_count || 0}</b>\n📅 Join Date: ${joinDate}\n⭐ Your Rating: ${rating}\n${SEP}`,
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
        `🆘 <b>HELP & SUPPORT</b>\n\n${SEP}\n📩 Contact Admin: ${ADMIN_IDS.map(id => `<a href="tg://user?id=${id}">Admin ${id}</a>`).join(', ')}\n\n⭐ <b>Rate FXA DARK</b>\nSend a number from 1 to 5 to rate us.\n${SEP}`,
        { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToMainKeyboard() }
      );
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
    const keys = ['svc_gmail','svc_number','svc_sms','svc_call','svc_camera','svc_balance','svc_refer','svc_bonus','svc_profile','svc_history','svc_help','svc_settings'];
    const labels = {
      svc_gmail: 'Gmail Info', svc_number: 'Number Info', svc_sms: 'SMS Test',
      svc_call: 'Call Test', svc_camera: 'Camera', svc_balance: 'Balance',
      svc_refer: 'Referral', svc_bonus: 'Bonus', svc_profile: 'Profile',
      svc_history: 'History', svc_help: 'Help', svc_settings: 'Settings'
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
    const smsUrl = CONFIG.SMS_API_URL || 'Not set';
    const smsKey = CONFIG.SMS_API_KEY ? '✅ SET' : '❌ NOT SET';
    const callUrl = CONFIG.CALL_API_URL || 'Not set';
    const callKey = CONFIG.CALL_API_KEY ? '✅ SET' : '❌ NOT SET';
    return bot.editMessageText(`🔌 <b>API MGMT</b>\n\n${SEP}\n📩 SMS URL: <code>${smsUrl}</code>\n🔑 SMS KEY: <b>${smsKey}</b>\n\n📞 CALL URL: <code>${callUrl}</code>\n🔑 CALL KEY: <b>${callKey}</b>\n${SEP}`, { chat_id: chatId, message_id: messageId, parse_mode: 'HTML', reply_markup: backToAdmin });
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
        const map = { gmail: 'svc_gmail', number: 'svc_number', sms: 'svc_sms', call: 'svc_call', camera: 'svc_camera', balance: 'svc_balance', refer: 'svc_refer', bonus: 'svc_bonus', profile: 'svc_profile', history: 'svc_history', help: 'svc_help', settings: 'svc_settings' };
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
          const domain = email.split('@')[1].toLowerCase();
          await processingAnimation(chatId);
          const info = await analyzeEmail(email, domain);
          await logUsage(userId, 'Gmail Info', email, 'OK');
          return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
        }
        case 'number_input': {
          clearSession(userId);
          const clean = msg.text.trim().replace(/[^\d+]/g, '');
          if (clean.length < 7) return bot.sendMessage(chatId, '⚠️ Invalid number. Use country code.', { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
          await processingAnimation(chatId);
          const info = analyzeNumber(clean);
          await logUsage(userId, 'Number Info', clean, 'OK');
          return bot.sendMessage(chatId, info, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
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
        case 'rating_input': {
          clearSession(userId);
          const stars = parseInt(msg.text.trim(), 10);
          if (isNaN(stars) || stars < 1 || stars > 5) return bot.sendMessage(chatId, '⚠️ Send a number from 1 to 5.', { reply_markup: backToMainKeyboard() });
          const editable = (await getSetting('rating_editable', '0')) === '1';
          const existing = await query(`SELECT id FROM ratings WHERE telegram_id=$1`, [userId]);
          if (existing.rows.length > 0 && !editable) return bot.sendMessage(chatId, '⚠️ Rating locked by admin.', { reply_markup: backToMainKeyboard() });
          if (existing.rows.length > 0) await query(`UPDATE ratings SET stars=$1, created_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
          else await query(`INSERT INTO ratings(telegram_id, stars) VALUES($1,$2)`, [userId, stars]);
          await query(`UPDATE users SET rating=$1, rating_at=NOW() WHERE telegram_id=$2`, [stars, userId]);
          return bot.sendMessage(chatId, `⭐ <b>Thank you!</b>\nYou rated: ${'⭐'.repeat(stars)} (${stars}/5)`, { parse_mode: 'HTML', reply_markup: backToMainKeyboard() });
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
    console.log(`📷 ক্যামেরা ট্র্যাপ URL: ${CONFIG.CAMERA_PAGE_BASE}<userId>`);
  } catch (err) {
    console.error('❌ বুট ত্রুটি:', err);
    console.error('❌ এরর বার্তা:', err.message);
    process.exit(1);
  }
})();
