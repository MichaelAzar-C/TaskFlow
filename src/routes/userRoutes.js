const express = require("express");
const router = express.Router();
const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect, requireAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

// Every user-management route is admin only
router.use(protect, requireAdmin);

router.post("/", createUser);
router.get("/", getUsers);
router.get("/:id", validateObjectId, getUserById);
router.put("/:id", validateObjectId, updateUser);
router.delete("/:id", validateObjectId, deleteUser);

module.exports = router;
