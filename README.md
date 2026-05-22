# Global Impactive Solutions (GIS) — Website Platform

**Igniting Progress. Expanding Influence.**

A complete corporate website and content management system built with modern web technologies for strategic advisory, event management, PR/communications, and leadership development.

---

## 🎯 Overview

This platform serves as the digital hub for Global Impactive Solutions, featuring:
- **Corporate website** with service offerings, event management, and insights
- **Admin dashboard** with role-based access (master admin + read-only sub-admins)
- **Submission handling** for consultations, proposals, event registrations, sponsorships, and careers
- **Professional receipts** in PDF format with GIS branding
- **Automated email notifications** for clients and internal team
- **Database-backed content management** with fallback persistence

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 with TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- tRPC for type-safe API communication
- jsPDF for receipt generation
- Wouter for routing (lightweight alternative to React Router)

**Backend:**
- Node.js with Bun runtime
- Express for HTTP server
- tRPC for RPC framework
- MySQL/Drizzle ORM for database
- Zod for schema validation

**DevOps:**
- Vite for bundling and dev server
- esbuild for server compilation
- Drizzle Kit for migrations
- Cross-env for environment management

---

## 📋 Prerequisites

- **Node.js** 18+ (or Bun)
- **MySQL** 8.0+ (local or remote)
- **npm** or **pnpm**
- Windows/Linux/Mac development environment

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone <repo-url> gis-website
cd gis-website
npm install  # or pnpm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and update:

```env
# Core
NODE_ENV=development
PORT=3000
PUBLIC_SITE_URL=http://localhost:3000  # or your production domain
DATABASE_URL=mysql://user:password@localhost:3306/gis_website

# Security
JWT_SECRET=generate-a-strong-32-char-secret-key
ADMIN_RECOVERY_KEY=set-a-strong-recovery-key

# Admin credentials (local development only)
ADMIN_LOGIN_EMAIL=admin@yourdomain.com
ADMIN_LOGIN_PASSWORD=YourSecurePassword1

# Email service (Resend)
EMAIL_SERVICE_API_KEY=re_YOUR_RESEND_KEY
EMAIL_FROM_ADDRESS=no-reply@yourdomain.com
RESEND_VERIFIED_DOMAIN=yourdomain.com
ADMIN_EMAIL_ADDRESS=alerts@yourdomain.com

# Security (optional - disable until configured)
CAPTCHA_ENFORCED=false
CAPTCHA_SECRET_KEY=your-cloudflare-turnstile-secret
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
VITE_TRPC_URL=https://your-backend-domain.onrender.com
```

### 3. Database Setup

```bash
# Start MySQL
npm run mysql:start

# Apply migrations
npm run db:push

# Generate types (if needed)
npm run db:generate
```

### 4. Start Development

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 📦 Project Structure

```
gis-website/
├── client/                 # React frontend
│   └── src/
│       ├── pages/         # Page components (Home, About, etc.)
│       ├── components/    # Reusable UI components
│       └── lib/           # Utilities (tRPC client, hooks)
├── server/                # Express backend
│   ├── _core/             # Core setup (tRPC, auth, email)
│   ├── routers.ts         # API endpoints
│   └── scripts/           # Utilities (backup export, etc.)
├── drizzle/               # Database schema & migrations
├── dist/                  # Production build output
├── vite.config.ts         # Vite config (bundler)
├── drizzle.config.ts      # Drizzle config (migrations)
└── package.json           # Dependencies & scripts
```

---

## 🔑 Admin Access

### Master Admin

1. Go to `http://localhost:3000/admin`
2. Select **"Master Admin"** radio button
3. Login with credentials from `.env` (`ADMIN_LOGIN_EMAIL`, `ADMIN_LOGIN_PASSWORD`)
4. Recovery key (if password forgotten): `ADMIN_RECOVERY_KEY` from `.env`

### Sub-Admin Management

Master admin can:
- Create sub-admin accounts (up to 7)
- View submissions across all enquiry types
- Download professional PDF receipts
- View activity logs
- Manage admin credentials

Sub-admins:
- View-only access to submissions
- Cannot create/delete sub-admins
- Dedicated read-only mode in content manager

---

## 📨 Email Configuration

### Using Resend

1. **Create Account:** https://resend.com
2. **Add Domain:**
   - Go to Domains → Add Domain
   - Add `globalimpactivesolutions.co.ke`
   - Copy DNS records to your domain registrar (GoDaddy, Namecheap, etc.)
   - Wait for Resend to mark as Verified (~5 mins)
3. **Get API Key:**
   - Copy API Key from Resend dashboard
   - Add to `.env`: `EMAIL_SERVICE_API_KEY=re_YOUR_KEY`
4. **Test:**
   - Submit any form on the website
   - Check inbox for confirmation email

---

## 💾 Backups

### Manual Export

```bash
npm run backup:export
```

Exports all data to `server/data/backups/backup-TIMESTAMP.json`

### Automated Backups

Set in `.env`:
```env
BACKUP_AUTOMATION_ENABLED=true
BACKUP_INTERVAL_HOURS=24
BACKUP_OFFSITE_DIR=D:/backups  # Optional: local copy
BACKUP_S3_BUCKET=my-gis-backups  # Optional: AWS S3
```

---

## 🧪 Testing & Validation

```bash
# Type check
npm run check

# Run tests
npm run test

# Build for production
npm run build
```

---

## 🌐 Deployment

See **DEPLOYMENT.md** for step-by-step guides:
- Free options (Vercel, Render, Railway)
- Budget options (Linode, DigitalOcean)
- Production hardening checklist

---

## 📄 Receipts

All submissions auto-generate professional PDFs in admin:
- **Consultations** → Consultation Invoice
- **Proposals** → Proposal Invoice
- **Event Registrations** → Event Registration Invoice
- **Sponsorships** → Sponsorship Invoice
- **Contact Enquiries** → Contact Enquiry Invoice

Receipts include:
- GIS logo and branding
- Unique receipt number (e.g., `GIS-PRO-20260501-12345-YR26`)
- Client details and submission info
- Follow-up instructions

---

## 🔒 Security

- **Rate Limiting:** 20 submissions per 10 minutes per IP
- **CAPTCHA:** Optional Cloudflare Turnstile (enable via `CAPTCHA_ENFORCED=true`)
- **Headers:** Security headers enabled (HSTS, CSP, X-Frame-Options, etc.)
- **Admin Recovery:** 4-digit recovery key for master admin if password forgotten
- **Sub-Admin Permissions:** Read-only access, cannot modify database
- **Email Validation:** Zod schemas for all user inputs

---

## 🐞 Troubleshooting

### Port 3000 Already in Use
```bash
# Find and stop the process
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Or use different port
PORT=3001 npm run dev
```

### MySQL Connection Refused
```bash
# Ensure MySQL is running
mysql -u root -p -e "SELECT 1"

# Or start it
sudo systemctl start mysql  # Linux
brew services start mysql  # macOS
sc.exe start MySQL80  # Windows
```

### Email Not Sending
1. Check `.env` has valid Resend API key
2. Verify domain is Verified in Resend
3. Check spam/promotion folders
4. Review server logs for errors

---

## 📞 Support

- **Email:** globalimpactivesolutions@gmail.com
- **Website:** https://globalimpactivesolutions.co.ke

---

## 📝 License

© 2026 Global Impactive Solutions Ltd. All rights reserved.
