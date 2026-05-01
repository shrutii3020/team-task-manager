const sequelize = require('../database');
const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');

// Relationships
// User - Project (Many-to-Many for members)
const ProjectMembers = sequelize.define('ProjectMembers', {});
User.belongsToMany(Project, { through: ProjectMembers, as: 'projects' });
Project.belongsToMany(User, { through: ProjectMembers, as: 'members' });

// Admin for a project (One-to-Many)
Project.belongsTo(User, { as: 'admin', foreignKey: 'adminId' });
User.hasMany(Project, { as: 'ownedProjects', foreignKey: 'adminId' });

// Project - Task (One-to-Many)
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// Task - Assignee (User)
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });

module.exports = {
  sequelize,
  User,
  Project,
  Task,
  ProjectMembers
};
