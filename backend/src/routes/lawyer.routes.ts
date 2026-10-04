import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  getAllLawyer,
  getLawyerAllData,
  getLawyerProfile,
  updateLawyerProfile,
} from "../controllers/lawyer.controller.js";
import authorize from "../middleware/role.middleware.js";

const router = Router();

router.get("/", getAllLawyer);
router.get("/me", authMiddleware, authorize("LAWYER"), getLawyerProfile);
router.patch("/me", authMiddleware, authorize("LAWYER"), updateLawyerProfile);
router.get("/:id", getLawyerAllData);

export default router;
