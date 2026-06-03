// src/modules/adminManagement/adminManagement.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import { createAdminSchema } from "./adminManagement.validator.js";
import {
  createAdminController,
  listAdminsController,
  deactivateAdminController,
  deleteAdminController,
} from "./adminManagement.controller.js";

const router = Router();

router.use(protectAdmin);
router.use(authorizeAdmin("Super_Admin"));

router.post("/", validate(createAdminSchema), createAdminController);
router.get("/", listAdminsController);
router.patch("/:id/deactivate", deactivateAdminController);
router.delete("/:id", deleteAdminController);

export default router;
