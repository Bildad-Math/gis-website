# Pricing & Costs in Kenyan Shillings

## 📊 One-Time Setup Costs

| Item | Supplier | Price (KES) | Duration |
|------|----------|------------|----------|
| **.co.ke Domain** | Hostinger / NameCheap | 3,500–5,000 | 1 year |
| **.com Domain** | Namecheap / GoDaddy | 2,000–3,500 | 1 year |
| **SSL Certificate** | Free (Let's Encrypt) | 0 | 1 year (auto-renew) |
| **Professional Email** | Resend / SendGrid | 0 (free tier) | Monthly |

---

## 💰 Monthly Recurring Costs

### SCENARIO 1: FREE TIER (Best for MVP)

```
┌─────────────────────────────────┐
│ TOTAL MONTHLY COST: KES 0       │
│ ANNUAL COST: ~KES 4,000–5,000   │
└─────────────────────────────────┘

Breakdown:
• Hosting: Vercel (Free tier) ..................... 0 KES
• Database: PlanetScale (Free tier) ............... 0 KES
• Email: Resend (100/day free) ................... 0 KES
• Domain: .co.ke (paid annually) ................. 350–415 KES/month
• SSL: Free (Let's Encrypt) ....................... 0 KES
• Monitoring: UptimeRobot (Free tier) ............ 0 KES
• CDN/Storage: Included in Vercel ................ 0 KES
```

**Best for:** Startups, demos, MVP testing

**Limitations:**
- Vercel: 10GB bandwidth/month, 100k function invocations
- PlanetScale: 5GB storage (MySQL compatible)
- Resend: 100 emails/day (enough for ~3,000 submissions/month)

---

### SCENARIO 2: BUDGET PRODUCTION ($2,000–$3,000/month)

```
┌──────────────────────────────────┐
│ TOTAL MONTHLY COST: ~KES 2,400   │
│ ANNUAL COST: ~KES 31,000         │
└──────────────────────────────────┘

Breakdown:
• Hosting: DigitalOcean Droplet (512MB) ......... 650 KES
• Database: Managed MySQL (DigitalOcean) ....... 1,300 KES
• Email: Resend (Paid plan) ..................... 260 KES
• Domain: .co.ke (paid annually) ............... 350 KES
• SSL: Free ..................................... 0 KES
• Backups: Included in DigitalOcean ............ 0 KES
• Monitoring: Free tier ......................... 0 KES
• CDN: Free tier (Cloudflare) .................. 0 KES
```

**Equipment breakdown:**
- DigitalOcean Droplet: 5 USD/month = KES 650
- DigitalOcean Managed MySQL: 10 USD/month = KES 1,300
- Resend Pro Plan: 20 USD/month = KES 2,600 (but free tier usually OK)

**Best for:** Production with moderate traffic (1,000–5,000 requests/day)

**What you get:**
- Dedicated server (512MB RAM, 10GB SSD)
- Professional MySQL database
- Better uptime (99.9%)
- Automated backups
- Scale up to 4GB for 20 USD/month = KES 2,600

---

### SCENARIO 3: ENTERPRISE ($5,000–$10,000+/month)

```
┌──────────────────────────────────┐
│ TOTAL MONTHLY COST: ~KES 8,000–10,000
│ ANNUAL COST: ~KES 100,000+       │
└──────────────────────────────────┘

Breakdown:
• Hosting: Linode 4GB VPS ...................... 2,600 KES
• Database: Managed MySQL (Linode) ............ 2,600 KES
• Email: Resend Pro (20k emails/mo) ........... 2,600 KES
• Domain: .co.ke ............................ 350 KES
• SSL: Free ................................... 0 KES
• Backups: AWS S3 (1TB/month) ................. 500 KES
• Monitoring: DataDog / New Relic ............ 2,000+ KES
• CDN: Cloudflare Enterprise .................. 1,000+ KES
```

**Best for:** High-traffic production, mission-critical applications

**What you get:**
- 4GB RAM VPS (handles 100k+ requests/day)
- Auto-scaling to 8GB for +2,600 KES/month
- Professional monitoring & logging
- Priority support
- 99.99% uptime SLA

---

## 📈 Cost Projection by Traffic

| Scenario | Monthly Visits | Vercel | DigitalOcean | Linode |
|----------|---|---|---|---|
| MVP | 1,000–5,000 | 0 KES | 2,000 KES | 8,000+ KES |
| Growth | 10,000–50,000 | 0–2,600 KES | 3,000 KES | 10,000+ KES |
| Established | 100,000+ | 3,900 KES | 5,000+ KES | 15,000+ KES |

---

## 🎯 Recommended Path (Budget-Conscious)

### Phase 1: Startup (KES 4,000–5,000/year)
✅ Launch MVP on Vercel + PlanetScale (Free)
✅ Use Resend free tier (100 emails/day)
✅ Register .co.ke domain (KES 4,000)

**When to upgrade:** Traffic exceeds 10GB bandwidth/month or 5GB database

### Phase 2: Growth (KES 30,000/year)
✅ Move to DigitalOcean Droplet (KES 650/month)
✅ Upgrade to Managed MySQL (KES 1,300/month)
✅ Keep Resend free tier or pro (KES 2,600/month if needed)

**When to upgrade:** Traffic exceeds 50k unique monthly users

### Phase 3: Enterprise (KES 100,000+/year)
✅ Upgrade to Linode 4GB VPS (KES 2,600/month)
✅ Add professional monitoring (KES 2,000/month)
✅ Implement CDN (Cloudflare Enterprise)

---

## 💳 Payment & Setup

### Domain Registration (3,500–5,000 KES)

**Recommended providers:**
1. **Hostinger** (hostinger.co.ke) — Cheapest
   - .co.ke: KES 4,000/year
   - .com: KES 2,500/year
   - Includes 1 free email

2. **NameCheap** (namecheap.com)
   - .co.ke: KES 3,500/year
   - .com: KES 1,800/year
   - No email included

3. **GoDaddy** (godaddy.com)
   - .co.ke: KES 5,000/year
   - .com: KES 3,000/year
   - Auto-renewal enabled by default

### Email Service (0 to 2,600+ KES/month)

**Free Tier Comparison:**

| Service | Free Tier | Limit | Best For |
|---------|-----------|-------|----------|
| **Resend** | 100 emails/day | ~3,000/month | Startup |
| **SendGrid** | 100 emails/day | ~3,000/month | Startup |
| **Mailgun** | 5,000 emails/month | 5,000/month | Startup |
| **AWS SES** | 62,000 emails/month | 62,000/month | Production |

**Paid Tiers:**
- Resend Pro: 20 USD/month (KES 2,600) → 20k emails/month
- SendGrid Pro: 30 USD/month (KES 3,900) → 40k emails/month
- AWS SES: 0.10 USD per email (KES 13) + infrastructure

---

## 📊 Hidden Costs to Consider

| Item | Cost | Notes |
|------|------|-------|
| **Domain renewal** | 3,500–5,000 KES/year | Set calendar reminder |
| **SSL renewal** | 0 KES | Automatic (Let's Encrypt) |
| **Security patches** | 0 KES | Handled by providers |
| **Monitoring** | 0–2,000 KES/month | UptimeRobot free OK for MVP |
| **Backups offsite** | 500–1,000 KES/month | AWS S3 or Backblaze |
| **Developer time** | 50,000–200,000 KES | Maintenance + updates |

---

## ✅ Cost Reduction Tips

1. **Use free tiers first** → Migrate when you hit limits
2. **Shared hosting initially** → VPS only when needed
3. **Manage emails yourself** → Gmail + SendGrid (no extra cost)
4. **Use free SSL** → Let's Encrypt (not paid certificates)
5. **Bundle services** → DigitalOcean has all-in-one packages
6. **Monitor consumption** → Vercel/DigitalOcean alerts prevent surprise bills

---

## 📋 Budget Approval Template

**For CFO/Finance:**

```
GIS Website — Annual Costs Projection

Scenario: Free Tier Launch
├── Domain: KES 4,000 (one-time)
├── Hosting: KES 0 (Vercel free)
├── Database: KES 0 (PlanetScale free)
├── Email: KES 0 (Resend free tier)
├── Monitoring: KES 0 (UptimeRobot free)
└── ANNUAL TOTAL: KES 4,000

Scenario: Professional Production (Year 2)
├── Domain: KES 4,000 (annual renewal)
├── Hosting: KES 7,800 (DigitalOcean $5/mo)
├── Database: KES 15,600 (DigitalOcean $10/mo)
├── Email: KES 31,200 (Resend $20/mo)
├── Monitoring: KES 0–2,000
└── ANNUAL TOTAL: ~KES 60,000–62,000

ROI: Website costs less than 1 senior hire
```

---

## 📞 Questions?

Contact: **globalimpactivesolutions@gmail.com**

---

**Last updated:** May 2026  
**Exchange rate used:** 1 USD = 130 KES
