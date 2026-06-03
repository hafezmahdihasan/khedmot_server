import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const adminSchema = new mongoose.Schema(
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
    role: {
      type: String,
      enum: ["Super_Admin", "Admin", "Moderator"],
      required: [true, "Role is required"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

adminSchema.index({ email: 1 }, { unique: true });

adminSchema.plugin(mongoosePaginate);

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
