const RAW_ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  adminLoginEmail: process.env.ADMIN_LOGIN_EMAIL ?? "",
  adminLoginPassword: process.env.ADMIN_LOGIN_PASSWORD ?? "",
  adminRecoveryKey: process.env.ADMIN_RECOVERY_KEY ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  emailServiceApiKey: process.env.EMAIL_SERVICE_API_KEY ?? "",
  emailFromAddress: process.env.EMAIL_FROM_ADDRESS ?? "",
  adminEmailAddress: process.env.ADMIN_EMAIL_ADDRESS ?? "",
  adminEmailAddresses: (process.env.ADMIN_EMAIL_ADDRESSES ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean),
  publicSiteUrl: process.env.PUBLIC_SITE_URL ?? "",
  publicRateLimit: Number.parseInt(process.env.PUBLIC_SUBMISSION_RATE_LIMIT ?? "20", 10),
  publicRateLimitWindowMs: Number.parseInt(process.env.PUBLIC_SUBMISSION_WINDOW_MS ?? "600000", 10),
  captchaEnforced: process.env.CAPTCHA_ENFORCED === "true",
  captchaSecretKey: process.env.CAPTCHA_SECRET_KEY ?? "",
  captchaVerifyUrl: process.env.CAPTCHA_VERIFY_URL ?? "https://challenges.cloudflare.com/turnstile/v0/siteverify",
  resendVerifiedDomain: process.env.RESEND_VERIFIED_DOMAIN ?? "",
  corsAllowedOrigins: (process.env.CORS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

function parseSenderEmail(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(/<([^>]+)>/);
  return (match?.[1] ?? trimmed).trim().toLowerCase();
}

function validateUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function validateProductionEnvironment(env: typeof RAW_ENV) {
  if (!env.isProduction) return;

  const issues: string[] = [];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValidEmail = (value: string) => emailPattern.test(value.trim());

  if (env.cookieSecret.length < 32) {
    issues.push("JWT_SECRET must be set and at least 32 characters in production.");
  }

  if (!env.databaseUrl.trim()) {
    issues.push("DATABASE_URL is required in production.");
  }

  if (!isValidEmail(env.adminLoginEmail)) {
    issues.push("ADMIN_LOGIN_EMAIL must be a valid email in production.");
  }

  if (env.adminLoginPassword.trim().length < 12) {
    issues.push("ADMIN_LOGIN_PASSWORD must be at least 12 characters in production.");
  }

  if (env.adminRecoveryKey.trim().length < 8) {
    issues.push("ADMIN_RECOVERY_KEY must be at least 8 characters in production.");
  }

  if (env.adminRecoveryKey.trim() === env.adminLoginPassword.trim()) {
    issues.push("ADMIN_RECOVERY_KEY must not match ADMIN_LOGIN_PASSWORD in production.");
  }

  if (!env.publicSiteUrl.trim()) {
    issues.push("PUBLIC_SITE_URL is required in production.");
  } else {
    const parsed = validateUrl(env.publicSiteUrl);
    if (!parsed || parsed.protocol !== "https:") {
      issues.push("PUBLIC_SITE_URL must be a valid https URL in production.");
    }
  }

  if (env.captchaEnforced && !env.captchaSecretKey.trim()) {
    issues.push("CAPTCHA_SECRET_KEY is required when CAPTCHA_ENFORCED=true.");
  }

  if (!env.emailServiceApiKey.trim()) {
    issues.push("EMAIL_SERVICE_API_KEY is required in production.");
  }

  if (!env.emailFromAddress.trim()) {
    issues.push("EMAIL_FROM_ADDRESS is required in production.");
  } else if (!isValidEmail(parseSenderEmail(env.emailFromAddress))) {
    issues.push("EMAIL_FROM_ADDRESS must be a valid email in production.");
  }

  const adminAlertRecipients = [env.adminEmailAddress, ...env.adminEmailAddresses]
    .map((email) => email.trim())
    .filter(Boolean);

  if (adminAlertRecipients.length === 0) {
    issues.push(
      "Set ADMIN_EMAIL_ADDRESS or ADMIN_EMAIL_ADDRESSES so admin alerts can be delivered in production."
    );
  } else if (adminAlertRecipients.some((email) => !isValidEmail(email))) {
    issues.push("All admin alert recipient emails must be valid.");
  }

  if (!Number.isFinite(env.publicRateLimit) || env.publicRateLimit <= 0) {
    issues.push("PUBLIC_SUBMISSION_RATE_LIMIT must be a positive integer.");
  }

  if (!Number.isFinite(env.publicRateLimitWindowMs) || env.publicRateLimitWindowMs <= 0) {
    issues.push("PUBLIC_SUBMISSION_WINDOW_MS must be a positive integer.");
  }

  if (env.emailServiceApiKey.startsWith("re_")) {
    const sender = parseSenderEmail(env.emailFromAddress);
    const senderDomain = sender.includes("@") ? sender.split("@")[1] : "";
    const verifiedDomain = env.resendVerifiedDomain.trim().toLowerCase();
    if (!verifiedDomain) {
      issues.push("RESEND_VERIFIED_DOMAIN is required when using Resend in production.");
    } else if (!senderDomain || (senderDomain !== verifiedDomain && !senderDomain.endsWith(`.${verifiedDomain}`))) {
      issues.push("EMAIL_FROM_ADDRESS domain must match RESEND_VERIFIED_DOMAIN (or be its subdomain).");
    }
  }

  if (issues.length > 0) {
    throw new Error(
      `[ENV] Production environment configuration is incomplete:\n- ${issues.join("\n- ")}`
    );
  }
}

validateProductionEnvironment(RAW_ENV);

export const ENV = RAW_ENV;
