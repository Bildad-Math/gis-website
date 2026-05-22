# GIS Website — Deployment Guide

Complete step-by-step instructions to get your website live online, from budget-free options to production-grade setups.

---

## 📊 Cost Breakdown (Kenyan Shillings)

### Option 1: Completely Free
| Item | Cost |
|------|------|
| Hosting (Vercel + Render free tiers) | **0 KES** |
| Domain (Vercel subdomain) | **0 KES** |
| SSL/TLS (Auto) | **0 KES** |
| Email (Resend free tier: 100/day) | **0 KES** |
| MySQL-Compatible Database (TiDB Serverless) | **0 KES** |
| **Total Monthly** | **0 KES** |

### Option 2: Budget Setup
| Item | Cost (KES) | Provider |
|------|-----------|----------|
| Domain (`.ke` or `.com`) | 1,500 - 3,000 | Afrinic, Zuku, Wix |
| Hosting (Linode, DigitalOcean) | 3,500 - 7,000 | Monthly $25-50 |
| Email (Resend paid) | 2,000 - 8,000 | 100-1000 emails/month |
| SSL/TLS (Auto) | **0** | Included |
| Database (Included) | **0** | Included in hosting |
| **Total Monthly** | **6,000 - 18,000 KES** | ~$45-135 |

### Option 3: Professional Setup
| Item | Cost (KES) | Provider |
|------|-----------|----------|
| Domain (Premium `.co.ke`) | 5,000 - 15,000 | Annual |
| Hosting (AWS/Google Cloud) | 15,000 - 50,000+ | Monthly, auto-scaling |
| Email (SendGrid/Mailgun) | 5,000 - 20,000 | Monthly, advanced features |
| SSL/TLS | **0** | Included |
| Database (Managed MySQL) | 8,000 - 30,000 | Monthly |
| CDN (Cloudflare) | **0 - 10,000** | Optional caching |
| **Total Monthly** | **33,000 - 125,000+ KES** | ~$250-950 |

---

## 🚀 Deployment Option 1: FREE (GitHub + Vercel + Render + TiDB)

**Best for:** Getting live instantly with zero cost.

### Step 1: Create GitHub Repository

```bash
# In your gis-website folder
git init
git add .
git commit -m "Initial commit: GIS website platform"
git remote add origin https://github.com/YOUR_USERNAME/gis-website.git
git push -u origin main
```

### Step 2: Deploy Frontend (Vercel)

1. Go to **https://vercel.com**
2. Click **"New Project"**
3. Select your GitHub repo (`gis-website`)
4. Configure:
   - **Framework:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist/public`
5. Add Environment Variables:
   ```
   VITE_APP_ID=gis-prod
   VITE_FRONTEND_FORGE_API_URL=https://api.yourdomain.com  (leave blank for now)
   ```
6. Click **Deploy**
7. Copy your Vercel URL: `https://your-project.vercel.app`

### Step 3: Create Free MySQL-Compatible Database (TiDB Cloud Serverless)

1. Go to **https://tidbcloud.com**
2. Create a free serverless cluster
3. Create database: `gis_website`
4. Copy the connection string and use it as `DATABASE_URL`

### Step 4: Deploy Backend (Render Free Web Service)

1. Go to **https://render.com**
2. New → **Web Service** → Connect your GitHub repo
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run db:push && npm run start`
4. Add Environment Variables:
   ```
   NODE_ENV=production
   DATABASE_URL=mysql://... (from TiDB Cloud)
   PUBLIC_SITE_URL=https://your-project.vercel.app
   JWT_SECRET=generate-a-strong-32+-character-secret
   EMAIL_SERVICE_API_KEY=re_YOUR_RESEND_KEY
   EMAIL_FROM_ADDRESS=no-reply@yourdomain.com
   RESEND_VERIFIED_DOMAIN=yourdomain.com
   ADMIN_LOGIN_EMAIL=your-admin@gmail.com
   ADMIN_LOGIN_PASSWORD=StrongPassword123!
   ADMIN_RECOVERY_KEY=AnotherStrongRecoveryKey!
   ADMIN_EMAIL_ADDRESS=alerts@yourdomain.com
   CAPTCHA_ENFORCED=false
   CORS_ALLOWED_ORIGINS=https://your-project.vercel.app
   ```
5. Click **Deploy**
6. Copy backend URL (example): `https://gis-backend.onrender.com`

### Step 5: Connect Frontend to Backend

On Vercel, update Environment:
```
VITE_TRPC_URL=https://gis-backend.onrender.com
```
Redeploy Vercel.

### Step 6: Go Live on Free URLs

1. Frontend URL: `https://your-project.vercel.app`
2. Backend URL: `https://gis-backend.onrender.com`
3. Optional: add a paid custom domain later (not required)

**Cost:** **0 KES** ✅

---

## 🌍 Deployment Option 2: BUDGET (~KES 6,000-18,000/month)

**Best for:** Reliable, professional setup with custom domain.

### Step 1: Register Domain (1,500-3,000 KES)

**In Kenya:**
1. Go to **https://www.afrinic.net** or **https://www.zuku.co.ke**
2. Search for `globalimpactivesolutions.co.ke` or `globalimpactivesolutions.com`
3. Register **1-3 years** (~KES 2,000-4,000 annually)
4. Note your **Nameservers** (or use DNS management from registrar)

### Step 2: Get Hosting (3,500-7,000 KES/month)

**Option A: DigitalOcean**
1. Go to **https://www.digitalocean.com**
2. Create Droplet:
   - Plan: **Basic** ($5/month ≈ 650 KES)
   - Region: Frankfurt or Singapore (closest)
   - Image: Ubuntu 22.04
3. Add **Managed MySQL** ($15/month ≈ 1,950 KES)
4. Total: **~2,600 KES/month**

**Option B: Linode**
1. Go to **https://www.linode.com**
2. Create Linode ($5/month ≈ 650 KES)
3. Add **Managed Database** ($15/month ≈ 1,950 KES)
4. Total: **~2,600 KES/month**

### Step 3: Deploy Application

```bash
# SSH into your server
ssh root@your-droplet-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MySQL client
sudo apt-get install -y mysql-client

# Clone your repository
git clone https://github.com/YOUR_USERNAME/gis-website.git
cd gis-website

# Install dependencies
npm install

# Setup .env
nano .env
# Paste this:
NODE_ENV=production
PORT=3000
DATABASE_URL=mysql://user:password@managed-db-host:3306/gis_website
PUBLIC_SITE_URL=https://globalimpactivesolutions.co.ke
JWT_SECRET=your-generated-secret
EMAIL_SERVICE_API_KEY=re_YOUR_RESEND_KEY
ADMIN_LOGIN_EMAIL=admin@example.com
ADMIN_LOGIN_PASSWORD=YourStrongPassword
ADMIN_RECOVERY_KEY=YourStrongRecoveryKey

# Run migrations
npm run db:push

# Start with PM2 (keeps running)
npm install -g pm2
pm2 start npm --name gis-website -- run start
pm2 startup
pm2 save
```

### Step 4: Setup HTTPS (SSL)

```bash
# Install Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# Get free SSL from Let's Encrypt
sudo certbot certonly --standalone -d globalimpactivesolutions.co.ke

# Cert location: /etc/letsencrypt/live/globalimpactivesolutions.co.ke/
```

### Step 5: Setup Reverse Proxy (Nginx)

```bash
sudo apt-get install -y nginx

# Edit config
sudo nano /etc/nginx/sites-available/default
```

Paste:
```nginx
server {
    listen 443 ssl http2;
    server_name globalimpactivesolutions.co.ke;

    ssl_certificate /etc/letsencrypt/live/globalimpactivesolutions.co.ke/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/globalimpactivesolutions.co.ke/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name globalimpactivesolutions.co.ke;
    return 301 https://$server_name$request_uri;
}
```

Restart:
```bash
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### Step 6: Point Domain to Server

In your domain registrar (Zuku/Afrinic):
1. Go to DNS settings
2. Create **A Record**:
   - Name: `@`
   - Type: `A`
   - Value: `YOUR-DROPLET-IP`
3. Create **CNAME** (for www):
   - Name: `www`
   - Type: `CNAME`
   - Value: `globalimpactivesolutions.co.ke`

Wait 24-48 hours for propagation, then visit `https://globalimpactivesolutions.co.ke` ✅

**Total Monthly Cost: ~6,000 KES**

---

## 🔐 Production Checklist

- [ ] Domain registered and pointing to server
- [ ] SSL/TLS certificate installed and auto-renewing
- [ ] Database backups scheduled (daily)
- [ ] Admin credentials strong (16+ chars, mix of upper/lower/numbers/symbols)
- [ ] Recovery key saved offline
- [ ] Email service verified (Resend domain Verified)
- [ ] Rate limiting enabled
- [ ] CAPTCHA enabled (if high traffic expected)
- [ ] Firewall rules configured (only ports 80, 443 open)
- [ ] Email forwarding tested (test@yourdomain.com works)
- [ ] Admin login tested from production URL
- [ ] Form submissions tested (check email confirmations arrive)
- [ ] Receipts generated and downloadable in admin
- [ ] Monitoring setup (uptime alerts, error logging)

---

## ⚠️ Important Reminders

1. **Never commit `.env` to GitHub** — use `.env.example` template
2. **Backup your database regularly** — use `npm run backup:export`
3. **Monitor email quota** — Resend free tier is 100 emails/day
4. **Update Node.js** — security patches released frequently
5. **Test admin password reset** — recovery key works as expected
6. **Enable HTTPS** — browsers will warn if missing
7. **Monitor server logs** — catch issues early

---

## 📱 Next Steps

1. Choose your hosting option above
2. Register your domain
3. Deploy backend and database
4. Test all forms and email flow
5. Share admin credentials securely with team
6. Monitor first week for issues

**Questions?** Contact `globalimpactivesolutions@gmail.com`
