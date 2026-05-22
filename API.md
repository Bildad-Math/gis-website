# GIS Website API Documentation

Complete reference for all backend API endpoints (tRPC).

---

## 📡 Base URL

```
http://localhost:3000/api/trpc  (development)
https://your-domain.com/api/trpc  (production)
```

---

## 🔐 Authentication

### Admin Login (Master or Sub-Admin)

**Endpoint:** `auth.localLogin`

Request:
```json
{
  "mode": "master",
  "email": "admin@yourdomain.com",
  "password": "YourPassword123",
}
```

Response:
```json
{
  "success": true
}
```

### Sub-Admin Login (same endpoint)

Request:
```json
{
  "mode": "sub_admin",
  "email": "subadmin@example.com",
  "password": "TempPassword123"
}
```

---

## 📝 Submission Endpoints

### Create Consultation Booking

**Endpoint:** `consultations.create`

Request:
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+254 123 456789",
  "organisation": "Acme Corp",
  "serviceInterest": "Strategic Planning",
  "preferredDate": "2026-05-15",
  "message": "We need help with our strategy",
  "captchaToken": "token-from-turnstile"  // optional
}
```

Response:
```json
{
  "success": true,
  "receiptNumber": "GIS-CON-20260501-12345-YR26",
  "message": "Thank you! We'll contact you within 48 hours."
}
```

### Create Proposal Request

**Endpoint:** `proposals.create`

Request:
```json
{
  "fullName": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+254 123 456789",
  "organisation": "Tech Startup",
  "serviceInterest": "PR & Communications",
  "description": "We need comprehensive PR strategy",
  "budget": "500000",
  "captchaToken": "token"  // optional
}
```

### Register for Event

**Endpoint:** `eventRegistrations.create`

Request:
```json
{
  "fullName": "Mary Johnson",
  "email": "mary@example.com",
  "phone": "+254 123 456789",
  "organisation": "Enterprise Ltd",
  "eventName": "Leadership Summit 2026",
  "ticketType": "Standard",
  "specialRequests": "Vegetarian meals required",
  "captchaToken": "token"  // optional
}
```

### Submit Contact Enquiry

**Endpoint:** `contact.create`

Request:
```json
{
  "fullName": "Peter Wilson",
  "email": "peter@example.com",
  "phone": "+254 123 456789",
  "subject": "Partnership Inquiry",
  "message": "Interested in collaboration",
  "captchaToken": "token"  // optional
}
```

### Submit Sponsorship Enquiry

**Endpoint:** `sponsorships.create`

Request:
```json
{
  "fullName": "Sarah Chen",
  "email": "sarah@example.com",
  "phone": "+254 123 456789",
  "organisation": "Investment Fund",
  "sponsorshipTier": "Gold",
  "eventInterest": "Annual Conference 2026",
  "additionalInfo": "Looking for visibility and networking",
  "captchaToken": "token"  // optional
}
```

### Apply for Job

**Endpoint:** `careers.create`

Request:
```json
{
  "fullName": "Alex Thompson",
  "email": "alex@example.com",
  "phone": "+254 123 456789",
  "position": "Senior Strategy Consultant",
  "linkedinProfile": "https://linkedin.com/in/alexthompson",
  "coverLetter": "I am passionate about strategic consulting...",
  "captchaToken": "token"  // optional
}
```

### Subscribe to Newsletter

**Endpoint:** `newsletter.subscribe`

Request:
```json
{
  "email": "subscriber@example.com",
  "captchaToken": "token"  // optional
}
```

---

## 👨‍💼 Admin Endpoints (Master Only)

### Get All Consultations

**Endpoint:** `consultations.list`

Response:
```json
[
  {
    "id": 1,
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+254 123 456789",
    "organisation": "Acme Corp",
    "serviceInterest": "Strategic Planning",
    "message": "We need help with our strategy",
    "status": "received",
    "createdAt": "2026-05-01T10:30:00Z"
  }
  // ... more records
]
```

### Get All Proposals

**Endpoint:** `proposals.list`

### Get All Event Registrations

**Endpoint:** `eventRegistrations.list`

### Get All Contact Submissions

**Endpoint:** `contact.list`

### Get All Sponsorships

**Endpoint:** `sponsorships.list`

### Get All Job Applications

**Endpoint:** `careers.list`

### Delete Submission

**Endpoint:** `proposals.delete`

Request:
```json
{
  "id": 1
}
```

---

## 🔑 Sub-Admin Management (Master Only)

### Create Sub-Admin Account

**Endpoint:** `admin.subAdmins.create`

Request:
```json
{
  "email": "subadmin@example.com",
  "password": "TempPassword123"
}
```

Response:
```json
{
  "success": true,
  "email": "subadmin@example.com",
  "message": "Sub-admin created successfully"
}
```

### List Sub-Admins

**Endpoint:** `admin.subAdmins.list`

Response:
```json
[
  {
    "id": 1,
    "email": "subadmin@example.com",
    "createdAt": "2026-05-01T10:00:00Z",
    "lastLogin": "2026-05-01T15:30:00Z"
  }
]
```

### Delete Sub-Admin

**Endpoint:** `admin.subAdmins.delete`

Request:
```json
{
  "id": 1
}
```

### View Activity Log

**Endpoint:** `admin.activity.list`

Response:
```json
[
  {
    "id": 1,
    "adminEmail": "subadmin@example.com",
    "action": "viewed_proposals",
    "timestamp": "2026-05-01T15:30:00Z",
    "ipAddress": "192.168.1.1"
  }
]
```

---

## ⚙️ Admin Settings (Master Only)

### Update Master Credentials

**Endpoint:** `auth.updateMasterCredentials`

Request:
```json
{
  "currentPassword": "OldPassword123",
  "newEmail": "newemail@gmail.com",  // optional
  "newPassword": "NewPassword123",    // optional
  "newRecoveryKey": "your-strong-recovery-key"  // optional
}
```

---

## 🤖 Agent Control (Admin Only)

### Send an AI Agent Prompt

**Endpoint:** `system.agentChat`

Request:
```json
{
  "systemPrompt": "You are the GIS operations assistant.",
  "messages": [
    { "role": "user", "content": "Summarize today's new consultation leads." }
  ]
}
```

Response:
```json
{
  "reply": "Here is a summary of today's consultation leads...",
  "model": "gemini-2.5-flash"
}
```

---

## ✅ Health Check

**Endpoint:** `/api/health`

Response:
```json
{
  "ok": true,
  "uptimeSeconds": 3600
}
```

---

## ⚠️ Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Invalid email format"
  }
}
```

### Common Codes

- `BAD_REQUEST` — Invalid input
- `UNAUTHORIZED` — Missing/invalid authentication
- `FORBIDDEN` — Insufficient permissions
- `NOT_FOUND` — Resource not found
- `TOO_MANY_REQUESTS` — Rate limit exceeded
- `INTERNAL_SERVER_ERROR` — Server error

---

## 🔒 Rate Limiting

- **Limit:** 20 submissions per IP per 10 minutes
- **Applies to:** All public submission endpoints
- **Reset:** Automatic after 10-minute window
- **Response:** 429 Too Many Requests

---

## 📧 Email Notifications

When submissions are received:

1. **Client receives:** Confirmation email with receipt number
2. **Admin receives:** Alert email with submission details
3. **Admin dashboard:** Submission appears in corresponding tab

---

## 🧪 Testing with cURL

```bash
# Create consultation
curl -X POST http://localhost:3000/api/trpc/consultations.create \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "phone": "+254 123 456789",
    "organisation": "Test Corp",
    "serviceInterest": "Strategy",
    "message": "Test message"
  }'

# Login to admin
curl -X POST http://localhost:3000/api/trpc/auth.loginMaster \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "YourPassword123"
  }'

# Get all consultations (requires auth)
curl -X GET "http://localhost:3000/api/trpc/admin.consultations.list?sessionToken=YOUR_TOKEN"
```

---

## 📚 Additional Resources

- **Frontend Integration:** See `client/src/lib/trpc.ts`
- **Schema Validation:** See `server/routers.ts`
- **Database Models:** See `drizzle/schema.ts`

---

For issues or questions, contact `globalimpactivesolutions@gmail.com`
