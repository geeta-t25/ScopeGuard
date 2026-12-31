const mongoose = require("mongoose");
const Project = require("../models/Project");
const ChangeRequest = require("../models/ChangeRequest");

const calculateMargin = (profit, revenue) => {
  return revenue > 0 ? Number(((profit / revenue) * 100).toFixed(2)) : 0;
};

const getValidationMessage = (error) => {
  if (error.name === "ValidationError") {
    return Object.values(error.errors)
      .map((item) => item.message)
      .join(" ");
  }

  if (error.name === "CastError") {
    return `Invalid value for ${error.path}.`;
  }

  return null;
};

const createChangeRequest = async (req, res) => {
  try {
    const {
      projectId, requestTitle, description, estimatedHours, priority,
      swapFeatureName, swapFeatureHours, swapFeaturePriority,
      swapFeatureStatus, swapFeatureHasDependencies,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ success: false, message: "A valid project ID is required." });
    }

    if (!requestTitle || !requestTitle.trim()) {
      return res.status(400).json({ success: false, message: "Request title is required." });
    }

    const hours = Number(estimatedHours);
    if (!Number.isFinite(hours) || hours <= 0) {
      return res.status(400).json({ success: false, message: "Estimated hours must be greater than zero." });
    }

    const allowedPriorities = ["Critical", "High", "Medium", "Low"];
    const requestPriority = priority == null ? "Medium" : priority;

    if (typeof requestPriority !== "string" || !allowedPriorities.includes(requestPriority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be Critical, High, Medium, or Low.",
      });
    }

    const allowedSwapPriorities = ["Nice-to-Have", "Critical", "High", "Medium", "Low"];
    const allowedSwapStatuses = ["Not Started", "In Progress", "Completed"];

    if (swapFeatureName != null && typeof swapFeatureName !== "string") {
      return res.status(400).json({
        success: false,
        message: "Replacement feature name must be text.",
      });
    }

    if (swapFeatureHours != null &&
        (typeof swapFeatureHours !== "number" || !Number.isFinite(swapFeatureHours) || swapFeatureHours <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Replacement feature hours must be a positive number.",
      });
    }

    if (swapFeaturePriority != null &&
        (typeof swapFeaturePriority !== "string" || !allowedSwapPriorities.includes(swapFeaturePriority))) {
      return res.status(400).json({
        success: false,
        message: "Invalid replacement feature priority.",
      });
    }

    if (swapFeatureStatus != null &&
        (typeof swapFeatureStatus !== "string" || !allowedSwapStatuses.includes(swapFeatureStatus))) {
      return res.status(400).json({
        success: false,
        message: "Invalid replacement feature status.",
      });
    }

    if (swapFeatureHasDependencies !== undefined &&
        typeof swapFeatureHasDependencies !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Feature dependencies must be a Boolean value.",
      });
    }

    const normalizedSwapFeatureName =
      swapFeatureName == null ? undefined : swapFeatureName.trim();

    const hasDependencies =
      swapFeatureHasDependencies === undefined ? false : swapFeatureHasDependencies;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }

    const additionalCost = hours * project.agencyHourlyCost;
    const extraCharge = hours * project.billingRate;

    const aRevenue = project.contractBudget + extraCharge;
    const aCost = project.estimatedCost + additionalCost;
    const aProfit = aRevenue - aCost;

    const bRevenue = project.contractBudget;
    const bCost = project.estimatedCost + additionalCost;
    const bProfit = bRevenue - bCost;

    const swapHours = typeof swapFeatureHours === "number" && Number.isFinite(swapFeatureHours) ? swapFeatureHours : NaN;
    const swapEligible =
      Boolean(normalizedSwapFeatureName && normalizedSwapFeatureName.trim()) &&
      Number.isFinite(swapHours) &&
      swapHours >= hours &&
      swapFeaturePriority === "Nice-to-Have" &&
      swapFeatureStatus === "Not Started" &&
      swapFeatureHasDependencies === false;

    let swapReason = "Feature swap is eligible.";

    if (!normalizedSwapFeatureName || !normalizedSwapFeatureName.trim()) {
      swapReason = "Provide a feature to replace.";
    } else if (!Number.isFinite(swapHours) || swapHours < hours) {
      swapReason = "Replacement feature must have equal or more estimated hours.";
    } else if (swapFeaturePriority !== "Nice-to-Have") {
      swapReason = "Only Nice-to-Have features can be replaced.";
    } else if (swapFeatureStatus !== "Not Started") {
      swapReason = "Only features that have not started can be replaced.";
    } else if (swapFeatureHasDependencies !== false) {
      swapReason = "Features with dependencies cannot be replaced.";
    }

    const cRevenue = project.contractBudget;
    const cCost = project.estimatedCost;
    const cProfit = cRevenue - cCost;

    const changeRequest = await ChangeRequest.create({
      project: project._id,
      requestTitle: requestTitle.trim(),
      description,
      estimatedHours: hours,
      priority: requestPriority,
      swapFeatureName,
      swapFeatureHours: Number.isFinite(swapHours) ? swapHours : undefined,
      swapFeaturePriority,
      swapFeatureStatus,
      swapFeatureHasDependencies: hasDependencies,
      options: {
        keepDeadline: {
          extraCharge, additionalCost, newRevenue: aRevenue, newCost: aCost,
          profit: aProfit, margin: calculateMargin(aProfit, aRevenue),
        },
        keepBudget: {
          additionalCost, newRevenue: bRevenue, newCost: bCost,
          profit: bProfit, margin: calculateMargin(bProfit, bRevenue),
        },
        featureSwap: {
          available: swapEligible, reason: swapReason,
          newRevenue: cRevenue, newCost: cCost, profit: cProfit,
          margin: calculateMargin(cProfit, cRevenue),
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Change request evaluated successfully.",
      data: changeRequest,
    });
  } catch (error) {
    console.error("Create change request error:", error.message);

    const validationMessage = getValidationMessage(error);

    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to evaluate change request.",
    });
  }
};

const getChangeRequests = async (req, res) => {
  try {
    const filter = {};

    if (req.query.projectId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.projectId)) {
        return res.status(400).json({ success: false, message: "Invalid project ID." });
      }
      filter.project = req.query.projectId;
    }

    const requests = await ChangeRequest.find(filter)
      .populate("project", "projectName clientName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true, count: requests.length, data: requests,
    });
  } catch (error) {
    console.error("Get change requests error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch change requests." });
  }
};

const updateChangeRequestStatus = async (req, res) => {
  try {
    const { status, selectedOption } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid change request ID." });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected.",
      });
    }

    if (status === "Approved" && !["A", "B", "C"].includes(selectedOption)) {
      return res.status(400).json({
        success: false,
        message: "Select Option A, B, or C before approval.",
      });
    }

    const request = await ChangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: "Change request not found." });
    }

    if (status === "Approved" && selectedOption === "C" && !request.options.featureSwap.available) {
      return res.status(400).json({
        success: false,
        message: "Option C is not available for this request.",
      });
    }

    const updatedRequest = await ChangeRequest.findOneAndUpdate(
      { _id: req.params.id, status: "Pending" },
      {
        $set: {
          status,
          selectedOption: status === "Approved" ? selectedOption : null,
        },
      },
      { new: true, runValidators: true }
    );

    if (!updatedRequest) {
      const currentRequest = await ChangeRequest.findById(req.params.id);

      if (!currentRequest) {
        return res.status(404).json({
          success: false,
          message: "Change request not found.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "This request has already been processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: status === "Approved"
        ? `Change request approved with Option ${selectedOption}.`
        : "Change request rejected successfully.",
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Update change request status error:", error.message);

    const validationMessage = getValidationMessage(error);

    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update change request status.",
    });
  }
};

module.exports = {
  createChangeRequest,
  getChangeRequests,
  updateChangeRequestStatus,
};
