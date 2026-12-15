import Goal from "../models/Goal.js";
import Deposit from "../models/Deposit.js";


// Create a new goal
const createGoal = async (req, res) => {
  try {
    const { name, targetAmount, deadline } = req.body;

    if (!name || !targetAmount || !deadline) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    if (Number(targetAmount) <= 0) {
      return res.status(400).json({
        message: "Target amount must be greater than zero"
      });
    }

    const goal = await Goal.create({
      user: req.user,
      name,
      targetAmount: Number(targetAmount),
      deadline
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get all goals
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({
      user: req.user
    }).sort({ deadline: 1 });

    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Update a goal
const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    const { name, targetAmount, deadline } = req.body;

    if (name !== undefined) {
      goal.name = name;
    }

    if (targetAmount !== undefined) {
      if (Number(targetAmount) <= 0) {
        return res.status(400).json({
          message: "Target amount must be greater than zero"
        });
      }

      goal.targetAmount = Number(targetAmount);
    }

    if (deadline !== undefined) {
      goal.deadline = deadline;
    }

    const updatedGoal = await goal.save();

    res.status(200).json(updatedGoal);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Delete a goal and its deposits
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    // Delete all deposits belonging to this goal
    await Deposit.deleteMany({
      goal: goal._id,
      user: req.user
    });

    // Delete the goal
    await goal.deleteOne();

    res.status(200).json({
      message: "Goal and its deposits deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
const goalController = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
};

export default goalController;
