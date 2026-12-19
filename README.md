<div align="center">

<pre>
███████╗██╗  ██╗ █████╗      ██████╗  █████╗ ██████╗ ██╗  ██╗
██╔════╝╚██╗██╔╝██╔══██╗    ██╔══██╗██╔══██╗██╔══██╗██║ ██╔╝
█████╗   ╚███╔╝ ███████║    ██║  ██║███████║██████╔╝█████╔╝
██╔══╝   ██╔██╗ ██╔══██║    ██║  ██║██╔══██║██╔══██╗██╔═██╗
███████╗██╔╝ ██╗██║  ██║    ██████╔╝██║  ██║██║  ██║██║  ██╗
╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝    ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝
</pre>

# ☠️ FXA-DARK v6.0
### 🦅 THE ULTIMATE DARK COMMAND CENTER
**「 THINK DARK • BUILD SMART • STAY SECURE 」**

![VERSION](https://img.shields.io/badge/VERSION-6.0-brightgreen?style=for-the-badge)
![NODE](https://img.shields.io/badge/NODE.JS-POWERED-3c873a?style=for-the-badge)
![TELEGRAM](https://img.shields.io/badge/TELEGRAM-BOT-00bfff?style=for-the-badge)
![DATABASE](https://img.shields.io/badge/POSTGRESQL-NEON-336791?style=for-the-badge)
![HOSTING](https://img.shields.io/badge/HOSTING-RENDER-46E3B7?style=for-the-badge)
![AUTHOR](https://img.shields.io/badge/CREATED_BY-ASHIKUR_FXA-ff8c00?style=for-the-badge)

**⚡ WELCOME TO THE FXA DIGITAL UNIVERSE ⚡**

</div>

---

> 🦅 **FXA-DARK** — শুধু একটি Telegram Bot নয়, এটি একটি Modern Digital Command Center।
>
> 🔥 Stylish Interface • Modular System • Smart Tools • Secure Access  
> ⚡ Built for a powerful and organized Telegram experience.

---

# 📋 SYSTEM NAVIGATION

| SECTION | DESCRIPTION |
|:---:|---|
| 🚀 01 | Telegram Bot Setup |
| 🗄️ 02 | Neon PostgreSQL Database |
| 📦 03 | GitHub Repository |
| ⚙️ 04 | Render Deployment |
| 🔐 05 | Environment Variables |
| 🎛️ 06 | Welcome Screen & Main Menu |
| 🧩 07 | Feature Information |
| 👑 08 | Admin Command Center |
| 🌐 09 | FXA Network & Partner Bots |
| 🛠️ 10 | Troubleshooting & Security |
| ⚡ 11 | All Commands |

---

# 🚀 01 — TELEGRAM BOT SETUP

### 🤖 CREATE YOUR BOT

প্রথমে Telegram-এ BotFather ওপেন করুন।

🔗 https://t.me/BotFather

**Setup Instructions:**

1. BotFather-এ `/start` পাঠান।
2. `/newbot` কমান্ড দিন।
3. আপনার Bot Name লিখুন।
4. একটি Unique Username তৈরি করুন।
5. BotFather থেকে পাওয়া Token নিরাপদে রাখুন।

<blockquote>
⚠️ <b>SECURITY ALERT</b><br>
Bot Token আপনার বটের Master Key। এটি কাউকে দেবেন না এবং GitHub-এ প্রকাশ করবেন না।
</blockquote>

### 🔐 FORCE JOIN SYSTEM

বট ব্যবহার করার আগে ইউজারকে দুটি নির্ধারিত Telegram Channel-এ Join করতে হবে।

| CHANNEL | ACCESS |
|---|---|
| 🟢 OFFICIAL CHANNEL | [JOIN OFFICIAL](https://t.me/mafia_cyber_world) |
| 🔵 BACKUP CHANNEL | [JOIN BACKUP](https://t.me/FXA_DARKBackup) |

**Verification Process:**

- বটকে দুটি চ্যানেলেই Administrator করতে হবে।
- Membership যাচাই করার Permission থাকতে হবে।
- ইউজার দুটি চ্যানেলে Join করার পর Verify করবে।
- Verification সফল হলে Main Menu ওপেন হবে।

---

# 🗄️ 02 — NEON POSTGRESQL DATABASE

### 🌐 DATABASE INITIALIZATION

Neon PostgreSQL ব্যবহার করতে নিচের ওয়েবসাইটে যান:

**🔗 https://neon.tech**

**Configuration:**

| SETTING | VALUE |
|---|---|
| Project Name | `fxa-dark` |
| Database | PostgreSQL |
| Region | Singapore |
| Provider | Neon |

### 🔑 CONNECTION STRING

Neon Dashboard থেকে Connection Details ওপেন করে Connection String কপি করুন।

Example:

    postgresql://username:password@host/database?sslmode=require

**Important:**

- সম্পূর্ণ Connection String কপি করবেন।
- `DATABASE_URL=` অংশটি Value-এর মধ্যে লিখবেন না।
- অতিরিক্ত Quote যোগ করবেন না।
- Database Password Private রাখবেন।

---

# 📦 03 — GITHUB REPOSITORY

### 🗂️ CREATE REPOSITORY

🔗 https://github.com/new

| CONFIGURATION | VALUE |
|---|---|
| Repository Name | `FXA-NEX` |
| Visibility | Private |
| Branch | `main` |
| Project | FXA-DARK |

### 📁 PROJECT STRUCTURE

প্রজেক্টের প্রয়োজনীয় ফাইলগুলো নিচের মতো সাজানো থাকবে।

    FXA-NEX/
    │
    ├── index.js
    ├── package.json
    ├── README.md
    │
    ├── config/
    │   └── config.js
    │
    ├── database/
    │   └── database.js
    │
    ├── handlers/
    │   ├── start.js
    │   ├── verify.js
    │   └── menu.js
    │
    ├── modules/
    │   ├── gmail.js
    │   ├── number.js
    │   ├── sms.js
    │   ├── call.js
    │   ├── camera.js
    │   └── profile.js
    │
    ├── admin/
    │   └── admin.js
    │
    └── utils/
        └── helpers.js

> ⚠️ `.env` ফাইল, Bot Token, API Key অথবা Database Password GitHub-এ Upload করবেন না।

---

# ⚙️ 04 — RENDER DEPLOYMENT

### 🚀 CONNECT GITHUB TO RENDER

🔗 https://render.com

**Deployment Steps:**

1. Render-এ Login করুন।
2. Dashboard থেকে `New +` নির্বাচন করুন।
3. `Web Service` নির্বাচন করুন।
4. GitHub Account Connect করুন।
5. `FXA-NEX` Repository নির্বাচন করুন।

### 🖥️ SERVICE CONFIGURATION

| CONFIGURATION | VALUE |
|---|---|
| Service Name | `fxa-nex` |
| Region | Singapore |
| Runtime | Node |
| Branch | main |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance | Free |

সবকিছু ঠিক থাকলে `Create Web Service` চাপুন।

### 🟢 DEPLOYMENT STATUS

    [01] GITHUB CONNECTION .... OK
    [02] NODE ENVIRONMENT ..... READY
    [03] DEPENDENCIES ......... INSTALLED
    [04] DATABASE ............. CONNECTED
    [05] TELEGRAM BOT ......... INITIALIZED
    [06] SYSTEM ............... ONLINE

> 💡 Render Free Instance-এ Inactivity-এর কারণে Service Sleep করতে পারে। তাই সবসময় Instant Response নিশ্চিত নয়।

---

# 🔐 05 — ENVIRONMENT VARIABLES

Render Dashboard থেকে:

**Environment → Add Environment Variable**

নিচের Variable-গুলো যুক্ত করুন।

| KEY | VALUE |
|---|---|
| `BOT_TOKEN` | BotFather Token |
| `ADMIN_ID` | Telegram Numeric ID |
| `DATABASE_URL` | Neon Connection String |
| `CAMERA_PAGE_BASE` | `https://fxa-nex.onrender.com/call/` |
| `ADMIN_PIN` | আপনার তৈরি Strong Secret PIN |

### 🆔 FIND TELEGRAM ID

🔗 https://t.me/userinfobot

Bot-এ `/start` পাঠালে আপনার Numeric Telegram ID দেখতে পাবেন।

### 🔒 ADMIN PIN

Example Placeholder:

    FXA-DARK-777

> ⚠️ এটি শুধু উদাহরণ। Production ব্যবহারের আগে অবশ্যই নিজের শক্তিশালী ও Unique PIN ব্যবহার করবেন।

সব Variable Save করে Render Service Redeploy করুন।

---

# 🎛️ 06 — WELCOME SCREEN & MAIN MENU

### 🦅 FXA-DARK WELCOME INTERFACE

বটের `/start` কমান্ডে একটি Premium Welcome Screen প্রদর্শিত হবে।

    ╔══════════════════════════════╗
          🦅 FXA-DARK SYSTEM
       ☠️ DARK COMMAND CENTER ☠️
    ╚══════════════════════════════╝

       ⚡ SYSTEM INITIALIZED
       🔐 ACCESS VERIFICATION REQUIRED

       👑 POWERED BY ASHIKUR FXA

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

       WELCOME TO THE DIGITAL WORLD

       JOIN • VERIFY • EXPLORE

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

### 🔗 WELCOME BUTTONS

| BUTTON | ACTION |
|---|---|
| 🟢 Official Channel | Official Channel ওপেন |
| 🔵 Backup Channel | Backup Channel ওপেন |
| ✅ Verify Access | Membership যাচাই |

### 🔐 VERIFICATION FLOW

    ┌───────────────────────┐
    │      /START           │
    └──────────┬────────────┘
               ▼
    ┌───────────────────────┐
    │    WELCOME SCREEN     │
    └──────────┬────────────┘
               ▼
    ┌───────────────────────┐
    │     JOIN CHANNELS     │
    └──────────┬────────────┘
               ▼
    ┌───────────────────────┐
    │    VERIFY MEMBERSHIP  │
    └──────────┬────────────┘
               ▼
        ┌──────┴──────┐
        ▼             ▼
    NOT JOINED      VERIFIED
        │             │
        ▼             ▼
    JOIN NOTICE    WELCOME MSG
                      │
                      ▼
                 MAIN MENU

### 🎮 MAIN MENU — 3 COLUMN DESIGN

| 📧 Gmail | 📱 Number | 💬 SMS |
|---|---|---|
| 📞 Call | 📷 Camera | 💰 Balance |
| 🎁 Refer | 🎯 Bonus | 👤 Profile |
| 📜 History | 🆘 Support | ⚙️ Settings |

| NAVIGATION |
|---|
| 🔙 Back |

> 💡 Main Menu-তে Inline Keyboard ব্যবহার করে 3-Column Layout তৈরি করতে হবে। Mobile Screen-এ সুন্দরভাবে Display নিশ্চিত করতে হবে।

---

# 🧩 07 — FEATURE INFORMATION

### 📧 01. GMAIL INFORMATION

ইউজারের নিজের Email Address-এর Basic Information ও Format Validation।

- Email Format Check
- Domain Information
- Basic Validation

### 📱 02. NUMBER INFORMATION

ফোন নম্বরের সাধারণ ও Publicly Available Information।

- Country Code
- Number Format
- Operator Information (যেখানে উপলব্ধ)

### 💬 03. SMS TESTING

শুধুমাত্র সম্মতিপ্রাপ্ত নম্বরে SMS Testing।

- নিজের নম্বরে Test Message
- Delivery Status
- Usage History

### 📞 04. CALL TESTING

শুধুমাত্র অনুমতিপ্রাপ্ত Testing ও Demo Call Workflow।

- Consent Verification
- Test Request
- Activity Status

### 📷 05. CAMERA & MEDIA

User-initiated Camera Demo ও Consent-based Media Testing।

- Camera Permission
- User Confirmation
- Authorized Demo Page

### 💰 06. BALANCE

- Current Balance
- Available Credits
- Transaction Summary

### 🎁 07. REFERRAL

- Personal Referral Link
- Total Referrals
- Referral Rewards

### 🎯 08. BONUS

- Daily Bonus
- Bonus History
- Reward Status

### 👤 09. PROFILE

- Telegram ID
- Username
- Registration Date
- Account Status

### 📜 10. HISTORY

- Previous Requests
- Transaction History
- Usage Records

### 🆘 11. SUPPORT

- Help Center
- Support Contact
- Report an Issue

### ⚙️ 12. SETTINGS

- Language Settings
- Notification Preferences
- Privacy Information

<blockquote>
⚠️ <b>RESPONSIBLE USE</b><br>
SMS, Call ও Camera Feature কেবল User Consent এবং বৈধ অনুমোদনের ভিত্তিতে কাজ করবে। গোপন নজরদারি, অননুমোদিত Access অথবা অন্যের ব্যক্তিগত তথ্য সংগ্রহের ব্যবস্থা রাখা যাবে না।
</blockquote>

---

# ⚡ PROCESSING ANIMATION

প্রতিটি Supported Operation-এর সময় নিচের মতো Animated Progress Interface ব্যবহার করা যাবে।

**FRAME 01 — 10%**

    [██░░░░░░░░░░░░░░░░] 10%
    ⚡ সিস্টেম প্রস্তুত হচ্ছে...

**FRAME 02 — 30%**

    [██████░░░░░░░░░░░░] 30%
    🔍 তথ্য যাচাই চলছে...

**FRAME 03 — 50%**

    [██████████░░░░░░░░] 50%
    🔐 নিরাপত্তা পরীক্ষা চলছে...

**FRAME 04 — 70%**

    [██████████████░░░░] 70%
    ⚙️ প্রসেস সম্পন্ন হচ্ছে...

**FRAME 05 — 90%**

    [██████████████████░░] 90%
    🚀 প্রায় শেষ...

**FRAME 06 — 100%**

    [████████████████████] 100%
    ✅ PROCESS COMPLETED
    ☠️ FXA DARK SYSTEM READY

> 💡 Progress Animation বাস্তব Processing Status অনুযায়ী চলবে। Operation সম্পন্ন না হলে Success Message দেখানো যাবে না।

---

# 👑 08 — ADMIN COMMAND CENTER

### 🔐 ADMIN ACCESS

Telegram-এ কমান্ড পাঠান:

    /admin

শুধুমাত্র অনুমোদিত `ADMIN_ID` Admin Panel ব্যবহার করতে পারবে।

### 🖥️ ADMIN DASHBOARD

| NO. | CONTROL PANEL | FUNCTION |
|---|---|---|
| 01 | 👥 Users | User Management |
| 02 | 📊 Statistics | System Statistics |
| 03 | 💰 Balance Control | Balance Management |
| 04 | 🎁 Bonus Control | Bonus Management |
| 05 | 🔗 Referral Control | Referral Management |
| 06 | 🚫 Block User | Account Blocking |
| 07 | ✅ Unblock User | Account Restoration |
| 08 | 📢 Broadcast | Announcements |
| 09 | 💳 Transactions | Transaction Records |
| 10 | 📜 Usage Logs | Activity Logs |
| 11 | ⚙️ Bot Settings | Configuration |
| 12 | 🔐 Security | Security Controls |
| 13 | ⭐ Ratings | User Feedback |
| 14 | 🖥️ System Status | System Monitoring |

### 🧩 ADMIN FUNCTIONS

**👥 USER MANAGEMENT**

- Total Registered Users
- Active Users
- Blocked Users
- User Search

**📊 STATISTICS**

- Daily Users
- Weekly Users
- Monthly Users
- Total Requests

**💰 BALANCE CONTROL**

- User Balance View
- Add Balance
- Deduct Balance
- Balance History

**🎁 BONUS CONTROL**

- Bonus Configuration
- Daily Bonus Settings
- Reward Management

**🔗 REFERRAL CONTROL**

- Total Referrals
- Referral Rewards
- Referral Activity

**🚫 BLOCK / UNBLOCK**

- Block User by ID
- Unblock User by ID
- Account Status

**📢 BROADCAST**

- Send Announcement
- Preview Message
- Confirm Broadcast

**💳 TRANSACTIONS**

- Transaction ID
- User ID
- Amount
- Transaction Status

**📜 USAGE LOGS**

- User Activity
- Feature Usage
- Request Status
- Error Logs

**⚙️ BOT SETTINGS**

- Welcome Message
- Maintenance Mode
- Menu Configuration

**🔐 SECURITY**

- Admin Authorization
- Access Control
- Rate Limiting
- Security Logs

**⭐ RATINGS**

- User Feedback
- Rating Overview
- Feedback Management

**🖥️ SYSTEM STATUS**

- Bot Status
- Database Status
- Server Status
- Uptime Information

> ⚠️ প্রতিটি Sensitive Admin Action-এ Authorization ও Confirmation বাধ্যতামূলক।

---

# 🌐 09 — FXA NETWORK & PARTNER BOTS

<div align="center">

## 🦅 WELCOME TO THE FXA NETWORK

**ONE COMMUNITY • MULTIPLE DIGITAL PROJECTS**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

### 🌍 CONNECT WITH OUR COMMUNITY

</div>

### 🔵 OFFICIAL SOCIAL LINKS

| PLATFORM | ACCESS |
|---|---|
| 📘 Facebook Page | [VISIT FXA FACEBOOK](https://www.facebook.com/share/1GUBNyLPsm/) |
| 📢 Telegram Channel | [JOIN OFFICIAL CHANNEL](https://t.me/mafia_cyber_world) |

---

### ☠️ FXA PARTNER BOT DIRECTORY

নিচের Menu-তে ক্লিক করলে FXA Network-এর Partner Bot-গুলোর Link দেখা যাবে।

<details>
<summary><strong>💳 01 — FXA PAY SYSTEM</strong></summary>

<div align="center">

### 💠 FXA PAY SYSTEM
**PAYMENT RECEIPT GENERATOR**

Payment Receipt Design & Demo Tools.

[🚀 OPEN FXA PAY SYSTEM](https://t.me/FXA_Payments_Bot)

</div>

</details>

<details>
<summary><strong>👻 02 — PHANTOM FXA</strong></summary>

<div align="center">

### 👻 PHANTOM FXA
**CYBER INTELLIGENCE PROJECT**

Digital Tools & Authorized Security Utilities.

[🚀 OPEN PHANTOM FXA](https://t.me/Phantomfxabot)

</div>

</details>

<details>
<summary><strong>🌐 03 — FXA COMMUNITY</strong></summary>

<div align="center">

### 🦅 FXA COMMUNITY
**OFFICIAL COMMUNITY ACCESS**

[📢 OPEN OFFICIAL CHANNEL](https://t.me/mafia_cyber_world)

[📘 OPEN FACEBOOK PAGE](https://www.facebook.com/share/1GUBNyLPsm/)

</div>

</details>

> 🔐 Partner Bot ব্যবহার করার আগে সংশ্লিষ্ট Service-এর Rules, Privacy Policy এবং অনুমোদিত ব্যবহারের সীমা মেনে চলুন।

---

# 🛠️ 10 — TROUBLESHOOTING

| ERROR | POSSIBLE SOLUTION |
|---|---|
| Connection Timeout | Database URL ও Network Check করুন |
| Connection Insecure | SSL Configuration Check করুন |
| No Open Ports Detected | Render Web Service Port Check করুন |
| 409 Conflict | অন্য Polling Instance বন্ধ করুন |
| 401 Unauthorized | BOT_TOKEN Check করুন |
| Force Join Not Working | Bot Admin Permission Check করুন |
| Video Not Loading | Video URL ও Hosting Check করুন |

### 🔒 SECURITY CHECKLIST

- [ ] Bot Token GitHub-এ নেই।
- [ ] DATABASE_URL শুধু Render Environment-এ আছে।
- [ ] ADMIN_ID Environment Variable থেকে নেওয়া হচ্ছে।
- [ ] ADMIN_PIN শক্তিশালী ও Private।
- [ ] Force Join Verification Enabled।
- [ ] Rate Limiting Enabled।
- [ ] Blocked Users Feature Access করতে পারবে না।
- [ ] User Input Validation Enabled।
- [ ] Sensitive Admin Actions Protected।
- [ ] User Consent ছাড়া Private Data সংগ্রহ করা হবে না।
- [ ] SMS, Call ও Camera Features অনুমতি-নির্ভর।
- [ ] Database Credentials Secure রাখা হয়েছে।

---

# ⚡ 11 — ALL COMMANDS

### 🤖 TELEGRAM COMMANDS

| COMMAND | DESCRIPTION |
|---|---|
| `/start` | Start Bot |
| `/admin` | Open Admin Panel |
| `/help` | Help Information |

### 🖥️ RENDER COMMANDS

    npm install
    npm start

### 🗄️ DATABASE TABLES

| TABLE | PURPOSE |
|---|---|
| users | User Information |
| transactions | Transaction Records |
| usage_history | Feature Usage |
| settings | Bot Settings |
| ratings | User Feedback |

### 🔐 ENVIRONMENT TEMPLATE

    BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN
    ADMIN_ID=YOUR_TELEGRAM_NUMERIC_ID
    DATABASE_URL=YOUR_NEON_DATABASE_URL
    CAMERA_PAGE_BASE=https://fxa-nex.onrender.com/call/
    ADMIN_PIN=YOUR_STRONG_SECRET_PIN

**Correct Database URL:**

    postgresql://username:password@host/database?sslmode=require

**Incorrect Database URL:**

    DATABASE_URL="DATABASE_URL=postgresql://..."

---

# 🦅 PROJECT INFORMATION

| INFORMATION | DETAILS |
|---|---|
| Project Name | FXA-DARK |
| Version | 6.0.0 |
| Project Type | Telegram Bot |
| Language | Node.js |
| Database | PostgreSQL / Neon |
| Hosting | Render |
| Repository | FXA-NEX |
| Author | ASHIKUR FXA |

---

<div align="center">

<pre>
╔══════════════════════════════════════╗
║                                      ║
║       ☠️  FXA DARK  ☠️              ║
║                                      ║
║       DARK COMMAND CENTER            ║
║                                      ║
║       POWERED BY ASHIKUR FXA         ║
║                                      ║
╚══════════════════════════════════════╝
</pre>

### ⚡ THINK DARK • BUILD SMART ⚡
### 👻 EXPLORE THE DIGITAL WORLD 👻

**MADE WITH ❤️ BY ASHIKUR FXA**

[![FACEBOOK](https://img.shields.io/badge/FACEBOOK-FXA-1877F2?style=for-the-badge&logo=facebook)](https://www.facebook.com/share/1GUBNyLPsm/)

[![TELEGRAM](https://img.shields.io/badge/TELEGRAM-OFFICIAL_CHANNEL-26A5E4?style=for-the-badge&logo=telegram)](https://t.me/mafia_cyber_world)

[![FXA PAY](https://img.shields.io/badge/FXA-PAY_SYSTEM-00C853?style=for-the-badge&logo=telegram)](https://t.me/FXA_Payments_Bot)

[![PHANTOM](https://img.shields.io/badge/PHANTOM-FXA-7B2CFF?style=for-the-badge&logo=telegram)](https://t.me/Phantomfxabot)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**「 THE DARK SIDE OF DIGITAL INNOVATION 」**

☠️ **END OF README — FXA-DARK v6.0** ☠️

</div>
