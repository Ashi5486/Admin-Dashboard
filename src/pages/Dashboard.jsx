import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, projectAPI, taskAPI } from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    projectCount: 0,
    taskCount: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, projectsRes, tasksRes] = await Promise.all([
        userAPI.getStats(),
        projectAPI.getAll(),
        taskAPI.getAll(),
      ]);

      setStats(statsRes.data);
      setRecentProjects(projectsRes.data.slice(0, 5));
      setRecentTasks(tasksRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">Loading...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Welcome back, {user?.name}!</h1>
          <p>Here's what's happening with your projects today.</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#667eea' }}>
              <span>📊</span>
            </div>
            <div className="stat-content">
              <h3>{stats.projectCount}</h3>
              <p>Projects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#764ba2' }}>
              <span>✓</span>
            </div>
            <div className="stat-content">
              <h3>{stats.taskCount}</h3>
              <p>Tasks</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f59e0b' }}>
              <span>👤</span>
            </div>
            <div className="stat-content">
              <h3>{user?.role}</h3>
              <p>Role</p>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Projects</h2>
              <Link to="/projects" className="view-all-link">View All</Link>
            </div>
            
            {recentProjects.length === 0 ? (
              <div className="empty-state">
                <p>No projects yet</p>
                {user?.role === 'admin' && (
                  <Link to="/projects" className="btn-primary">Create Project</Link>
                )}
              </div>
            ) : (
              <div className="projects-list">
                {recentProjects.map((project) => (
                  <Link 
                    key={project._id} 
                    to={`/projects/${project._id}`}
                    className="project-item"
                  >
                    <div className="project-info">
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                    </div>
                    <span className={`status-badge ${project.status}`}>
                      {project.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Tasks</h2>
            </div>
            
            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks yet</p>
              </div>
            ) : (
              <div className="tasks-list">
                {recentTasks.map((task) => (
                  <div key={task._id} className="task-item">
                    <div className="task-info">
                      <h4>{task.title}</h4>
                      <p className="task-project">{task.project?.name}</p>
                    </div>
                    <span className={`task-status ${task.status}`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
