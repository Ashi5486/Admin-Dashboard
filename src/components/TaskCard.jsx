import { useState } from 'react';
import { taskAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './TaskCard.css';

const TaskCard = ({ task, onUpdate, onDelete }) => {
  const { isAdmin } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(task.status);
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus) => {
    setLoading(true);
    try {
      const response = await taskAPI.update(task._id, { status: newStatus });
      setStatus(newStatus);
      if (onUpdate) onUpdate(response.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(task._id);
        if (onDelete) onDelete(task._id);
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo': return '#f59e0b';
      case 'in-progress': return '#3b82f6';
      case 'completed': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <h4>{task.title}</h4>
        <span 
          className="task-status" 
          style={{ backgroundColor: getStatusColor(status) }}
        >
          {status}
        </span>
      </div>
      
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      
      <div className="task-footer">
        <div className="task-assignee">
          <strong>Assigned to:</strong> {task.assignedTo?.name}
        </div>
        
        <div className="task-actions">
          {!isEditing ? (
            <>
              <button 
                onClick={() => setIsEditing(true)} 
                className="btn-edit"
                disabled={loading}
              >
                Update Status
              </button>
              {isAdmin && (
                <button 
                  onClick={handleDelete} 
                  className="btn-delete"
                >
                  Delete
                </button>
              )}
            </>
          ) : (
            <div className="status-selector">
              <select 
                value={status} 
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={loading}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button 
                onClick={() => setIsEditing(false)} 
                className="btn-cancel"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
