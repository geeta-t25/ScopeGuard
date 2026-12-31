const mongoose = require("mongoose");

const changeRequestSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    requestTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    estimatedHours: {
      type: Number,
      required: true,
      min: 1,
    },
    priority: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium",
    },
    swapFeatureName: String,
    swapFeatureHours: Number,
    swapFeaturePriority: String,
    swapFeatureStatus: String,
    swapFeatureHasDependencies: {
      type: Boolean,
      default: false,
    },
    options: {
      keepDeadline: {
        extraCharge: Number,
        additionalCost: Number,
        newRevenue: Number,
        newCost: Number,
        profit: Number,
        margin: Number,
      },
      keepBudget: {
        additionalCost: Number,
        newRevenue: Number,
        newCost: Number,
        profit: Number,
        margin: Number,
      },
      featureSwap: {
        available: Boolean,
        reason: String,
        newRevenue: Number,
        newCost: Number,
        profit: Number,
        margin: Number,
      },
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    selectedOption: {
      type: String,
      enum: ["A", "B", "C", null],
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChangeRequest", changeRequestSchema);
