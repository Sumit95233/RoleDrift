import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { ensureUploadsDir } from "./config/paths.js";
import { detectBrowser } from "./services/pdfGenerator.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applyRoutes from "./routes/applyRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IS_VERCEL = Boolean(process.env.VERCEL);

ensureUploadsDir();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = new Set(
  [
    ...(process.env.CLIENT_URL || "").split(",").map((u) => u.trim()),
    "https://roledrift.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
  ].filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        /^https:\/\/roledrift(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ name: "RoleDrift API", status: "ok", health: "/api/health" });
});

app.get("/api/health", async (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const geminiReady = Boolean(apiKey && apiKey !== "your_gemini_api_key_here");
  const browser = detectBrowser();

  if (process.env.MONGO_URI && mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch {
      // Surface real dbState below without failing /api/health
    }
  }

  const dbState =
    mongoose.connection.readyState === 1
      ? "connected"
      : process.env.MONGO_URI
        ? "error"
        : "unconfigured";

  res.json({
    status: "ok",
    isCloud: IS_VERCEL,
    dbState,
    aiMode: geminiReady ? "gemini" : "heuristic",
    geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    pdfReady: browser.available,
    browserLabel: browser.label,
    freeJobSources: ["ats", "remoteok", "wwr", "remotive", "jobicy", "himalayas", "arbeitnow"],
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Lazy DB connection on serverless routes requiring MongoDB
const requireDb = async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
};

const optionalDb = async (_req, _res, next) => {
  if (process.env.MONGO_URI) {
    await connectDB().catch(() => {});
  }
  next();
};

app.use("/api/resume", requireDb, resumeRoutes);
app.use("/api/jobs", optionalDb, jobRoutes);
app.use("/api/apply", requireDb, applyRoutes);

app.use("/api/*", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

const clientDist = path.resolve(__dirname, "..", "client", "dist");
if (!IS_VERCEL && process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message || err);
  const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : err.name === "ValidationError" ? 400 : 500);
  res.status(status).json({
    error: err.message || "Internal server error",
  });
});

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, "0.0.0.0", () => {
      const browser = detectBrowser();
      console.log(`RoleDrift server running on http://localhost:${PORT} (PDF browser: ${browser.label})`);
    });

    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}, shutting down cleanly...`);
      server.close(async () => {
        await mongoose.connection.close().catch(() => {});
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

if (!IS_VERCEL) {
  startServer();
}

export default app;
