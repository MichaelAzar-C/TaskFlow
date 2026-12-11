const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const mongoose = require("mongoose");
const handleError = require("../utils/handleError");

// Helper: admins can view every project, members only their own
const canView = (project, user) =>
  user.role === "admin" || project.owner?.toString() === user._id.toString();

// Helper: is this the ID of an existing user?
const userExists = async (id) =>
  mongoose.Types.ObjectId.isValid(id) && Boolean(await User.exists({ _id: id }));

// CREATE a project
exports.createProject = async (req, res) => {
  try {
    // Admin-only route: the admin may create a project for another user
    const owner = req.body.owner || req.user._id;
    if (req.body.owner && !(await userExists(owner))) {
      return res.status(400).json({ message: "Invalid owner" });
    }

    const project = await Project.create({
      name: req.body.name,
      description: req.body.description,
      owner,
    });
    res.status(201).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// READ all projects (admin) or the logged-in user's own (member)
exports.getProjects = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
    const projects = await Project.find(filter);
    res.status(200).json(projects);
  } catch (error) {
    handleError(res, error);
  }
};

// READ one project by ID
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!canView(project, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.status(200).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// UPDATE a project
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (req.body.owner !== undefined) {
      if (!(await userExists(req.body.owner))) {
        return res.status(400).json({ message: "Invalid owner" });
      }
      project.owner = req.body.owner;
    }
    if (req.body.name !== undefined) project.name = req.body.name;
    if (req.body.description !== undefined) project.description = req.body.description;

    await project.save();
    res.status(200).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE a project, together with every task inside it
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Tasks first, so a failure part-way never leaves orphaned tasks behind
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.status(200).json({ message: "Project deleted" });
  } catch (error) {
    handleError(res, error);
  }
};
