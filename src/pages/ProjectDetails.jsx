import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { projectAPI, taskAPI, userAPI } from '../services/api';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import './ProjectDetails.css';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    assignedTo: '',
  });

  useEffect(() => {
    fetchProjectDetails();
    fetchTasks();
    if (isAdmin) {
      fetchUsers();
    }
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const response = await projectAPI.getById(id);
      setProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
      if (error.response?.status === 403 || error.response?.status === 404) {
        navigate('/projects');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await taskAPI.getAll({ projectId: id });
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.create({
        ...taskFormData,
        project: id,
      });
      setShowTaskModal(false);
      setTaskFormData({
        title: '',
        description: '',
        status: 'todo',
        assignedTo: '',
      });
      fetchTasks();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create task');
    }
  };

  const handleTaskUpdate = (updatedTask) => {
    setTasks(tasks.map(task => 
      task._id === updatedTask._id ? updatedTask : task
    ));
  };

  const handleTaskDelete = (taskId) => {
    setTasks(tasks.filter(task => task._id !== taskId));
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">Loading...</div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <div className="loading-container">Project not found</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="project-details-container">
        <div className="project-header">
          <div>
            <h1>{project.name}</h1>
            <p className="project-description">{project.description}</p>
          </div>
          <span className={`status-badge ${project.status}`}>
            {project.status}
          </span>
        </div>

        <div className="project-info-section">
          <div className="info-card">
            <h3>Project Members</h3>
            <div className="members-grid">
              {project.assignedMembers.map((member) => (
                <div key={member._id} className="member-item">
                  <div className="member-avatar">
                    {member.avatar ? (
                      <img src={`http://localhost:5000${member.avatar}`} alt={member.name} />
                    ) : (
                      <span>{member.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="member-info">
                    <strong>{member.name}</strong>
                    <span>{member.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="info-card">
            <h3>Project Stats</h3>
            <div className="stats-list">
              <div className="stat-item">
                <span className="stat-label">Total Tasks:</span>
                <span className="stat-value">{tasks.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Completed:</span>
                <span className="stat-value">
                  {tasks.filter(t => t.status === 'completed').length}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">In Progress:</span>
                <span className="stat-value">
                  {tasks.filter(t => t.status === 'in-progress').length}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">To Do:</span>
                <span className="stat-value">
                  {tasks.filter(t => t.status === 'todo').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="tasks-section">
          <div className="tasks-header">
            <h2>Tasks</h2>
            {isAdmin && (
              <button 
                onClick={() => setShowTaskModal(true)} 
                className="btn-create-task"
              >
                Create Task
              </button>
            )}
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onUpdate={handleTaskUpdate}
                  onDelete={handleTaskDelete}
                />
              ))}
            </div>
          )}
        </div>

        {showTaskModal && (
          <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Create Task</h2>
              
              <form onSubmit={handleCreateTask}>
                <div className="form-group">
                  <label>Task Title</label>
                  <input
                    type="text"
                    value={taskFormData.title}
                    onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={taskFormData.description}
                    onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
                    rows="4"
                  />
                </div>
                
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={taskFormData.status}
                    onChange={(e) => setTaskFormData({ ...taskFormData, status: e.target.value })}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Assign To</label>
                  <select
                    value={taskFormData.assignedTo}
                    onChange={(e) => setTaskFormData({ ...taskFormData, assignedTo: e.target.value })}
                    required
                  >
                    <option value="">Select a member</option>
                    {project.assignedMembers.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="modal-actions">
                  <button type="submit" className="btn-submit">
                    Create Task
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowTaskModal(false)}
                    className="btn-cancel"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProjectDetails;
