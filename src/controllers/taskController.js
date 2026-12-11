const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");
const handleError = require("../utils/handleError");

// Helper: admins can view every task, members only those in their own projects
const canViewProject = async (projectId, user) => {
  if (user.role === "admin") return true;
  const project = await Project.findById(projectId);
  return project?.owner?.toString() === user._id.toString();
};

// CREATE a task
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, project, assignee } = req.body;

    if (!project) {
      return res.status(400).json({ message: "Project is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({ message: "Invalid project" });
    }

    if (!(await Project.exists({ _id: project }))) {
      return res.status(404).json({ message: "Project not found" });
    }

    const task = await Task.create({ title, description, status, project, assignee });
    res.status(201).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

// READ all tasks (admin) or those in the user's own projects (member)
exports.getTasks = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== "admin") {
      const myProjects = await Project.find({ owner: req.user._id }).select("_id");
      filter = { project: { $in: myProjects.map((p) => p._id) } };
    }

    const tasks = await Task.find(filter)
      .populate("project", "name")
      .populate("assignee", "name email");

    res.status(200).json(tasks);
  } catch (error) {
    handleError(res, error);
  }
};

// READ one task by ID
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "name")
      .populate("assignee", "name email");

    if (!task) return res.status(404).json({ message: "Task not found" });

    if (!(await canViewProject(task.project?._id, req.user))) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.status(200).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

// UPDATE a task
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (req.body.title !== undefined) task.title = req.body.title;
    if (req.body.description !== undefined) task.description = req.body.description;
    if (req.body.status !== undefined) task.status = req.body.status;
    if (req.body.assignee !== undefined) task.assignee = req.body.assignee;

    await task.save();
    res.status(200).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE a task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    await task.deleteOne();
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    handleError(res, error);
  }
};
