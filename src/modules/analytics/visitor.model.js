import mongoose from "mongoose";

const visitorSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
    },
    country: {
      type: String,
      default: "Unknown",
    },
    city: {
      type: String,
      default: "Unknown",
    },
    region: {
      type: String,
      default: "Unknown",
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    isFirstVisit: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

visitorSchema.index({ country: 1 });
visitorSchema.index({ city: 1 });
visitorSchema.index({ createdAt: 1 });

const Visitor = mongoose.model("Visitor", visitorSchema);

export default Visitor;
