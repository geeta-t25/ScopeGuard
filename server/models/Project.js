
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      maxlength: 100,
    },

    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
      maxlength: 100,
    },

    contractBudget: {
      type: Number,
      required: [true, "Contract budget is required"],
      min: 0,
    },

    estimatedCost: {
      type: Number,
      required: [true, "Estimated project cost is required"],
      min: 0,
    },

    billingRate: {
      type: Number,
      required: [true, "Billing rate is required"],
      min: 0,
    },

    agencyHourlyCost: {
      type: Number,
      required: [true, "Agency hourly cost is required"],
      min: 0,
    },

    deadline: {
      type: Date,
      required: [true, "Project deadline is required"],
    },

    status: {
      type: String,
      enum: ["Planning", "In Progress", "Completed", "On Hold"],
      default: "Planning",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);
