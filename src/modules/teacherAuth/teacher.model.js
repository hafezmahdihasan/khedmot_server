import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import dayjs from "dayjs";

const subscriptionHistorySchema = new mongoose.Schema(
  {
    days: {
      type: Number,
      required: true,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    previousEnd: {
      type: Date,
      required: true,
    },
    newEnd: {
      type: Date,
      required: true,
    },
  },
  { _id: true },
);

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      index: true,
    },
    educationQualification: {
      type: String,
      required: [true, "Education qualification is required"],
      trim: true,
    },
    institution: {
      type: String,
      required: [true, "Institution is required"],
      trim: true,
    },
    mobileWallet: {
      type: {
        type: String,
        enum: ["bkash", "nagad", "rocket", "upay"],
        required: [true, "Mobile wallet type is required"],
      },
      number: {
        type: String,
        required: [true, "Mobile wallet number is required"],
        trim: true,
      },
      trxId: {
        type: String,
        required: [true, "Transaction ID is required"],
        trim: true,
        index: true,
      },
    },
    isAccepted: {
      type: Boolean,
      default: false,
    },
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    subscriptionStart: {
      type: Date,
      default: null,
    },
    subscriptionEnd: {
      type: Date,
      default: null,
    },
    subscriptionHistory: [subscriptionHistorySchema],
    isActive: {
      type: Boolean,
      default: true,
    },
    lang: {
      type: String,
      enum: ["en", "bn"],
      default: "bn",
    },
    favouriteJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "JobPost",
      },
    ],
    magicToken: {
      type: String,
      default: null,
    },
    magicTokenExpiry: {
      type: Date,
      default: null,
    },
    resetToken: {
      type: String,
      default: null,
    },
    resetTokenExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

teacherSchema.virtual("isSubscriptionActive").get(function () {
  if (!this.subscriptionEnd) return false;
  return dayjs().isBefore(dayjs(this.subscriptionEnd));
});

teacherSchema.index({ email: 1 }, { unique: true });
teacherSchema.index({ phone: 1 });
teacherSchema.index({ "mobileWallet.trxId": 1 });

teacherSchema.plugin(mongoosePaginate);

const Teacher = mongoose.model("Teacher", teacherSchema);

export default Teacher;
