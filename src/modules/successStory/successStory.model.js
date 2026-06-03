import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const successStorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
      unique: true,
    },
    userName: {
      type: String,
      required: [true, "User name is required"],
    },
    currentPosition: {
      type: String,
      required: [true, "Current position is required"],
    },
    jobTitle: {
      type: String,
      required: [true, "Job title is required"],
    },
    jobLocation: {
      type: String,
      required: [true, "Job location is required"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
    },
    image: {
      url: { type: String, default: null },
      fileId: { type: String, default: null },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

successStorySchema.index({ user: 1 }, { unique: true });
successStorySchema.index({ status: 1 });

successStorySchema.plugin(mongoosePaginate);

const SuccessStory = mongoose.model("SuccessStory", successStorySchema);

export default SuccessStory;
