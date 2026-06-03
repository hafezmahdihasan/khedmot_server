// src/modules/userManagement/userManagement.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import {
  acceptTeacherSchema,
  updateSubscriptionSchema,
} from "./userManagement.validator.js";
import {
  listHirersController,
  getHirerController,
  deleteHirerController,
  listTeachersController,
  getTeacherController,
  acceptTeacherController,
  updateSubscriptionController,
  deleteTeacherController,
  searchTeachersController,
} from "./userManagement.controller.js";

const router = Router();

router.use(protectAdmin);
router.use(authorizeAdmin("Super_Admin", "Admin", "Moderator"));

// Hirer routes
router.get("/hirers", listHirersController);
router.get("/hirers/:id", getHirerController);
router.delete(
  "/hirers/:id",
  authorizeAdmin("Super_Admin"),
  deleteHirerController,
);

// Teacher routes
router.get("/teachers", listTeachersController);
router.get("/teachers/search", searchTeachersController);
router.get("/teachers/:id", getTeacherController);
router.post(
  "/teachers/:id/accept",
  validate(acceptTeacherSchema),
  acceptTeacherController,
);
router.post(
  "/teachers/:id/subscription",
  validate(updateSubscriptionSchema),
  updateSubscriptionController,
);
router.delete(
  "/teachers/:id",
  authorizeAdmin("Super_Admin"),
  deleteTeacherController,
);

export default router;
