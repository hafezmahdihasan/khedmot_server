// src/modules/successStory/successStory.service.js
import { StatusCodes } from "http-status-codes";
import xss from "xss";
import SuccessStory from "./successStory.model.js";
import AppError from "../../utils/AppError.js";
import uploadToImageKit from "../../utils/imageKitUpload.js";
import deleteFromImageKit from "../../utils/imageKitDelete.js";
import { cacheGet, cacheSet, cacheDelPattern } from "../../config/redis.js";

class SuccessStoryService {
  static sanitizeString(str) {
    return xss(str);
  }

  static async createStory(data, teacherId, imageFile) {
    const existingStory = await SuccessStory.findOne({ user: teacherId });

    if (existingStory) {
      throw new AppError(
        "You have already submitted a success story",
        StatusCodes.CONFLICT,
      );
    }

    const sanitizedData = {
      user: teacherId,
      userName: this.sanitizeString(data.userName),
      currentPosition: this.sanitizeString(data.currentPosition),
      jobTitle: this.sanitizeString(data.jobTitle),
      jobLocation: this.sanitizeString(data.jobLocation),
      message: this.sanitizeString(data.message),
    };

    if (imageFile) {
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/stories",
      });
      sanitizedData.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    const story = await SuccessStory.create(sanitizedData);

    return story;
  }

  static async getPublicStories({ page, limit }) {
    const cacheKey = `stories:public:${page}:${limit}`;

    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const query = { status: "approved" };
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
    };

    const stories = await SuccessStory.paginate(query, options);

    await cacheSet(cacheKey, stories, 300); // 5 minutes TTL

    return stories;
  }

  static async getPublicStory(id) {
    const story = await SuccessStory.findOne({
      _id: id,
      status: "approved",
    });

    if (!story) {
      throw new AppError("Story not found", StatusCodes.NOT_FOUND);
    }

    return story;
  }

  static async updateStory(id, teacherId, data, imageFile) {
    const story = await SuccessStory.findOne({ _id: id, user: teacherId });

    if (!story) {
      throw new AppError(
        "Story not found or not authorized",
        StatusCodes.NOT_FOUND,
      );
    }

    if (data.userName) story.userName = this.sanitizeString(data.userName);
    if (data.currentPosition)
      story.currentPosition = this.sanitizeString(data.currentPosition);
    if (data.jobTitle) story.jobTitle = this.sanitizeString(data.jobTitle);
    if (data.jobLocation)
      story.jobLocation = this.sanitizeString(data.jobLocation);
    if (data.message) story.message = this.sanitizeString(data.message);

    if (imageFile) {
      if (story.image && story.image.fileId) {
        await deleteFromImageKit(story.image.fileId);
      }
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/stories",
      });
      story.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    story.status = "pending"; // Reset status on update
    await story.save();

    await cacheDelPattern("stories:*");

    return story;
  }

  static async deleteStory(id, teacherId) {
    const story = await SuccessStory.findOne({ _id: id, user: teacherId });

    if (!story) {
      throw new AppError(
        "Story not found or not authorized",
        StatusCodes.NOT_FOUND,
      );
    }

    if (story.image && story.image.fileId) {
      await deleteFromImageKit(story.image.fileId);
    }

    await SuccessStory.findByIdAndDelete(id);
    await cacheDelPattern("stories:*");

    return { message: "Story deleted successfully" };
  }

  static async getAdminStories({ page, limit, status }) {
    const query = {};
    if (status) query.status = status;

    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: "user",
        select: "name email",
      },
    };

    const stories = await SuccessStory.paginate(query, options);

    return stories;
  }

  static async approveStory(id, adminId) {
    const story = await SuccessStory.findById(id);

    if (!story) {
      throw new AppError("Story not found", StatusCodes.NOT_FOUND);
    }

    story.status = "approved";
    story.approvedBy = adminId;
    story.approvedAt = new Date();
    await story.save();

    await cacheDelPattern("stories:*");

    return story;
  }

  static async adminDeleteStory(id) {
    const story = await SuccessStory.findById(id);

    if (!story) {
      throw new AppError("Story not found", StatusCodes.NOT_FOUND);
    }

    if (story.image && story.image.fileId) {
      await deleteFromImageKit(story.image.fileId);
    }

    await SuccessStory.findByIdAndDelete(id);
    await cacheDelPattern("stories:*");

    return { message: "Story deleted successfully" };
  }
}

export default SuccessStoryService;
