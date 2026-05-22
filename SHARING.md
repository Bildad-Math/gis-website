# Sharing Your Local GIS Website With Clients

Complete guide to preview your website with clients before deployment.

---

## ✅ Current Status

**Local Website:** `http://localhost:3001`
- ✅ Server running
- ✅ MySQL database connected
- ✅ All features working
- ✅ Ready to share

---

## 🔗 Method 1: Ngrok (Recommended)

Fast, free, most reliable.

### Step 1: Install Ngrok

```bash
# Download from https://ngrok.com/download
# Or via Chocolatey (Windows)
choco install ngrok

# Via Scoop
scoop install ngrok

# Verify installation
ngrok version
```

### Step 2: Get Free Ngrok Account

1. Go to **https://ngrok.com/signup**
2. Create free account
3. Copy your auth token from dashboard
4. Set it locally:
```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### Step 3: Start Tunnel

```bash
# Create tunnel to local port 3001
ngrok http 3001

# Output will show:
# Forwarding    https://YOUR-RANDOM-ID.ngrok.io -> http://localhost:3001
```

### Step 4: Share URL

Send to client:
```
https://YOUR-RANDOM-ID.ngrok.io
```

**Your client can now:**
- View homepage, all pages
- Submit forms (consultations, proposals, etc.)
- Receive email confirmations
- See real data

---

## 🔗 Method 2: Cloudflare Tunnel (Zero Trust)

More professional, persistent domain option.

### Step 1: Install Cloudflare Tunnel

```bash
# Download https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/

# Extract to C:\Program Files\cloudflared\

# Add to PATH (or run from full path)
cloudflared --version
```

### Step 2: Authenticate

```bash
cloudflared login
# Opens browser, authenticate with Cloudflare account
```

### Step 3: Create Tunnel

```bash
cloudflared tunnel create gis-preview
# Returns tunnel ID, save it
```

### Step 4: Configure Tunnel

Create `cloudflared-config.yml`:
```yaml
tunnel: gis-preview
credentials-file: ~/.cloudflared/TUNNEL_ID.json

ingress:
  - hostname: gis.yourdomain.com  # or use auto-generated
    service: http://localhost:3001
  - service: http_status:404
```

### Step 5: Run Tunnel

```bash
cloudflared tunnel run gis-preview
```

### Step 6: Share URL

**URL:** Use Cloudflare's generated domain or custom subdomain
- Free: `https://gis-preview-auto.trycloudflare.com`
- Custom: `https://gis.yourdomain.com` (requires DNS setup)

---

## 🔗 Method 3: Expose via Your ISP

If you have a static IP and good upload bandwidth.

### Prerequisites
- Static IP address (ask ISP)
- UPnP or manual port forwarding
- Good upload speed (≥10 Mbps)

### Setup Port Forwarding

1. Log into router admin (`192.168.1.1` or `192.168.0.1`)
2. Find Port Forwarding section
3. Add rule:
   - External Port: `8080`
   - Internal IP: `192.168.X.X` (your PC)
   - Internal Port: `3001`
4. Save & restart router

### Get Your IP

```bash
# PowerShell
(Invoke-WebRequest -Uri "https://ipecho.net/plain").Content

# Output: 197.XX.XX.XX (your public IP)
```

### Share URL

```
http://197.XX.XX.XX:8080
```

**Limitations:**
- Port 8080 looks unprofessional
- ISP may throttle or block port
- Static IP not guaranteed

---

## 📱 Testing Locally (Before Sharing)

### Test All Pages

```bash
# Access from another device on same WiFi
http://192.168.X.X:3001

# Or from same computer
http://localhost:3001
http://127.0.0.1:3001
```

### Test Submissions

1. Go to **Contact** → Fill form → Submit
2. Check:
   - ✅ Form submits successfully
   - ✅ Client gets confirmation email
   - ✅ Admin gets alert email
   - ✅ Receipt shows in admin dashboard

### Test Admin Dashboard

1. Go to `http://localhost:3001/admin`
2. Select "Master Admin"
3. Login with credentials from `.env`:
   - Email: `ADMIN_LOGIN_EMAIL`
   - Password: `ADMIN_LOGIN_PASSWORD`
4. Check:
   - ✅ Can see submissions
   - ✅ Can create sub-admins
   - ✅ Can download PDF receipts

### Test on Mobile

1. Connect phone to same WiFi
2. On phone, go to: `http://192.168.X.X:3001`
3. Verify responsive design (buttons, forms readable, no layout breaks)

---

## ⚠️ Before Sharing With Clients

Checklist:

- [ ] Server is running: `npm run dev` ✅
- [ ] MySQL is running: `Get-Process mysqld` ✅
- [ ] Test homepage loads without errors
- [ ] Test at least one form submission
- [ ] Check email arrived in inbox
- [ ] Admin login works
- [ ] Tunnel is active and stable

---

## 🛡️ Security Notes

**Do NOT share:**
- Admin password
- Recovery key (from `ADMIN_RECOVERY_KEY`)
- Database connection string
- API keys

**Safe to share:**
- Public website URL
- Public forms only
- Demo data (not real client data)

**If sharing with real clients:**
1. Create test accounts for them
2. Use staging database (separate from production)
3. Disable real email temporarily
4. Use CAPTCHA_ENFORCED=true to prevent spam
5. Monitor submissions closely

---

## 🔄 Keeping Tunnel Active

**Ngrok:** Tunnel stays active as long as process runs
```bash
# To keep running in background (Windows)
Start-Process pwsh -ArgumentList "-NoExit -Command 'ngrok http 3001'" -WindowStyle Hidden
```

**Cloudflare:** Tunnel stays active as long as process runs
```bash
# Same approach
Start-Process pwsh -ArgumentList "-NoExit -Command 'cloudflared tunnel run gis-preview'" -WindowStyle Hidden
```

---

## 📊 Recommended Flow

1. **Local Testing** (Your machine)
   - `http://localhost:3001`

2. **Team Testing** (Same office WiFi)
   - `http://192.168.X.X:3001`

3. **Client Preview** (Remote)
   - Ngrok: `https://YOUR-ID.ngrok.io`
   - Cloudflare: `https://gis-preview.trycloudflare.com`

4. **Production** (Live online)
   - See `DEPLOYMENT.md`

---

## ✅ Quick Checklist

```
[ ] npm run dev is running (localhost:3001)
[ ] MySQL is running
[ ] Tunnel tool installed (ngrok/cloudflared)
[ ] Tunnel is active and generating URL
[ ] Website loads in tunnel URL
[ ] Test form submission works
[ ] Email arrives in inbox
[ ] Share URL with client
[ ] Client can access and test
[ ] Collect feedback
```

---

## 📞 Issues?

**Website won't load in tunnel:**
- Restart dev server: `Ctrl+C`, then `npm run dev`
- Check firewall isn't blocking port 3001
- Restart tunnel process

**Email not arriving:**
- Check `.env` has valid `EMAIL_SERVICE_API_KEY`
- Verify `RESEND_VERIFIED_DOMAIN` is Verified in Resend
- Check spam folder
- See troubleshooting in README.md

**Tunnel keeps dropping:**
- Ngrok: Free accounts have session limits (2 hours)
- Solution: Upgrade ngrok or restart tunnel
- Cloudflare: Stays active indefinitely (free)

---

## 💡 Pro Tips

**Use shorter URLs:**
```bash
# Ngrok: Request custom subdomain
# Cloudflare: Set up CNAME to your domain
```

**Whitelist IPs in development:**
```bash
# To restrict tunnel to specific IPs
# Only available on paid plans
```

**Monitor tunnel usage:**
```bash
# Ngrok dashboard: https://dashboard.ngrok.com
# Cloudflare dashboard: https://dash.cloudflare.com
```

---

**Ready to share? Pick ngrok or cloudflare and get that URL!** 🚀
