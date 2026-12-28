import mongoose from "mongoose";

const scoreBreakdownItemSchema = new mongoose.Schema(
  {
    key: { type: String, default: "" },
    label: { type: String, default: "" },
    score: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
    detail: { type: String, default: "" },
  },
  { _id: false }
);

const atsReportSchema = new mongoose.Schema(
  {
    targetRole: { type: String, default: "" },
    originalScore: { type: Number, default: 0, min: 0, max: 100 },
    boostedScore: { type: Number, default: 0, min: 0, max: 100 },
    scoreBreakdown: { type: [scoreBreakdownItemSchema], default: [] },
    boostedScoreBreakdown: { type: [scoreBreakdownItemSchema], default: [] },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    addedKeywords: { type: [String], default: [] },
    recommendedKeywords: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    summaryChanges: { type: String, default: "" },
    diffs: {
      type: [
        {
          section: String,
          before: String,
          after: String,
          reason: String,
        },
      ],
      default: [],
    },
    boostedPdfPath: { type: String, default: "" },
    boostedPdfFilename: { type: String, default: "" },
    rewrittenResume: { type: mongoose.Schema.Types.Mixed, default: null },
    usedFallback: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    workspaceKey: { type: String, default: "default", unique: true, index: true },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    targetRole: { type: String, default: "" },
    yearsOfExperience: { type: Number, default: 0, min: 0 },
    skills: { type: [String], default: [] },
    originalResume: {
      filename: { type: String, default: "" },
      originalName: { type: String, default: "" },
      filePath: { type: String, default: "" },
      mimeType: { type: String, default: "" },
      rawText: { type: String, default: "" },
      uploadedAt: { type: Date, default: null },
    },
    latestAtsReport: { type: atsReportSchema, default: () => ({}) },
    atsCache: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    preferences: {
      autoApplyEnabled: { type: Boolean, default: false },
      autoSubmit: { type: Boolean, default: false },
      minAtsScore: { type: Number, default: 75, min: 0, max: 100 },
      maxApplicationsPerDay: { type: Number, default: 10, min: 1, max: 100 },
      remoteOnly: { type: Boolean, default: false },
      preferredLocations: { type: [String], default: ["Remote"] },
      jobKeywords: { type: [String], default: [] },
      excludedCompanies: { type: [String], default: [] },
    },
    credentials: {
      linkedinEmail: { type: String, default: "" },
      indeedEmail: { type: String, default: "" },
      naukriEmail: { type: String, default: "" },
      // Passwords are intentionally excluded from API responses.
      // Use encrypted storage or a secrets manager in production.
      hasLinkedInSecret: { type: Boolean, default: false },
      hasIndeedSecret: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;