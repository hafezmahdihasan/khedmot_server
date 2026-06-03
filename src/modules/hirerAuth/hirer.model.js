import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const hirerSchema = new mongoose.Schema(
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
    madrashaName: {
      type: String,
      required: [true, "Madrasha name is required"],
      trim: true,
    },
    professionalPosition: {
      type: String,
      required: [true, "Professional position is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lang: {
      type: String,
      enum: ["en", "bn"],
      default: "bn",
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
  },
  {
    timestamps: true,
  },
);

hirerSchema.index({ email: 1 }, { unique: true });

hirerSchema.plugin(mongoosePaginate);

const Hirer = mongoose.model("Hirer", hirerSchema);

export default Hirer;
