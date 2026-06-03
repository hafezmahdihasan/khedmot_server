import mongoose from "mongoose";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";

const noticeCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
    },
    slug: {
      type: String,
      unique: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

noticeCategorySchema.pre("save", async function (next) {
  if (this.isNew || this.isModified("name.en")) {
    let baseSlug = slugify(this.name.en, { lower: true, strict: true });
    let slug = baseSlug;

    const existingCategory = await NoticeCategory.findOne({
      slug,
      _id: { $ne: this._id },
    });
    if (existingCategory) {
      slug = `${baseSlug}-${uuidv4().substring(0, 8)}`;
    }

    this.slug = slug;
  }
  next();
});

const NoticeCategory = mongoose.model("NoticeCategory", noticeCategorySchema);

export default NoticeCategory;
