import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import {
  protectHirer,
  protectTeacher,
  protectAdmin,
  optionalTeacher,
} from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import { upload } from "../../middlewares/upload.js";
import { verifyRecaptchaMiddleware } from "../../middlewares/recaptcha.js";
import {
  createJobSchema,
  updateJobSchema,
  reportJobSchema,
} from "./jobPost.validator.js";
import {
  createJobController,
  getPublicJobsController,
  getPublicJobController,
  getMyJobsController,
  getMySingleJobController,
  updateJobController,
  deleteJobController,
  reportJobController,
  getAdminJobsController,
  getAdminJobController,
  approveJobController,
  rejectJobController,
  expireJobController,
  hardDeleteJobController,
} from "./jobPost.controller.js";

const publicRouter = Router();
const adminRouter = Router();
const hirerJobRouter = Router();

// Public routes
publicRouter.get("/", optionalTeacher, getPublicJobsController);
publicRouter.get("/:id", optionalTeacher, getPublicJobController);

// Hirer routes (for managing own jobs)
hirerJobRouter.get("/me", protectHirer, getMyJobsController);
hirerJobRouter.get("/me/:id", protectHirer, getMySingleJobController);
hirerJobRouter.post(
  "/",
  protectHirer,
  upload.single("image"),
  validate(createJobSchema),
  verifyRecaptchaMiddleware,
  createJobController,
);

hirerJobRouter.put(
  "/:id",
  protectHirer,
  upload.single("image"),
  validate(updateJobSchema),
  updateJobController,
);

hirerJobRouter.delete("/:id", protectHirer, deleteJobController);

// Report route
publicRouter.post(
  "/:id/report",
  protectTeacher,
  validate(reportJobSchema),
  reportJobController,
);

// Admin routes
adminRouter.get(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getAdminJobsController,
);
adminRouter.get(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getAdminJobController,
);
adminRouter.patch(
  "/:id/approve",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  approveJobController,
);
adminRouter.patch(
  "/:id/reject",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  rejectJobController,
);
adminRouter.patch(
  "/:id/expire",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  expireJobController,
);
adminRouter.delete(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin"),
  hardDeleteJobController,
);

export {
  publicRouter as jobPostPublicRouter,
  adminRouter as jobPostAdminRouter,
  hirerJobRouter,
};
