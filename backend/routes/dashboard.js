const express = require('express');
const { Task, Project } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const taskFilter = req.user.role === 'Admin' ? {} : { assigneeId: req.user.id };

    const totalTasks = await Task.count({ where: taskFilter });
    
    const pendingTasks = await Task.count({ where: { ...taskFilter, status: 'Pending' } });
    const inProgressTasks = await Task.count({ where: { ...taskFilter, status: 'In Progress' } });
    const completedTasks = await Task.count({ where: { ...taskFilter, status: 'Completed' } });

    // Calculate overdue tasks (status != completed and deadline < now)
    const overdueTasks = await Task.count({
      where: {
        ...taskFilter,
        status: { [Op.ne]: 'Completed' },
        deadline: { [Op.lt]: new Date() }
      }
    });

    res.json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
