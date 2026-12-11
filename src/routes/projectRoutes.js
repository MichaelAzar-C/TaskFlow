const express = require("express");
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect, requireAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

router.post("/", protect, requireAdmin, createProject);
router.get("/", protect, getProjects);
router.get("/:id", protect, validateObjectId, getProjectById);
router.put("/:id", protect, requireAdmin, validateObjectId, updateProject);
router.delete("/:id", protect, requireAdmin, validateObjectId, deleteProject);

module.exports = router;