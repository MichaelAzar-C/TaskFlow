const express = require("express");
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect, requireAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

router.post("/", protect, requireAdmin, createTask);
router.get("/", protect, getTasks);
router.get("/:id", protect, validateObjectId, getTaskById);
router.put("/:id", protect, requireAdmin, validateObjectId, updateTask);
router.delete("/:id", protect, requireAdmin, validateObjectId, deleteTask);

module.exports = router;