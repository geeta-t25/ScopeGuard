
const express = require("express");
const router = express.Router();

const {
  createProject,
  getProjects,
} = require("../controllers/projectController");

// POST: Create a new project
router.post("/", createProject);

// GET: Get all projects
router.get("/", getProjects);

module.exports = router;
