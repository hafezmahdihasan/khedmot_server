// src/modules/successStory/successStory.controller.js
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import SuccessStoryService from "./successStory.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

const createStoryController = asyncHandler(async (req, res) => {
  const imageFile = req.file;

  const story = await SuccessStoryService.createStory(
    req.body,
    req.teacher._id,
    imageFile,
  );

  return res.status(StatusCodes.CREATED).json({
    success: true,
    message:
      "Story submitted successfully. It will be visible after admin approval.",
    data: { story },
  });
});

const getPublicStoriesController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);

  const stories = await SuccessStoryService.getPublicStories({ page, limit });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Stories fetched successfully",
    data: stories,
  });
});

const getPublicStoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const story = await SuccessStoryService.getPublicStory(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Story fetched successfully",
    data: { story },
  });
});

const updateStoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const imageFile = req.file;

  const story = await SuccessStoryService.updateStory(
    id,
    req.teacher._id,
    req.body,
    imageFile,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Story updated successfully. It will need to be re-approved.",
    data: { story },
  });
});

const deleteStoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await SuccessStoryService.deleteStory(id, req.teacher._id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const getAdminStoriesController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const { status } = req.query;

  const stories = await SuccessStoryService.getAdminStories({
    page,
    limit,
    status,
  });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Stories fetched successfully",
    data: stories,
  });
});

const approveStoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const story = await SuccessStoryService.approveStory(id, req.admin._id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Story approved successfully",
    data: { story },
  });
});

const adminDeleteStoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await SuccessStoryService.adminDeleteStory(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

export {
  createStoryController,
  getPublicStoriesController,
  getPublicStoryController,
  updateStoryController,
  deleteStoryController,
  getAdminStoriesController,
  approveStoryController,
  adminDeleteStoryController,
};
