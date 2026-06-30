import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import AdminManagementService from "./adminManagement.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

const createAdminController = asyncHandler(async (req, res, ) => {
  const { name, email, role } = req.body;

  const admin = await AdminManagementService.createAdmin({
    name,
    email,
    role,
    createdBy: req.admin._id,
  });

  return res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Admin created successfully",
    data: admin,
  });
});

const listAdminsController = asyncHandler(async (req, res, ) => {
  const { page, limit } = getPaginateOptions(req.query);

  const admins = await AdminManagementService.listAdmins({ page, limit });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Admins fetched successfully",
    data: admins,
  });
});

const deactivateAdminController = asyncHandler(async (req, res, ) => {
  const { id } = req.params;

  const result = await AdminManagementService.deactivateAdmin(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const deleteAdminController = asyncHandler(async (req, res, ) => {
  const { id } = req.params;

  const result = await AdminManagementService.deleteAdmin(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

export {
  createAdminController,
  listAdminsController,
  deactivateAdminController,
  deleteAdminController,
};
