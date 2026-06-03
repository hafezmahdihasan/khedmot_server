import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
    required: true,
  },
  reason: {
    type: String,
    enum: ["Job expired", "False Job", "Fake Job", "Job Hired"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const jobPostSchema = new mongoose.Schema(
  {
    madrashaName: {
      en: {
        type: String,
        required: [true, "Madrasha name in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Madrasha name in Bengali is required"],
      },
    },
    location: {
      area: {
        en: { type: String, default: "" },
        bn: { type: String, default: "" },
      },
      thana: {
        en: { type: String, default: "" },
        bn: { type: String, default: "" },
      },
      district: {
        en: {
          type: String,
          required: [true, "District in English is required"],
        },
        bn: {
          type: String,
          required: [true, "District in Bengali is required"],
        },
      },
    },
    salary: {
      type: String,
      required: [true, "Salary is required"],
    },
    positionWanted: {
      en: {
        type: String,
        required: [true, "Position wanted in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Position wanted in Bengali is required"],
      },
    },
    educationRequired: {
      en: {
        type: String,
        required: [true, "Education required in English is required"],
      },
      bn: {
        type: String,
        required: [true, "Education required in Bengali is required"],
      },
    },
    contactPhone: {
      type: String,
      required: [true, "Contact phone is required"],
    },
    teacherGender: {
      type: String,
      enum: ["male", "female", "any"],
      required: [true, "Teacher gender preference is required"],
    },
    hiringCount: {
      type: Number,
      required: [true, "Hiring count is required"],
      min: [1, "Hiring count must be at least 1"],
    },
    image: {
      url: { type: String, default: null },
      fileId: { type: String, default: null },
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hirer",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "expired"],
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
    reports: [reportSchema],
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

jobPostSchema.index({ status: 1 });
jobPostSchema.index({ postedBy: 1 });
jobPostSchema.index({ isDeleted: 1 });

jobPostSchema.plugin(mongoosePaginate);

const JobPost = mongoose.model("JobPost", jobPostSchema);

export default JobPost;
