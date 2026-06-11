// src/modules/notice/notice.controller.js
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import NoticeService from "./notice.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

// Category controllers
const createCategoryController = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const category = await NoticeService.createCategory(name, req.admin._id);

  return res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Category created successfully",
    data: { category },
  });
});

const listCategoriesController = asyncHandler(async (req, res) => {
  const categories = await NoticeService.listCategories();

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Categories fetched successfully",
    data: { categories },
  });
});

const updateCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const category = await NoticeService.updateCategory(id, req.body);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Category updated successfully",
    data: { category },
  });
});

const deleteCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await NoticeService.deleteCategory(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

// Notice controllers
const createNoticeController = asyncHandler(async (req, res) => {
  try {
    const imageFile = req.file;

    const notice = await NoticeService.createNotice(
      req.body,
      req.admin._id,
      imageFile,
    );

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Notice created successfully",
      data: { notice },
    });
  } catch (err) {
    console.error(err);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to create notice",
    });
  }
});

const getNoticesController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const { q, category, tag } = req.query;

  const notices = await NoticeService.getNotices({
    q,
    category,
    tag,
    page,
    limit,
  });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Notices fetched successfully",
    data: notices,
  });
});

const getNoticeBySlugController = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const notice = await NoticeService.getNoticeBySlug(slug);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Notice fetched successfully",
    data: { notice },
  });
});
const getNoticeByIdController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const notice = await NoticeService.getNoticeById(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Notice fetched successfully",
    data: { notice },
  });
});

const updateNoticeController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const imageFile = req.file;

  const notice = await NoticeService.updateNotice(id, req.body, imageFile);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Notice updated successfully",
    data: { notice },
  });
});

const deleteNoticeController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await NoticeService.deleteNotice(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const listAdminNoticesController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const { q, category } = req.query;

  const notices = await NoticeService.listAdminNotices({
    page,
    limit,
    q,
    category,
  });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Notices fetched successfully",
    data: notices,
  });
});

export {
  createCategoryController,
  listCategoriesController,
  updateCategoryController,
  deleteCategoryController,
  createNoticeController,
  getNoticesController,
  getNoticeBySlugController,
  updateNoticeController,
  deleteNoticeController,
  listAdminNoticesController,
  getNoticeByIdController,
};
