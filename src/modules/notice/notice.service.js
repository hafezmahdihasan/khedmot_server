import { StatusCodes } from "http-status-codes";
import xss from "xss";
import Notice from "./notice.model.js";
import NoticeCategory from "./noticeCategory.model.js";
import AppError from "../../utils/AppError.js";
import uploadToImageKit from "../../utils/imageKitUpload.js";
import deleteFromImageKit from "../../utils/imageKitDelete.js";
import { cacheGet, cacheSet, cacheDelPattern } from "../../config/redis.js";

class NoticeService {
  static sanitizeString(str) {
    return xss(str);
  }

  // Category methods
  static async createCategory(name, adminId) {
    const existingCategory = await NoticeCategory.findOne({
      name: name,
    });

    if (existingCategory) {
      throw new AppError(
        "Category with this English name already exists",
        StatusCodes.CONFLICT,
      );
    }

    const category = await NoticeCategory.create({
      name: this.sanitizeString(name),
      createdBy: adminId,
    });

    return category;
  }

  static async listCategories() {
    const categories = await NoticeCategory.find().sort({ createdAt: -1 });
    return categories;
  }

  static async updateCategory(id, data) {
    const category = await NoticeCategory.findById(id);

    if (!category) {
      throw new AppError("Category not found", StatusCodes.NOT_FOUND);
    }

    if (data.name) category.name = this.sanitizeString(data.name);

    await category.save();

    return category;
  }

  static async deleteCategory(id) {
    const category = await NoticeCategory.findByIdAndDelete(id);

    if (!category) {
      throw new AppError("Category not found", StatusCodes.NOT_FOUND);
    }

    return { message: "Category deleted successfully" };
  }

  // Notice methods
  static async createNotice(data, adminId, imageFile) {
    const sanitizedData = {
      title: this.sanitizeString(data.title),
      category: data.categoryId,
      tags: data.tags || [],
      content: this.sanitizeString(data.content),
      isPublished: data.isPublished !== undefined ? data.isPublished : true,
      createdBy: adminId,
    };

    if (imageFile) {
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/notices",
      });
      sanitizedData.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    const notice = await Notice.create(sanitizedData);

    await cacheDelPattern("notices:*");

    return notice;
  }

  static async getNotices({ q, category, tag, page, limit }) {
    const cacheKey = `notices:list:${q || ""}:${category || ""}:${tag || ""}:${page}:${limit}`;

    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const query = { isPublished: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category;
    }

    if (tag) {
      query.tags = tag;
    }

    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: "category",
        select: "name slug",
      },
    };

    const notices = await Notice.paginate(query, options);

    await cacheSet(cacheKey, notices, 300); // 5 minutes TTL

    return notices;
  }

  static async getNoticeBySlug(slug) {
    const cacheKey = `notices:slug:${slug}`;

    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const notice = await Notice.findOne({ slug, isPublished: true })
      .populate("category", "name slug")
      .populate("createdBy", "name");

    if (!notice) {
      throw new AppError("Notice not found", StatusCodes.NOT_FOUND);
    }

    await cacheSet(cacheKey, notice, 600); // 10 minutes TTL

    return notice;
  }

  static async getNoticeById(id) {
    const notice = await Notice.findById(id).populate("category", "name slug");

    if (!notice) {
      throw new AppError("Notice not found", StatusCodes.NOT_FOUND);
    }

    return notice;
  }
  static async updateNotice(id, data, imageFile) {
    const notice = await Notice.findById(id);

    if (!notice) {
      throw new AppError("Notice not found", StatusCodes.NOT_FOUND);
    }

    if (data.title) notice.title = this.sanitizeString(data.title);
    if (data.categoryId) notice.category = data.categoryId;
    if (data.tags) notice.tags = data.tags;
    if (data.content) notice.content = this.sanitizeString(data.content);
    if (data.isPublished !== undefined) notice.isPublished = data.isPublished;

    if (imageFile) {
      if (notice.image && notice.image.fileId) {
        await deleteFromImageKit(notice.image.fileId);
      }
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/notices",
      });
      notice.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    await notice.save();

    await cacheDelPattern("notices:*");

    return notice;
  }

  static async deleteNotice(id) {
    const notice = await Notice.findById(id);

    if (!notice) {
      throw new AppError("Notice not found", StatusCodes.NOT_FOUND);
    }

    if (notice.image && notice.image.fileId) {
      await deleteFromImageKit(notice.image.fileId);
    }

    await Notice.findByIdAndDelete(id);
    await cacheDelPattern("notices:*");

    return { message: "Notice deleted successfully" };
  }

  static async listAdminNotices({ page, limit, q, category }) {
    const query = {};

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category;
    }

    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: "category",
        select: "name slug",
      },
    };

    const notices = await Notice.paginate(query, options);

    return notices;
  }
}

export default NoticeService;
