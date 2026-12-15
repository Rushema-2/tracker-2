import express from "express";
import protect from "../middleware/authMiddleware.js";
import goalController from "../controllers/goalController.js";

const router = express.Router();

router.route("/")
  .post(protect, goalController.createGoal)
  .get(protect, goalController.getGoals);

router.route("/:id")
  .put(protect, goalController.updateGoal)
  .delete(protect, goalController.deleteGoal);

export default router;
