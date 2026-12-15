import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    targetAmount: {
      type: Number,
      required: true,
      min: 0.01
    },

    deadline: {
      type: Date,
      required: true
    },

    totalSaved: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

const Goal = mongoose.model("Goal", goalSchema);

export default Goal;
