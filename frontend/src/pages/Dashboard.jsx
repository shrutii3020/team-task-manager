import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (!stats) return <div>Error loading stats.</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard Overview</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Total Tasks</div>
          <div className="stat-value">{stats.totalTasks}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title" style={{ color: 'var(--warning)' }}>Pending Tasks</div>
          <div className="stat-value">{stats.pendingTasks}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title" style={{ color: 'var(--primary-color)' }}>In Progress</div>
          <div className="stat-value">{stats.inProgressTasks}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title" style={{ color: 'var(--success)' }}>Completed Tasks</div>
          <div className="stat-value">{stats.completedTasks}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="stat-title" style={{ color: 'var(--danger)' }}>Overdue Tasks</div>
          <div className="stat-value">{stats.overdueTasks}</div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
