const express = require("express");
const router = express.Router();

const {
  createChangeRequest,
  getChangeRequests,
  updateChangeRequestStatus,
} = require("../controllers/changeRequestController");

router.post("/", createChangeRequest);
router.get("/", getChangeRequests);
router.patch("/:id/status", updateChangeRequestStatus);

module.exports = router;
