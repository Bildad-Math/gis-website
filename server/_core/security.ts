import { TRPCError } from "@trpc/server";
import type { Request } from "express";
import { ENV } from "./env";

type WindowCounter = {
  count: number;
  resetAt: number;
};

const submissionCounters = new Map<string, WindowCounter>();

function getRequestIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0] || "unknown";
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function enforceRateLimit(req: Request, action: string) {
  const windowMs = Number.isFinite(ENV.publicRateLimitWindowMs)
    ? ENV.publicRateLimitWindowMs
    : 600_000;
  const limit = Number.isFinite(ENV.publicRateLimit) ? ENV.publicRateLimit : 20;
  const now = Date.now();
  const ip = getRequestIp(req);
  const key = `${ip}:${action}`;
  const current = submissionCounters.get(key);

  if (!current || now > current.resetAt) {
    submissionCounters.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (current.count >= limit) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many submissions. Please try again shortly.",
    });
  }

  current.count += 1;
}

async function verifyCaptcha(req: Request, captchaToken?: string) {
  if (!ENV.captchaEnforced) {
    return;
  }

  if (!ENV.captchaSecretKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Captcha enforcement is enabled but CAPTCHA_SECRET_KEY is missing.",
    });
  }

  if (!captchaToken) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Captcha verification is required.",
    });
  }

  const body = new URLSearchParams({
    secret: ENV.captchaSecretKey,
    response: captchaToken,
    remoteip: getRequestIp(req),
  });

  const response = await fetch(ENV.captchaVerifyUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Captcha verification failed.",
    });
  }

  const result = (await response.json()) as { success?: boolean };
  if (!result.success) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Captcha verification failed.",
    });
  }
}

export async function enforcePublicSubmissionGuards(
  req: Request,
  action: string,
  captchaToken?: string
) {
  enforceRateLimit(req, action);
  await verifyCaptcha(req, captchaToken);
}
