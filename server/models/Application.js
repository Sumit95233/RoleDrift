import mongoose from "mongoose";

const stageEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    externalJobId: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: "Remote" },
    source: { type: String, default: "manual" },
    applyUrl: { type: String, default: "" },
    salary: { type: String, default: "" },
    jobDescription: { type: String, default: "" },
    originalAtsScore: { type: Number, default: 0, min: 0, max: 100 },
    boostedAtsScore: { type: Number, default: 0, min: 0, max: 100 },
    boostedPdfPath: { type: String, default: "" },
    boostedPdfFilename: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "queued",
        "applied",
        "screening",
        "requires_manual_action",
        "interview",
        "offer",
        "rejected",
        "skipped",
        "failed",
      ],
      default: "queued",
    },
    recruiterContact: { type: String, default: "" },
    followUpDate: { type: Date, default: null },
    stageHistory: { type: [stageEventSchema], default: [] },
    logs: { type: [String], default: [] },
    notes: { type: String, default: "" },
    appliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, createdAt: -1 });
applicationSchema.index({ userId: 1, externalJobId: 1 });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
