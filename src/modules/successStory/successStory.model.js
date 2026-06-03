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
      en: {
        type: String,
        required: [true, "User name in English is required"],
      },
      bn: {
        type: String,
        required: [true, "User name in Bengali is required"],
      },
    },
    currentPosition: {
      en: {
        type: String,
        required: [true, "Current position in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Current position in Bengali is required"],
      },
    },
    jobTitle: {
      en: {
        type: String,
        required: [true, "Job title in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Job title in Bengali is required"],
      },
    },
    jobLocation: {
      en: {
        type: String,
        required: [true, "Job location in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Job location in Bengali is required"],
      },
    },
    message: {
      en: {
        type: String,
        required: [true, "Message in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Message in Bengali is required"],
      },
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
