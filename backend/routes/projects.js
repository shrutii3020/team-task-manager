const express = require('express');
const { Project, User, ProjectMembers } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get all projects (Admins see all, Members see only their projects)
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'Admin') {
      const projects = await Project.findAll({
        include: [
          { model: User, as: 'admin', attributes: ['id', 'name'] },
          { model: User, as: 'members', attributes: ['id', 'name'] }
        ]
      });
      res.json(projects);
    } else {
      const user = await User.findByPk(req.user.id, {
        include: [
          {
            model: Project,
            as: 'projects',
            include: [
              { model: User, as: 'admin', attributes: ['id', 'name'] }
            ]
          }
        ]
      });
      res.json(user.projects);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a project (Admin only)
router.post('/', [authMiddleware, adminMiddleware], async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({ name, description, adminId: req.user.id });
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add member to project (Admin only)
router.post('/:id/members', [authMiddleware, adminMiddleware], async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await project.addMember(user);
    res.json({ message: 'Member added to project successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
