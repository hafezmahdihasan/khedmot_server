// src/modules/userManagement/userManagement.controller.js
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import UserManagementService from "./userManagement.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

const listHirersController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);

  const hirers = await UserManagementService.listHirers({ page, limit });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Hirers fetched successfully",
    data: hirers,
  });
});

const getHirerController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const hirer = await UserManagementService.getHirer(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Hirer fetched successfully",
    data: { hirer },
  });
});

const deleteHirerController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await UserManagementService.deleteHirer(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const listTeachersController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const { status } = req.query;

  const teachers = await UserManagementService.listTeachers({
    page,
    limit,
    status,
  });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Teachers fetched successfully",
    data: teachers,
  });
});

const getTeacherController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const teacher = await UserManagementService.getTeacher(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Teacher fetched successfully",
    data: { teacher },
  });
});

const acceptTeacherController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { subscriptionDays } = req.body;

  const result = await UserManagementService.acceptTeacher(
    id,
    subscriptionDays,
    req.admin._id,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
    data: { subscriptionEnd: result.subscriptionEnd },
  });
});

const updateSubscriptionController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { addDays } = req.body;

  const result = await UserManagementService.updateSubscription(
    id,
    addDays,
    req.admin._id,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
    data: { subscriptionEnd: result.subscriptionEnd },
  });
});

const deleteTeacherController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await UserManagementService.deleteTeacher(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const searchTeachersController = asyncHandler(async (req, res) => {
  const { q } = req.query;

  const teachers = await UserManagementService.searchTeachers(q);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Search results fetched successfully",
    data: { teachers },
  });
});

export {
  listHirersController,
  getHirerController,
  deleteHirerController,
  listTeachersController,
  getTeacherController,
  acceptTeacherController,
  updateSubscriptionController,
  deleteTeacherController,
  searchTeachersController,
};
