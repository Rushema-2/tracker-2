import express from "express";
import protect from "../middleware/authMiddleware.js";
import depositController from "../controllers/depositController.js";

const router = express.Router();

router.post("/:goalId", protect, depositController.createDeposit);
router.get("/:goalId", protect, depositController.getDeposits);
router.get("/", protect, depositController.getAllDeposits);

export default router;
