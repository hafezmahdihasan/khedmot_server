import mongoose from "mongoose";

const pageViewSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
    },
    page: {
      type: String,
      required: true,
    },
    isAuthenticated: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: String,
      default: null,
    },
    userType: {
      type: String,
      enum: ["hirer", "teacher", null],
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

pageViewSchema.index({ visitorId: 1 });
pageViewSchema.index({ page: 1 });
pageViewSchema.index({ createdAt: 1 });

const PageView = mongoose.model("PageView", pageViewSchema);

export default PageView;
