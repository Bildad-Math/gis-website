# Global Impactive Solutions (GIS) — Website

**Igniting Progress. Expanding Influence.**

Complete production-grade website for GIS Ltd, a Nairobi-based strategic consulting, event management, and leadership development firm.

---

## 🎯 Project Overview

GIS Website is a full-stack Node.js + React application featuring:
- **Frontend:** React 18 with TypeScript, Vite, Tailwind CSS, lazy-loaded routes for performance
- **Backend:** Express + tRPC for type-safe APIs, Drizzle ORM for data layer
- **Database:** MySQL 8.4 with automated migrations and backups
- **Admin Panel:** Role-based access (master admin + read-only sub-admins), professional PDF receipt generation
- **Email:** Resend API for transactional emails (confirmations, alerts, receipts)
- **Security:** CAPTCHA support (Cloudflare Turnstile), rate limiting, production env validation

### Key Features
- 📱 Responsive design (mobile, tablet, desktop)
- 📋 Content management system (CMS) via admin panel
- 🎟️ Event registration, consultation booking, proposal intake, sponsorship inquiries
- 📧 Automated email confirmations and professional PDF receipts
- 🔐 Master/sub-admin role system with activity logging
- 💾 Automated database backups with offsite/S3 support
- 🚀 Code-split frontend for optimized performance

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS | 18+, 5.x, 7.x, 3.x |
| **Backend** | Node.js, Express, tRPC, Drizzle | 24.x, 4.x, 11.x, 0.30.x |
| **Database** | MySQL, Drizzle Kit | 8.4+ |
| **Email** | Resend API | Latest |
| **Build** | Vite + esbuild | 7.x |
| **Testing** | Vitest | 2.x |

---

## 📁 Project Structure

```
gis-website/
├── client/                      # React frontend
│   ├── src/
│   │   ├── pages/               # Page components (Home, About, Services, Events, Careers, etc.)
│   │   ├── components/          # Reusable UI, admin dashboard
│   │   ├── _core/               # Auth hooks, theme context, tRPC client
│   │   └── public/              # Static assets, images, logos
│   └── vite.config.ts
├── server/                      # Node.js backend
│   ├── _core/                   # Core modules (env, auth, email, security, db)
│   ├── routers.ts               # tRPC router definitions
│   ├── scripts/                 # Backup export, MySQL startup
│   └── data/                    # Local fallback stores
├── drizzle/                     # Database schema & migrations
│   ├── schema.ts                # Table definitions
│   ├── migrations/              # SQL migration files
│   └── meta/                    # Migration metadata
├── shared/                      # Shared types & constants
├── package.json
├── .env                         # Development environment
├── .env.example                 # Environment template
└── README.md                    # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ (https://nodejs.org)
- MySQL 8.4+ (https://mysql.com or `winget install Oracle.MySQL` on Windows)
- Git

### Installation

```bash
# Clone repository
git clone <repo-url>
cd gis-website

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your settings
# - Set DATABASE_URL for your MySQL instance
# - Set admin credentials
# - Add email API key (optional for dev)

# Start MySQL (if not running)
# Windows: powershell -ExecutionPolicy Bypass -File "server/scripts/start-mysql.ps1"
# Mac/Linux: mysql.server start

# Run database migrations
npm run db:push

# Start development server
npm run dev

# Open http://localhost:3000 in browser
```

### Admin Panel Access

Navigate to `http://localhost:3000/admin` and login with:
- **Email:** From `ADMIN_LOGIN_EMAIL` in `.env`
- **Password:** From `ADMIN_LOGIN_PASSWORD` in `.env`
- **Recovery Key:** From `ADMIN_RECOVERY_KEY` in `.env` (used if password forgotten)

---

## ⚙️ Environment Configuration

Copy `.env.example` to `.env` and set:

```env
# Application
NODE_ENV=development                # 'development' or 'production'
PORT=3000
PUBLIC_SITE_URL=https://yourdomain.com

# Database
DATABASE_URL=mysql://user:password@localhost:3306/gis_website

# Admin Credentials
ADMIN_LOGIN_EMAIL=admin@example.com
ADMIN_LOGIN_PASSWORD=YourSecurePassword
ADMIN_RECOVERY_KEY=your-strong-recovery-key

# Security
JWT_SECRET=your-32-character-secret-key-here

# Email (Resend - https://resend.com)
EMAIL_SERVICE_API_KEY=re_xxxxx
EMAIL_FROM_ADDRESS=no-reply@yourdomain.com
ADMIN_EMAIL_ADDRESS=admin@yourdomain.com    # Receives admin alerts
RESEND_VERIFIED_DOMAIN=yourdomain.com

# Captcha (Optional - Cloudflare Turnstile)
CAPTCHA_ENFORCED=false              # Enable in production only
CAPTCHA_SECRET_KEY=your_secret_key

# Backups
BACKUP_AUTOMATION_ENABLED=true
BACKUP_INTERVAL_HOURS=24
```

---

## 📜 npm Scripts

```bash
npm run dev              # Start dev server with hot reload
npm run build            # Production build (client + server)
npm run check            # TypeScript type check
npm run test             # Run vitest suite (29 tests)
npm run db:push          # Apply database migrations
npm run db:generate      # Generate new migration
npm run backup:export    # Export database backup to JSON
```

---

## 🔐 Admin Panel

### Master Admin
- Full control: manage content, view submissions, create sub-admins, download receipts
- Can reset credentials using recovery key
- Receives admin alerts for new submissions

### Sub-Admins (up to 7)
- Read-only access to submissions and activity logs
- Cannot modify or delete data
- Master admin manages sub-admin accounts

### Features
- **Submission Management:** View consultations, proposals, event registrations, sponsorships, contact forms
- **Receipt Downloads:** Professional PDF invoices branded with GIS logo
- **Email Templates:** Send pre-formatted responses to clients
- **Activity Logging:** Track all admin actions and user access

---

## 📧 Email Setup (Resend)

1. Create account at https://resend.com (free tier: 100 emails/day)
2. Add your domain (e.g., `globalimpactivesolutions.co.ke`)
3. Add DNS records provided by Resend:
   - SPF record
   - DKIM records
   - Return-path record
4. Wait for verification (~10 minutes)
5. Copy API key to `.env`:
   ```env
   EMAIL_SERVICE_API_KEY=re_xxxxxxx
   EMAIL_FROM_ADDRESS=no-reply@globalimpactivesolutions.co.ke
   RESEND_VERIFIED_DOMAIN=globalimpactivesolutions.co.ke
   ```
6. Test by submitting a form on the website

---

## 🔒 Security & Production

**Environment Validation (Automatic in Production):**
- JWT secret must be 32+ characters
- PUBLIC_SITE_URL must be https
- Email sender domain must match verified Resend domain
- CAPTCHA requires valid secret if enforced

**Rate Limiting:**
- 20 submissions per 10 minutes per IP address
- Prevents form abuse

**CAPTCHA (Optional):**
- Cloudflare Turnstile integration
- Enable with `CAPTCHA_ENFORCED=true` in production
- Requires `CAPTCHA_SECRET_KEY` from Cloudflare dashboard

---

## 📦 Deployment

See **DEPLOYMENT.md** for detailed guides:
- ✅ **Free Tier:** Vercel, Render, GitHub Pages
- 💰 **Budget-Friendly:** DigitalOcean ($5/mo), Linode ($5/mo), Hostinger
- 🏢 **Production:** Custom VPS with auto-scaling

---

## 🤝 Support

### Troubleshooting

**MySQL Connection Refused:**
```bash
# Windows
powershell -ExecutionPolicy Bypass -File "server/scripts/start-mysql.ps1"
```

**Email Not Sending:**
- Verify `EMAIL_SERVICE_API_KEY` is set in `.env`
- Confirm domain is verified in Resend
- Check `ADMIN_EMAIL_ADDRESS` is correct

**Build Errors:**
```bash
npm run check    # Type errors
npm run test     # Test failures
npm run build    # Build issues
```

---

## 📄 License & Contact

Private project for **Global Impactive Solutions Ltd**

**Contact:**
- 📧 globalimpactivesolutions@gmail.com
- 📍 Nairobi, Kenya
- 🌐 https://globalimpactivesolutions.co.ke

---

**Version:** 1.0.0  
**Last Updated:** May 2026
