import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    slug: {
      type: String,
      unique: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NoticeCategory",
      required: [true, "Category is required"],
    },
    tags: [String],
    image: {
      url: { type: String, default: null },
      fileId: { type: String, default: null },
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    isPublished: {
      type: Boolean,
      default: true,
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

noticeSchema.pre("save", async function (next) {
  if (this.isNew || this.isModified("title")) {
    let baseSlug = slugify(this.title.en, { lower: true, strict: true });
    let slug = baseSlug;

    const existingNotice = await Notice.findOne({
      slug,
      _id: { $ne: this._id },
    });
    if (existingNotice) {
      slug = `${baseSlug}-${uuidv4().substring(0, 8)}`;
    }

    this.slug = slug;
  }
  next();
});

noticeSchema.index({ slug: 1 }, { unique: true });
noticeSchema.index({ category: 1 });

noticeSchema.plugin(mongoosePaginate);

const Notice = mongoose.model("Notice", noticeSchema);

export default Notice;
