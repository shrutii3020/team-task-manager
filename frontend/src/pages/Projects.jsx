import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function Projects() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  
  const [users, setUsers] = useState([]);
  const [selectedProjectForMember, setSelectedProjectForMember] = useState(null);
  const [newMemberId, setNewMemberId] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/api/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchProjects();
    if (user?.role === 'Admin') {
      fetchUsers();
    }
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/projects', newProject);
      setIsCreateModalOpen(false);
      setNewProject({ name: '', description: '' });
      fetchProjects();
    } catch (err) {
      alert('Error creating project');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberId) return;
    try {
      await axios.post(`/api/projects/${selectedProjectForMember}/members`, {
        userId: newMemberId
      });
      setSelectedProjectForMember(null);
      setNewMemberId('');
      fetchProjects();
      alert('Member added successfully!');
    } catch (err) {
      alert('Error adding member');
    }
  };

  if (loading) return <div>Loading projects...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Projects</h2>
        {user?.role === 'Admin' && (
          <button className="btn" onClick={() => setIsCreateModalOpen(true)}>Create Project</button>
        )}
      </div>

      <div className="list-grid">
        {projects.map(project => (
          <div key={project.id} className="item-card">
            <div className="item-title">{project.name}</div>
            <div className="item-desc">{project.description || 'No description provided'}</div>
            
            {user?.role === 'Admin' && (
              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Members ({project.members?.length || 0})</p>
                <button 
                  className="btn" 
                  style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                  onClick={() => setSelectedProjectForMember(project.id)}
                >
                  Add Member
                </button>
              </div>
            )}
          </div>
        ))}
        {projects.length === 0 && <p>No projects found.</p>}
      </div>

      {/* Create Project Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create New Project</h3>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newProject.name}
                  onChange={e => setNewProject({...newProject, name: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  className="form-control" 
                  rows="3"
                  value={newProject.description}
                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                ></textarea>
              </div>
              <button type="submit" className="btn btn-block">Save Project</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {selectedProjectForMember && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add Member to Project</h3>
              <button className="close-btn" onClick={() => setSelectedProjectForMember(null)}>&times;</button>
            </div>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label>Select User</label>
                <select 
                  className="form-control" 
                  value={newMemberId}
                  onChange={e => setNewMemberId(e.target.value)}
                  required
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-block">Add Member</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
