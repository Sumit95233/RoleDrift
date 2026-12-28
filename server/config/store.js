import crypto from "crypto";
import mongoose from "mongoose";
import { neon } from "@neondatabase/serverless";
import { connectDB } from "./db.js";
import User from "../models/User.js";
import Application from "../models/Application.js";

let neonSql = null;
let neonSchemaPromise = null;

const getPostgresUrl = () =>
  process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

const hasUsableMongoUri = () => {
  const uri = (process.env.MONGO_URI || "").trim();
  if (!uri) return false;
  if (process.env.VERCEL && /127\.0\.0\.1|localhost/i.test(uri)) return false;
  return true;
};

export const getDbEngine = () => {
  if (hasUsableMongoUri()) return "mongodb";
  if (getPostgresUrl()) return "neon";
  return "unconfigured";
};

const getSql = () => {
  if (!neonSql) {
    const url = getPostgresUrl();
    if (!url) {
      const err = new Error("DATABASE_URL is not configured.");
      err.status = 503;
      throw err;
    }
    neonSql = neon(url);
  }
  return neonSql;
};

const ensureNeonSchema = async () => {
  const sql = getSql();
  if (!neonSchemaPromise) {
    neonSchemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS roledrift_users (
          workspace_key TEXT PRIMARY KEY,
          doc JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS roledrift_applications (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          external_job_id TEXT NOT NULL DEFAULT '',
          doc JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_rd_apps_user_created
        ON roledrift_applications (user_id, created_at DESC)
      `;
    })().catch((err) => {
      neonSchemaPromise = null;
      throw err;
    });
  }
  await neonSchemaPromise;
  return sql;
};

export const ensureDbReady = async () => {
  const engine = getDbEngine();
  if (engine === "mongodb") {
    await connectDB();
    return { engine: "mongodb", connected: mongoose.connection.readyState === 1 };
  }
  if (engine === "neon") {
    await ensureNeonSchema();
    return { engine: "neon", connected: true };
  }
  const err = new Error(
    process.env.VERCEL
      ? "Cloud DB pending: connect Neon Postgres or set MONGO_URI in Vercel roledrift-api env vars."
      : "No database configured in server/.env (MONGO_URI or DATABASE_URL)."
  );
  err.status = 503;
  throw err;
};

const DEFAULT_USER_DOC = () => ({
  _id: "user-default",
  workspaceKey: "default",
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedinUrl: "",
  portfolioUrl: "",
  targetRole: "",
  yearsOfExperience: 0,
  skills: [],
  originalResume: {
    filename: "",
    originalName: "",
    filePath: "",
    mimeType: "",
    rawText: "",
    uploadedAt: null,
  },
  latestAtsReport: null,
  atsCache: {},
  preferences: {
    autoApplyEnabled: false,
    autoSubmit: false,
    minAtsScore: 75,
    maxApplicationsPerDay: 10,
    remoteOnly: false,
    preferredLocations: ["Remote"],
    jobKeywords: [],
    excludedCompanies: [],
  },
  credentials: {
    linkedinEmail: "",
    indeedEmail: "",
    naukriEmail: "",
    hasLinkedInSecret: false,
    hasIndeedSecret: false,
  },
});

const serializePlain = (obj) => JSON.parse(JSON.stringify(obj));

const wrapNeonUser = (rawDoc, sql) => {
  const defaults = DEFAULT_USER_DOC();
  const doc = {
    ...defaults,
    ...rawDoc,
    _id: rawDoc?._id || defaults._id,
    workspaceKey: "default",
    originalResume: { ...defaults.originalResume, ...(rawDoc?.originalResume || {}) },
    preferences: { ...defaults.preferences, ...(rawDoc?.preferences || {}) },
    credentials: { ...defaults.credentials, ...(rawDoc?.credentials || {}) },
    atsCache: rawDoc?.atsCache && typeof rawDoc.atsCache === "object" ? rawDoc.atsCache : {},
    skills: Array.isArray(rawDoc?.skills) ? rawDoc.skills : [],
  };

  Object.defineProperty(doc, "markModified", {
    value: () => {},
    enumerable: false,
  });

  Object.defineProperty(doc, "save", {
    value: async function save() {
      const clean = serializePlain(this);
      await sql`
        INSERT INTO roledrift_users (workspace_key, doc, updated_at)
        VALUES ('default', ${JSON.stringify(clean)}::jsonb, NOW())
        ON CONFLICT (workspace_key)
        DO UPDATE SET doc = EXCLUDED.doc, updated_at = NOW()
      `;
      return this;
    },
    enumerable: false,
  });

  return doc;
};

const wrapNeonApp = (row, sql) => {
  const base = row?.doc && typeof row.doc === "object" ? row.doc : {};
  const doc = {
    ...base,
    _id: row.id || base._id,
    userId: row.user_id || base.userId || "user-default",
    externalJobId: row.external_job_id ?? base.externalJobId ?? "",
    createdAt: base.createdAt || (row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()),
    updatedAt: base.updatedAt || (row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString()),
    stageHistory: Array.isArray(base.stageHistory) ? base.stageHistory : [],
    logs: Array.isArray(base.logs) ? base.logs : [],
  };

  Object.defineProperty(doc, "save", {
    value: async function save() {
      this.updatedAt = new Date().toISOString();
      const clean = serializePlain(this);
      await sql`
        UPDATE roledrift_applications
        SET external_job_id = ${this.externalJobId || ""},
            doc = ${JSON.stringify(clean)}::jsonb,
            updated_at = NOW()
        WHERE id = ${this._id} AND user_id = ${this.userId}
      `;
      return this;
    },
    enumerable: false,
  });

  return doc;
};

export const isValidAppId = (id) => {
  if (getDbEngine() === "mongodb") return mongoose.isValidObjectId(id);
  return typeof id === "string" && /^[a-zA-Z0-9_-]{6,64}$/.test(id);
};

export const getOrCreateDefaultUser = async () => {
  const engine = getDbEngine();
  if (engine === "mongodb") {
    let user = await User.findOne({ workspaceKey: "default" });
    if (!user) user = await User.create({ workspaceKey: "default" });
    return user;
  }

  const sql = await ensureNeonSchema();
  const rows = await sql`
    SELECT doc FROM roledrift_users WHERE workspace_key = 'default' LIMIT 1
  `;
  if (rows.length > 0) return wrapNeonUser(rows[0].doc, sql);

  const fresh = DEFAULT_USER_DOC();
  await sql`
    INSERT INTO roledrift_users (workspace_key, doc, updated_at)
    VALUES ('default', ${JSON.stringify(fresh)}::jsonb, NOW())
    ON CONFLICT (workspace_key) DO NOTHING
  `;
  const reloaded = await sql`
    SELECT doc FROM roledrift_users WHERE workspace_key = 'default' LIMIT 1
  `;
  return wrapNeonUser(reloaded[0]?.doc || fresh, sql);
};

export const listApplications = async (userId) => {
  if (getDbEngine() === "mongodb") {
    return Application.find({ userId }).sort({ createdAt: -1 }).limit(200).lean();
  }
  const sql = await ensureNeonSchema();
  const rows = await sql`
    SELECT id, user_id, external_job_id, doc, created_at, updated_at
    FROM roledrift_applications
    WHERE user_id = ${String(userId)}
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows.map((r) => wrapNeonApp(r, sql));
};

export const findApplicationById = async (id, userId) => {
  if (getDbEngine() === "mongodb") {
    return Application.findOne({ _id: id, userId });
  }
  const sql = await ensureNeonSchema();
  const rows = await sql`
    SELECT id, user_id, external_job_id, doc, created_at, updated_at
    FROM roledrift_applications
    WHERE id = ${String(id)} AND user_id = ${String(userId)}
    LIMIT 1
  `;
  return rows.length > 0 ? wrapNeonApp(rows[0], sql) : null;
};

export const findApplicationByExternalId = async (externalJobId, userId) => {
  if (!externalJobId) return null;
  if (getDbEngine() === "mongodb") {
    return Application.findOne({ userId, externalJobId });
  }
  const sql = await ensureNeonSchema();
  const rows = await sql`
    SELECT id, user_id, external_job_id, doc, created_at, updated_at
    FROM roledrift_applications
    WHERE user_id = ${String(userId)} AND external_job_id = ${String(externalJobId)}
    LIMIT 1
  `;
  return rows.length > 0 ? wrapNeonApp(rows[0], sql) : null;
};

export const createApplication = async (fields) => {
  if (getDbEngine() === "mongodb") {
    return Application.create(fields);
  }
  const sql = await ensureNeonSchema();
  const id = crypto.randomBytes(12).toString("hex");
  const nowIso = new Date().toISOString();
  const userId = String(fields.userId || "user-default");
  const externalJobId = String(fields.externalJobId || "");
  const clean = serializePlain({
    ...fields,
    _id: id,
    userId,
    externalJobId,
    createdAt: nowIso,
    updatedAt: nowIso,
    stageHistory: Array.isArray(fields.stageHistory) ? fields.stageHistory : [],
    logs: Array.isArray(fields.logs) ? fields.logs : [],
  });

  await sql`
    INSERT INTO roledrift_applications (id, user_id, external_job_id, doc, created_at, updated_at)
    VALUES (${id}, ${userId}, ${externalJobId}, ${JSON.stringify(clean)}::jsonb, NOW(), NOW())
  `;
  return wrapNeonApp(
    { id, user_id: userId, external_job_id: externalJobId, doc: clean, created_at: nowIso, updated_at: nowIso },
    sql
  );
};

export const deleteApplicationById = async (id, userId) => {
  if (getDbEngine() === "mongodb") {
    return Application.findOneAndDelete({ _id: id, userId });
  }
  const sql = await ensureNeonSchema();
  const rows = await sql`
    DELETE FROM roledrift_applications
    WHERE id = ${String(id)} AND user_id = ${String(userId)}
    RETURNING id
  `;
  return rows.length > 0 ? rows[0] : null;
};