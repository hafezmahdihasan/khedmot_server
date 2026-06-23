import { StatusCodes } from "http-status-codes";
import xss from "xss";
import JobPost from "./jobPost.model.js";
import AppError from "../../utils/AppError.js";
import uploadToImageKit from "../../utils/imageKitUpload.js";
import deleteFromImageKit from "../../utils/imageKitDelete.js";
import { cacheDelPattern } from "../../config/redis.js";

class JobPostService {
  static sanitizeString(str) {
    return xss(str);
  }

  static async createJob(data, hirerId, imageFile) {
    const sanitizedData = {
      madrashaName: this.sanitizeString(data.madrashaName),
      jobDetails: this.sanitizeString(data.jobDetails),
      location: {
        area: this.sanitizeString(data.area || ""),
        thana: this.sanitizeString(data.thana || ""),
        district: this.sanitizeString(data.district),
      },
      salary: this.sanitizeString(data.salary),
      positionWanted: this.sanitizeString(data.positionWanted),
      educationRequired: this.sanitizeString(data.educationRequired),
      contactPhone: this.sanitizeString(data.contactPhone),
      teacherGender: data.teacherGender,
      hiringCount: data.hiringCount,
      postedBy: hirerId,
    };

    if (imageFile) {
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/jobs",
      });
      sanitizedData.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    const job = await JobPost.create(sanitizedData);

    await cacheDelPattern("jobs:*");

    return job;
  }

  static async getPublicJobs({ page, limit, filter = {} }) {
    const query = {
      status: "approved",
      isDeleted: false,
      ...filter,
    };

    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: "postedBy",
        select: "name email madrashaName",
      },
    };

    const jobs = await JobPost.paginate(query, options);

    return jobs;
  }

  static async getPublicJob(id) {
    const job = await JobPost.findOne({
      _id: id,
      status: "approved",
      isDeleted: false,
    }).populate("postedBy", "name email madrashaName");

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    return job;
  }

  static async updateJob(id, hirerId, data, imageFile) {
    const job = await JobPost.findOne({
      _id: id,
      postedBy: hirerId,
      isDeleted: false,
    });

    if (!job) {
      throw new AppError(
        "Job not found or not authorized",
        StatusCodes.NOT_FOUND,
      );
    }

    if (data.madrashaName)
      job.madrashaName = this.sanitizeString(data.madrashaName);
    if (data.district)
      job.location.district = this.sanitizeString(data.district);
    if (data.area !== undefined)
      job.location.area = this.sanitizeString(data.area || "");
    if (data.thana !== undefined)
      job.location.thana = this.sanitizeString(data.thana || "");
    if (data.salary) job.salary = this.sanitizeString(data.salary);
    if (data.positionWanted)
      job.positionWanted = this.sanitizeString(data.positionWanted);
    if (data.educationRequired)
      job.educationRequired = this.sanitizeString(data.educationRequired);
    if (data.contactPhone)
      job.contactPhone = this.sanitizeString(data.contactPhone);
    if (data.teacherGender) job.teacherGender = data.teacherGender;
    if (data.hiringCount) job.hiringCount = data.hiringCount;

    if (data.jobDetails) job.jobDetails = this.sanitizeString(data.jobDetails);
    if (imageFile) {
      if (job.image && job.image.fileId) {
        if (job.image.fileId !== "6a39848b5c7cd75eb8f1f9c1") {
          await deleteFromImageKit(job.image.fileId);
        }
      }
      const uploadResult = await uploadToImageKit({
        buffer: imageFile.buffer,
        fileName: imageFile.originalname,
        folder: "/jobs",
      });
      job.image = {
        url: uploadResult.url,
        fileId: uploadResult.fileId,
      };
    }

    await job.save();
    await cacheDelPattern("jobs:*");

    return job;
  }

  static async deleteJob(id, hirerId) {
    const job = await JobPost.findOne({
      _id: id,
      postedBy: hirerId,
      isDeleted: false,
    });

    if (!job) {
      throw new AppError(
        "Job not found or not authorized",
        StatusCodes.NOT_FOUND,
      );
    }

    job.isDeleted = true;

    if (job.image && job.image.fileId) {
      if (job.image.fileId !== "6a39848b5c7cd75eb8f1f9c1") {
        await deleteFromImageKit(job.image.fileId);
      }
    }

    await job.save();
    await cacheDelPattern("jobs:*");

    return { message: "Job deleted successfully" };
  }

  static async reportJob(jobId, teacherId, reason) {
    const job = await JobPost.findOne({ _id: jobId, isDeleted: false });

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    const alreadyReported = job.reports.some(
      (report) => report.reportedBy.toString() === teacherId.toString(),
    );

    if (alreadyReported) {
      throw new AppError(
        "You have already reported this job",
        StatusCodes.CONFLICT,
      );
    }

    job.reports.push({
      reportedBy: teacherId,
      reason,
    });

    await job.save();

    return { message: "Job reported successfully" };
  }

  static async getAdminJobs({ page, limit, status }) {
    const query = { isDeleted: false };
    if (status) query.status = status;

    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: "postedBy",
        select: "name email madrashaName",
      },
    };

    const jobs = await JobPost.paginate(query, options);

    return jobs;
  }

  static async getAdminJob(id) {
    const job = await JobPost.findById(id)
      .populate("postedBy", "name email madrashaName")
      .populate("reports.reportedBy", "name email");

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    return job;
  }

  static async approveJob(id, adminId) {
    const job = await JobPost.findOne({ _id: id, isDeleted: false });

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    job.status = "approved";
    job.approvedBy = adminId;
    job.approvedAt = new Date();
    await job.save();

    await cacheDelPattern("jobs:*");

    return job;
  }

  static async rejectJob(id) {
    const job = await JobPost.findOne({ _id: id, isDeleted: false });

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    job.status = "rejected";
    await job.save();

    await cacheDelPattern("jobs:*");

    return job;
  }

  static async expireJob(id) {
    const job = await JobPost.findOne({ _id: id, isDeleted: false });

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    job.status = "expired";
    await job.save();

    await cacheDelPattern("jobs:*");

    return job;
  }

  static async hardDeleteJob(id) {
    const job = await JobPost.findById(id);

    if (!job) {
      throw new AppError("Job not found", StatusCodes.NOT_FOUND);
    }

    if (job.image && job.image.fileId) {
      if (job.image.fileId !== "6a39848b5c7cd75eb8f1f9c1") {
        await deleteFromImageKit(job.image.fileId);
      }
    }

    await JobPost.findByIdAndDelete(id);
    await cacheDelPattern("jobs:*");

    return { message: "Job permanently deleted" };
  }
}

export default JobPostService;
