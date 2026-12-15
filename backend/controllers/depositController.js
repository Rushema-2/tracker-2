import Deposit from "../models/Deposit.js";
import Goal from "../models/Goal.js";

// Create a deposit
const createDeposit = async (req, res) => {
  try {
    const { amount, note } = req.body;
    const { goalId } = req.params;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Please provide a valid deposit amount"
      });
    }

    const goal = await Goal.findOne({
      _id: goalId,
      user: req.user
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    if (goal.totalSaved >= goal.targetAmount) {
      return res.status(400).json({
        message: "This goal is already completed"
      });
    }

    if (Number(amount) > goal.targetAmount - goal.totalSaved) {
      return res.status(400).json({
        message: "Deposit exceeds the remaining target amount"
      });
    }

    const deposit = await Deposit.create({
      user: req.user,
      goal: goalId,
      amount: Number(amount),
      note
    });

    goal.totalSaved += Number(amount);
    await goal.save();

    res.status(201).json({
      message: "Deposit added successfully",
      deposit,
      goal
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get deposit history
const getDeposits = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.goalId,
      user: req.user
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    const deposits = await Deposit.find({
      goal: req.params.goalId,
      user: req.user
    }).sort({ createdAt: -1 });

    res.status(200).json(deposits);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get all deposits for the logged-in user

const getAllDeposits = async (req, res) => {
  try {
    const deposits = await Deposit.find({
      user: req.user
    })
      .populate("goal", "name targetAmount totalSaved")
      .sort({ createdAt: -1 });

    res.status(200).json(deposits);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


const depositController = {
  createDeposit,
  getDeposits,
 getAllDeposits
};

export default depositController;
