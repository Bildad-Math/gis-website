import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { startBackupScheduler } from "./backupScheduler";
import { ENV } from "./env";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  startBackupScheduler();

  const app = express();
  const server = createServer(app);
  const publicRoutes = [
    "/",
    "/about",
    "/services",
    "/events",
    "/insights",
    "/contact",
    "/sponsorship",
    "/careers",
    "/privacy-policy",
    "/terms-and-conditions",
  ];
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  const allowedOrigins = new Set(ENV.corsAllowedOrigins);

  app.use((_, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
    }
    next();
  });

  app.use((req, res, next) => {
    const path = req.path.toLowerCase();
    const isAdminPath = path === "/admin" || path.startsWith("/admin/");
    if (isAdminPath) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    } else if (path.startsWith("/api/")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    next();
  });

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (typeof origin === "string" && allowedOrigins.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Vary", "Origin");
    }

    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    next();
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      ok: true,
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  app.get("/robots.txt", (req, res) => {
    const configuredUrl = process.env.PUBLIC_SITE_URL?.replace(/\/+$/, "");
    const baseUrl = configuredUrl || `${req.protocol}://${req.get("host")}`;
    const robots = `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`;
    res.type("text/plain").send(robots);
  });

  app.get("/sitemap.xml", (req, res) => {
    const configuredUrl = process.env.PUBLIC_SITE_URL?.replace(/\/+$/, "");
    const baseUrl = configuredUrl || `${req.protocol}://${req.get("host")}`;
    const today = new Date().toISOString();

    const urls = publicRoutes
      .map((route) => {
        const url = route === "/" ? baseUrl : `${baseUrl}${route}`;
        return `<url><loc>${url}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${route === "/" ? "1.0" : "0.8"}</priority></url>`;
      })
      .join("");

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

    res.type("application/xml").send(sitemap);
  });

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
