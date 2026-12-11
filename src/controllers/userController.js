const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const handleError = require("../utils/handleError");

// Never send the password hash back
const toPublic = ({ _id, name, email, role, createdAt }) => ({
  _id,
  name,
  email,
  role,
  createdAt,
});

const isSelf = (user, req) => user._id.toString() === req.user._id.toString();

// CREATE a user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });
    res.status(201).json(toPublic(user));
  } catch (error) {
    handleError(res, error);
  }
};

// READ all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort("name");
    res.status(200).json(users.map(toPublic));
  } catch (error) {
    handleError(res, error);
  }
};

// READ one user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(toPublic(user));
  } catch (error) {
    handleError(res, error);
  }
};

// UPDATE a user
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, email, password, role } = req.body;

    // Stops the last admin from locking everyone out
    if (role !== undefined && role !== "admin" && isSelf(user, req)) {
      return res.status(400).json({ message: "You cannot remove your own admin role" });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (password) user.password = password; // hashed by the model on save

    await user.save();
    res.status(200).json(toPublic(user));
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE a user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (isSelf(user, req)) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    // Don't silently destroy work: projects must be reassigned or deleted first
    if (await Project.exists({ owner: user._id })) {
      return res
        .status(409)
        .json({ message: "This user still owns projects. Reassign or delete them first." });
    }

    await Task.updateMany({ assignee: user._id }, { $unset: { assignee: 1 } });
    await user.deleteOne();
    res.status(200).json({ message: "User deleted" });
  } catch (error) {
    handleError(res, error);
  }
};
