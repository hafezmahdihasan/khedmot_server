import JobPost from "./jobPost.model.js";
import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import asyncHandler from "../../utils/asyncHandler.js";
import JobPostService from "./jobPost.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";
import AppError from "../../utils/AppError.js";

const shapeJobForResponse = (job, teacher) => {
  const isSubscribed =
    teacher &&
    teacher.isAccepted &&
    dayjs().isBefore(dayjs(teacher.subscriptionEnd));

  if (isSubscribed) {
    return job;
  }

  // Limited data for non-subscribed users
  return {
    _id: job._id,
    madrashaName: job.madrashaName,
    location: {
      district: job.location.district,
    },
    positionWanted: job.positionWanted,
    educationRequired: job.educationRequired,
    teacherGender: job.teacherGender,
    hiringCount: job.hiringCount,
    image: job.image,
    postedBy: job.postedBy
      ? {
          _id: job.postedBy._id,
          name: job.postedBy.name,
        }
      : null,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
};

const createJobController = asyncHandler(async (req, res) => {
  const imageFile = req.file;

  const job = await JobPostService.createJob(
    req.body,
    req.hirer._id,
    imageFile,
  );

  return res.status(StatusCodes.CREATED).json({
    success: true,
    message:
      "Job posted successfully. It will be visible after admin approval.",
    data: { job },
  });
});

const getPublicJobsController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const filter = {};

  if (req.query.gender) {
    filter.teacherGender = req.query.gender;
  }

  const jobs = await JobPostService.getPublicJobs({ page, limit, filter });

  const shapedDocs = jobs.docs.map((job) =>
    shapeJobForResponse(job, req.teacher),
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Jobs fetched successfully",
    data: {
      docs: shapedDocs,
      totalDocs: jobs.totalDocs,
      totalPages: jobs.totalPages,
      page: jobs.page,
    },
  });
});

const getPublicJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await JobPostService.getPublicJob(id);

  const shapedJob = shapeJobForResponse(job, req.teacher);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job fetched successfully",
    data: { job: shapedJob },
  });
});

const getMyJobsController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const hirerId = req.hirer._id;

  const options = {
    page,
    limit,
    sort: { createdAt: -1 },
  };

  const jobs = await JobPost.paginate(
    { postedBy: hirerId, isDeleted: false },
    options,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "My jobs fetched successfully",
    data: {
      docs: jobs.docs,
      totalDocs: jobs.totalDocs,
      totalPages: jobs.totalPages,
      page: jobs.page,
    },
  });
});

const getMySingleJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const hirerId = req.hirer._id;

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

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job fetched successfully",
    data: { job },
  });
});

const updateJobController = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const imageFile = req.file;

    const job = await JobPostService.updateJob(
      id,
      req.hirer._id,
      req.body,
      imageFile,
    );

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Job updated successfully",
      data: { job },
    });
  } catch (error) {
    console.log(error);
    throw new AppError(error.message, StatusCodes.INTERNAL_SERVER_ERROR);
  }
});

const deleteJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await JobPostService.deleteJob(id, req.hirer._id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const reportJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const result = await JobPostService.reportJob(id, req.teacher._id, reason);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const getAdminJobsController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const { status } = req.query;

  const jobs = await JobPostService.getAdminJobs({ page, limit, status });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Jobs fetched successfully",
    data: jobs,
  });
});

const getAdminJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await JobPostService.getAdminJob(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job fetched successfully",
    data: { job },
  });
});

const approveJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await JobPostService.approveJob(id, req.admin._id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job approved successfully",
    data: { job },
  });
});

const rejectJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await JobPostService.rejectJob(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job rejected successfully",
    data: { job },
  });
});

const expireJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await JobPostService.expireJob(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job marked as expired",
    data: { job },
  });
});

const hardDeleteJobController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await JobPostService.hardDeleteJob(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

export {
  createJobController,
  getPublicJobsController,
  getPublicJobController,
  updateJobController,
  deleteJobController,
  reportJobController,
  getAdminJobsController,
  getAdminJobController,
  approveJobController,
  rejectJobController,
  expireJobController,
  hardDeleteJobController,
  getMyJobsController,
  getMySingleJobController,
};
