<div align="center">

<pre>
███████╗██╗  ██╗ █████╗     ██████╗  █████╗ ██████╗ ██╗  ██╗
██╔════╝╚██╗██╔╝██╔══██╗    ██╔══██╗██╔══██╗██╔══██╗██║ ██╔╝
█████╗   ╚███╔╝ ███████║    ██║  ██║███████║██████╔╝█████╔╝
██╔══╝   ██╔██╗ ██╔══██║    ██║  ██║██╔══██║██╔══██╗██╔═██╗
███████╗██╔╝ ██╗██║  ██║    ██████╔╝██║  ██║██║  ██║██║  ██╗
╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝    ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝
</pre>

# 🦅 FXA-DARK v6.0

### ☠️ Ultimate Telegram Bot — Dark Command Center

![VERSION](https://img.shields.io/badge/VERSION-6.0-brightgreen?style=flat-square)
![PLATFORM](https://img.shields.io/badge/PLATFORM-TELEGRAM%20BOT-00bfff?style=flat-square)
![LANGUAGE](https://img.shields.io/badge/LANGUAGE-NODE.JS-3c873a?style=flat-square)
![DATABASE](https://img.shields.io/badge/DATABASE-POSTGRESQL%20%2F%20NEON-336791?style=flat-square)
![HOSTING](https://img.shields.io/badge/HOSTING-RENDER-46E3B7?style=flat-square)
![AUTHOR](https://img.shields.io/badge/AUTHOR-ASHIKUR%20FXA-ff8c00?style=flat-square)

**⚡ ENTER THE DARK COMMAND CENTER ⚡**

</div>

---

> ☠️ Welcome to FXA-DARK — একটি আধুনিক Telegram Bot Management System।  
> Powerful interface, modular features, PostgreSQL database এবং secure admin controls — সবকিছু এক জায়গায়।

# 📋 সুচিপত্র

| Part | বিষয় |
|---|---|
| 🚀 Part 1 | Telegram Bot তৈরি (BotFather) |
| 🗄️ Part 2 | Neon PostgreSQL ডেটাবেস সেটআপ |
| 📦 Part 3 | GitHub Repository সেটআপ |
| ⚙️ Part 4 | Render Deployment |
| 🔐 Part 5 | Environment Variables |
| 🎯 Part 6 | বটের সব ফিচার ও মেনু |
| 🛠️ Part 7 | Admin Panel ব্যবহার |
| ⚡ শেষে | সব কমান্ড এক জায়গায় |

---

# 🚀 PART 1 — TELEGRAM BOT তৈরি

## 🤖 Step 01: BotFather

প্রথমে Telegram থেকে BotFather ওপেন করুন।

🔗 https://t.me/BotFather

নিচের ধাপগুলো অনুসরণ করুন:

1. `/start` কমান্ড পাঠান।
2. `/newbot` লিখুন।
3. আপনার Bot Name দিন।
4. একটি Username দিন।
5. BotFather থেকে পাওয়া BOT TOKEN নিরাপদে সংরক্ষণ করুন।

> ⚠️ Security Warning: Bot Token কখনো GitHub Repository, Screenshot অথবা Public Group-এ শেয়ার করবেন না।

## 🔐 Force Join Channel Setup

বট ব্যবহার করার আগে ইউজারকে দুটি চ্যানেলে Join করতে হবে।

| Channel | Link |
|---|---|
| 🟢 Official Channel | https://t.me/mafia_cyber_world |
| 🔵 Backup Channel | https://t.me/FXA_DARKBackup |

**Important Setup:**

- বটকে দুটি চ্যানেলেই Administrator করতে হবে।
- বটের Channel Membership যাচাই করার প্রয়োজনীয় Permission থাকতে হবে।
- ইউজার দুটি চ্যানেলে Join করার পর Verify বাটনে ক্লিক করবে।
- Verification সফল হলে Main Menu প্রদর্শিত হবে।

---

# 🗄️ PART 2 — NEON POSTGRESQL DATABASE

## 🌐 Step 01: Neon Account

Neon PostgreSQL ব্যবহার করতে নিচের ওয়েবসাইটে যান:

🔗 https://neon.tech

1. Sign Up করুন।
2. Create Project নির্বাচন করুন।
3. Project Name দিন: `fxa-dark`
4. Region নির্বাচন করুন: `Singapore`
5. Create Project চাপুন।

## 🔑 Step 02: Database Connection

Neon Dashboard থেকে Connection Details ওপেন করুন।

Connection String কপি করে নিরাপদে রাখুন।

Example:

    postgresql://username:password@host/database?sslmode=require

> 💡 Connection String থেকে কোনো অংশ পরিবর্তন করবেন না। Render-এর DATABASE_URL Environment Variable-এ সম্পূর্ণ String বসাতে হবে।

**মনে রাখবেন:**

- `DATABASE_URL=` অংশটি Value-এর মধ্যে লিখবেন না।
- Connection String-এর বাইরে অতিরিক্ত Quote দেবেন না।
- Database Password কাউকে দেবেন না।

---

# 📦 PART 3 — GITHUB REPOSITORY SETUP

## 🗂️ Step 01: Create Repository

🔗 https://github.com/new

Repository Configuration:

| Setting | Value |
|---|---|
| Repository Name | `FXA-NEX` |
| Visibility | Private |
| Branch | `main` |
| Description | FXA DARK Telegram Bot |

## 📁 Step 02: Upload Project Files

আপনার Project-এর প্রয়োজনীয় ফাইলগুলো Repository-তে Upload করুন।

প্রাথমিক ফাইল:

    FXA-NEX/
    │
    ├── index.js
    ├── package.json
    ├── README.md
    │
    ├── config/
    ├── database/
    ├── handlers/
    ├── modules/
    ├── admin/
    └── utils/

> ⚠️ `.env` ফাইল GitHub-এ Upload করবেন না। কোনো API Key, Bot Token অথবা Database Password Source Code-এ Hardcode করবেন না।

---

# ⚙️ PART 4 — RENDER DEPLOYMENT

## 🚀 Step 01: Render Account

🔗 https://render.com

1. Render Account-এ Login করুন।
2. Dashboard থেকে **New +** নির্বাচন করুন।
3. **Web Service** নির্বাচন করুন।
4. GitHub Account Connect করুন।
5. `FXA-NEX` Repository নির্বাচন করুন।

## ⚙️ Step 02: Service Configuration

| Configuration | Value |
|---|---|
| Name | `fxa-nex` |
| Region | Singapore |
| Runtime | Node |
| Branch | main |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

সবকিছু ঠিক থাকলে **Create Web Service** চাপুন।

## 🟢 Step 03: Deployment

Render আপনার GitHub Repository থেকে Project Build করবে।

Deployment সফল হলে Service Status:

    BUILD SUCCESS
    DATABASE CONNECTED
    BOT INITIALIZED
    SYSTEM ONLINE

> ✅ Render-এর Free Instance-এ Inactivity-এর কারণে Service Sleep করতে পারে। তাই সবসময় Instant Response পাওয়া নিশ্চিত নয়।

---

# 🔐 PART 5 — ENVIRONMENT VARIABLES

Render Dashboard থেকে:

**Environment → Add Environment Variable**

নিচের ৫টি Variable যুক্ত করুন।

| Key | Value |
|---|---|
| BOT_TOKEN | BotFather থেকে পাওয়া Token |
| ADMIN_ID | আপনার Telegram Numeric ID |
| DATABASE_URL | Neon Connection String |
| CAMERA_PAGE_BASE | `https://fxa-nex.onrender.com/call/` |
| ADMIN_PIN | নিজের তৈরি শক্তিশালী Secret PIN |

## 🔎 Telegram ADMIN ID

নিজের Numeric Telegram ID পেতে:

🔗 https://t.me/userinfobot

Bot-এ `/start` পাঠালে আপনার Telegram ID দেখতে পাবেন।

## 🔒 Admin PIN Security

নিজের জন্য শক্তিশালী ও Unique PIN তৈরি করুন।

Example Placeholder:

    FXA-DARK-777

> ⚠️ এটি শুধু উদাহরণ। Production ব্যবহারের আগে অবশ্যই পরিবর্তন করবেন। PIN কখনো Public করবেন না।

সব Variable যুক্ত করার পর Save করুন এবং Render Service Redeploy করুন।

---

# 🎯 PART 6 — BOT FEATURES & MAIN MENU

## 🦅 Welcome Screen

বটের `/start` কমান্ডে একটি Professional Welcome Screen প্রদর্শিত হবে।

    ⭐⭐⭐ FXA DARK ⭐⭐⭐

    💀 WELCOME TO THE DARK COMMAND CENTER 💀

    ⚡ SYSTEM INITIALIZED
    🔐 ACCESS VERIFICATION REQUIRED

    👑 POWERED BY FXA DARK

### 🔗 Welcome Buttons

| Button | Action |
|---|---|
| 🟢 Official Channel | Official Channel ওপেন করবে |
| 🔵 Backup Channel | Backup Channel ওপেন করবে |
| ✅ Verify | Channel Membership যাচাই করবে |

### 🔐 Verification Process

    USER SENDS /start
            |
            ▼
      WELCOME SCREEN
            |
            ▼
       JOIN CHANNELS
            |
            ▼
       CLICK VERIFY
            |
            ▼
     MEMBERSHIP CHECK
            |
       ┌────┴────┐
       ▼         ▼
    FAILED     SUCCESS
       |         |
       ▼         ▼
    JOIN MSG  WELCOME MSG
                 |
                 ▼
              MAIN MENU

## 🎛️ MAIN MENU — 3 COLUMN LAYOUT

Verification সফল হওয়ার পর Main Menu প্রদর্শিত হবে।

| 📧 Gmail | 📱 Number | 💬 SMS |
|---|---|---|
| 📞 Call | 📷 Camera | 💰 Balance |
| 🎁 Refer | 🎯 Bonus | 👤 Profile |
| 📜 History | 🆘 Support | ⚙️ Settings |

| Navigation |
|---|
| 🔙 Back |

## 📌 FEATURE DETAILS

#### 📧 01. Gmail Info

ইউজার নিজের Email Address-এর Basic Information ও Format Validation দেখতে পারবে।

- Email Format Check
- Domain Information
- Basic Validation

#### 📱 02. Number Info

ফোন নম্বরের সাধারণ ও Publicly Available Information যাচাই।

- Country Code
- Number Format
- Operator Information (যেখানে উপলব্ধ)

> ⚠️ কোনো ব্যক্তির Private Information সংগ্রহ বা প্রকাশ করা হবে না।

#### 💬 03. SMS

শুধুমাত্র User Consent-ভিত্তিক SMS Testing।

- নিজের নম্বরে Test Message
- Delivery Status
- Usage History

#### 📞 04. Call

শুধুমাত্র অনুমতিপ্রাপ্ত Testing ও Demo Call Workflow।

- User Consent Verification
- Test Request
- Activity Status

> ⚠️ Unsolicited Call বা কাউকে বিরক্ত করার কাজে ব্যবহার করা যাবে না।

#### 📷 05. Camera

শুধুমাত্র User-initiated Camera Demo ও Consent-based Camera Testing।

- Camera Permission
- User Confirmation
- Authorized Demo Page

> ⚠️ গোপনে Camera Access, ছবি সংগ্রহ বা অনুমতি ছাড়া Capture করা যাবে না।

#### 💰 06. Balance

ইউজারের Account Balance দেখাবে।

- Current Balance
- Available Credits
- Transaction Summary

#### 🎁 07. Refer

Referral System-এর মাধ্যমে নতুন User Invite করা যাবে।

- Personal Referral Link
- Total Referrals
- Referral Rewards

#### 🎯 08. Bonus

Eligible User-দের Bonus System।

- Daily Bonus
- Bonus History
- Reward Status

#### 👤 09. Profile

ইউজারের Account Information।

- Telegram ID
- Username
- Registration Date
- Account Status

#### 📜 10. History

ইউজারের Activity History।

- Previous Requests
- Transaction History
- Usage Records

#### 🆘 11. Support

Support Team-এর সঙ্গে যোগাযোগের ব্যবস্থা।

- Help Center
- Support Contact
- Report an Issue

#### ⚙️ 12. Settings

ইউজারের Account Preferences।

- Language Settings
- Notification Preferences
- Privacy Information

---

## ⚡ PROCESSING ANIMATION

প্রতিটি Supported Processing Operation-এ নিচের মতো Progress Animation ব্যবহার করা যাবে।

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

> 💡 Progress Animation বাস্তব Processing Status-এর সঙ্গে মিল রেখে দেখাতে হবে। কোনো Operation সম্পন্ন না হলে Success দেখানো যাবে না।

---

# 🛠️ PART 7 — ADMIN PANEL

## 👑 Admin Access

Telegram-এ নিচের কমান্ড পাঠান:

    /admin

Admin Panel শুধু অনুমোদিত ADMIN_ID-এর জন্য কাজ করবে।

## 🎛️ ADMIN DASHBOARD

| No. | Admin Button | Description |
|---|---|---|
| 01 | 👥 Users | Registered Users |
| 02 | 📊 Statistics | Bot Statistics |
| 03 | 💰 Balance Control | User Balance Management |
| 04 | 🎁 Bonus Control | Bonus Management |
| 05 | 🔗 Referral Control | Referral Management |
| 06 | 🚫 Block User | Block Account |
| 07 | ✅ Unblock User | Restore Account |
| 08 | 📢 Broadcast | Send Announcement |
| 09 | 💳 Transactions | Transaction Records |
| 10 | 📜 Usage Logs | Activity Logs |
| 11 | ⚙️ Bot Settings | Bot Configuration |
| 12 | 🔐 Security | Security Controls |
| 13 | ⭐ Ratings | User Feedback |
| 14 | 🖥️ System Status | System Monitoring |

## 🔍 ADMIN PANEL DETAILS

#### 👥 01. Users

- Total Registered Users
- Active Users
- Blocked Users
- User Search

#### 📊 02. Statistics

- Daily Users
- Weekly Users
- Monthly Users
- Total Requests

#### 💰 03. Balance Control

- User Balance View
- Add Balance
- Deduct Balance
- Balance History

#### 🎁 04. Bonus Control

- Bonus Configuration
- Daily Bonus Settings
- Reward Management

#### 🔗 05. Referral Control

- Total Referrals
- Referral Rewards
- Referral Activity

#### 🚫 06. Block User

নির্দিষ্ট User ID দিয়ে Account Block করা যাবে।

#### ✅ 07. Unblock User

Blocked Account পুনরায় Active করা যাবে।

#### 📢 08. Broadcast

সব Registered User-কে Announcement পাঠানো যাবে।

#### 💳 09. Transactions

- Transaction ID
- User ID
- Amount
- Transaction Status

#### 📜 10. Usage Logs

- User Activity
- Feature Usage
- Request Status
- Error Logs

#### ⚙️ 11. Bot Settings

- Welcome Message
- Maintenance Mode
- Menu Configuration

#### 🔐 12. Security

- Admin Verification
- Access Control
- Rate Limiting
- Security Logs

#### ⭐ 13. Ratings

User Feedback ও Rating Management।

#### 🖥️ 14. System Status

- Bot Status
- Database Status
- Server Status
- Uptime Information

> ⚠️ Admin Panel-এর প্রতিটি Sensitive Action-এ Admin Authorization এবং Confirmation প্রয়োজন।

---

# ⚡ ALL COMMANDS IN ONE PLACE

## 🤖 Telegram Commands

| Command | Function |
|---|---|
| `/start` | Start Bot |
| `/admin` | Open Admin Panel |
| `/help` | Help Information |

## 🖥️ Render Commands

    npm install
    npm start

## 🗄️ Database Tables

| Table | Purpose |
|---|---|
| users | User Information |
| transactions | Transaction Records |
| usage_history | Feature Usage |
| settings | Bot Settings |
| ratings | User Feedback |

## 📁 Environment Configuration

    BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN
    ADMIN_ID=YOUR_TELEGRAM_NUMERIC_ID
    DATABASE_URL=YOUR_NEON_DATABASE_URL
    CAMERA_PAGE_BASE=https://fxa-nex.onrender.com/call/
    ADMIN_PIN=YOUR_STRONG_SECRET_PIN

> ⚠️ এটি Environment Variable-এর উদাহরণ। প্রকৃত Secret GitHub-এ Commit করবেন না।

## 🔗 DATABASE URL — CORRECT FORMAT

✅ Correct:

    postgresql://username:password@host/database?sslmode=require

❌ Incorrect:

    DATABASE_URL="DATABASE_URL=postgresql://..."

---

# 🛠️ TROUBLESHOOTING

| Problem | Possible Solution |
|---|---|
| Connection Timeout | Database URL এবং Network Check করুন |
| Connection is Insecure | SSL Configuration Check করুন |
| No Open Ports Detected | Web Service Port Configuration Check করুন |
| 409 Conflict | অন্য Polling Instance বন্ধ করুন |
| 401 Unauthorized | BOT_TOKEN Check করুন |
| Force Join Not Working | Bot Admin Permission Check করুন |
| Video Not Loading | Video URL এবং Hosting Check করুন |

## 🔐 SECURITY CHECKLIST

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
- [ ] SMS, Call এবং Camera Features অনুমতি-নির্ভর।
- [ ] Database Credentials Secure রাখা হয়েছে।

---

# 🦅 FXA DARK — PROJECT INFORMATION

| Information | Details |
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

# ☠️ FXA DARK — DARK COMMAND CENTER ☠️

### ⚡ POWERED BY FXA DARK 👻

**Made with ❤️ by ASHIKUR FXA**

[![Official Channel](https://img.shields.io/badge/🟢_Official_Channel-MAFIA_CYBER_WORLD-00c853?style=for-the-badge)](https://t.me/mafia_cyber_world)

[![Backup Channel](https://img.shields.io/badge/🔵_Backup_Channel-FXA_DARK_Backup-00bfff?style=for-the-badge)](https://t.me/FXA_DARKBackup)

**「 THINK DARK • BUILD SMART • STAY SECURE 」**

☠️ END OF FILE ☠️

</div>
