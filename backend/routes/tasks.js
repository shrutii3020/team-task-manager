const express = require('express');
const { Task, Project, User } = require('../models');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get tasks (Admins see all tasks, Members see assigned tasks)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { assigneeId: req.user.id };
    
    // Allow filtering by projectId if provided
    if (req.query.projectId) {
      filter.projectId = req.query.projectId;
    }

    const tasks = await Task.findAll({
      where: filter,
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }
      ]
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create task (Admin only)
router.post('/', [authMiddleware, adminMiddleware], async (req, res) => {
  try {
    const { title, description, deadline, projectId, assigneeId } = req.body;
    const task = await Task.create({ title, description, deadline, projectId, assigneeId });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task status
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findByPk(req.params.id);
    
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Members can only update their own assigned tasks
    if (req.user.role === 'Member' && task.assigneeId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    task.status = status;
    await task.save();
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
