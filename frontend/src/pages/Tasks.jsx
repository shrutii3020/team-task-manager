import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function Tasks() {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', deadline: '', projectId: '', assigneeId: '' });

  const fetchTasks = async () => {
    try {
      const res = await axios.get('/api/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchInitialData = async () => {
    if (user?.role === 'Admin') {
      try {
        const [projRes, usersRes] = await Promise.all([
          axios.get('/api/projects'),
          axios.get('/api/users')
        ]);
        setProjects(projRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        console.error('Failed to fetch initial data for admin');
      }
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchInitialData();
  }, [user]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tasks', newTask);
      setIsCreateModalOpen(false);
      setNewTask({ title: '', description: '', deadline: '', projectId: '', assigneeId: '' });
      fetchTasks();
    } catch (err) {
      alert('Error creating task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await axios.put(`/api/tasks/${taskId}/status`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'Pending') return 'badge badge-pending';
    if (status === 'In Progress') return 'badge badge-progress';
    if (status === 'Completed') return 'badge badge-completed';
    return 'badge';
  };

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Tasks</h2>
        {user?.role === 'Admin' && (
          <button className="btn" onClick={() => setIsCreateModalOpen(true)}>Create Task</button>
        )}
      </div>

      <div className="list-grid">
        {tasks.map(task => (
          <div key={task.id} className="item-card">
            <div className="item-title">{task.title}</div>
            <div className="item-desc">{task.description}</div>
            
            <div style={{ marginBottom: '1rem' }}>
              <span className={getStatusBadgeClass(task.status)}>{task.status}</span>
              {task.deadline && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '1rem' }}>
                  Due: {new Date(task.deadline).toLocaleDateString()}
                </span>
              )}
            </div>

            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <div><strong>Project:</strong> {task.project?.name || 'Unknown'}</div>
              <div><strong>Assignee:</strong> {task.assignee?.name || 'Unassigned'}</div>
            </div>

            <div className="item-meta">
              <label style={{ marginRight: '0.5rem', fontWeight: 500 }}>Update Status:</label>
              <select 
                className="form-control" 
                style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                value={task.status}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                disabled={user?.role === 'Member' && task.assignee?.id !== user?.id}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p>No tasks found.</p>}
      </div>

      {/* Create Task Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create New Task</h3>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  className="form-control" 
                  rows="2"
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={newTask.deadline}
                  onChange={e => setNewTask({...newTask, deadline: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Project</label>
                <select 
                  className="form-control" 
                  value={newTask.projectId}
                  onChange={e => setNewTask({...newTask, projectId: e.target.value})}
                  required
                >
                  <option value="">-- Select Project --</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Assignee</label>
                <select 
                  className="form-control" 
                  value={newTask.assigneeId}
                  onChange={e => setNewTask({...newTask, assigneeId: e.target.value})}
                  required
                >
                  <option value="">-- Select User --</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-block">Save Task</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
