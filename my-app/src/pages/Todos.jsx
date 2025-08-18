import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "./Todos.css";

export default function Todos() {
  const [todos, setTodos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
  });

  // Fetch todos from database when component mounts
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/todos');
      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }
      const data = await response.json();
      setTodos(data);
      setError(null);
    } catch (error) {
      console.error('Error fetching todos:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          completed: false,
          important: false,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create todo');
      }

      const newTodo = await response.json();
      setTodos(prev => [newTodo, ...prev]);
      setShowModal(false);
      setFormData({ title: "" });
      setError(null);
    } catch (error) {
      console.error('Error creating todo:', error);
      setError(error.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleTodo = async (id) => {
    try {
      // Option 1: Use the specific toggle endpoint
      const response = await fetch(`http://localhost:5000/api/todos/${id}/toggle-completion`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(prev => prev.map(todo => 
        todo._id === id ? updatedTodo : todo
      ));
      setError(null);
    } catch (error) {
      console.error('Error updating todo:', error);
      setError(error.message);
    }
  };

  const toggleStar = async (id) => {
    try {
      // Option 1: Use the specific toggle endpoint
      const response = await fetch(`http://localhost:5000/api/todos/${id}/toggle-importance`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(prev => prev.map(todo => 
        todo._id === id ? updatedTodo : todo
      ));
      setError(null);
    } catch (error) {
      console.error('Error updating todo:', error);
      setError(error.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete todo');
      }

      setTodos(prev => prev.filter(todo => todo._id !== id));
      setError(null);
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError(error.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="todos-container">
        <div className="todos-header">
          <div className="header-actions">
            <button 
              className="add-btn"
              onClick={() => setShowModal(true)}
            >
              Add Task <span className="icon">+</span>
            </button>
          </div>
        </div>

        <div className="app-container">
          {/* Loading State */}
          {loading && (
            <div className="loading-message">
              <p>Loading todos...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="error-message">
              <p>Error: {error}</p>
              <button onClick={fetchTodos}>Try Again</button>
            </div>
          )}

          {/* Todos List */}
          {!loading && !error && (
            <>
              {todos.length === 0 ? (
                <div className="no-todos">
                  <p>No todos yet. Create your first task!</p>
                </div>
              ) : (
                <div className="todos-list">
                  {todos.map((todo) => (
                    <div key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                      <div className="todo-left">
                        <label className="checkbox-container">
                          <input
                            type="checkbox"
                            checked={todo.completed}
                            onChange={() => toggleTodo(todo._id)}
                          />
                          <span className="checkmark"></span>
                        </label>
                        <span className="todo-title">{todo.title}</span>
                      </div>
                      
                      <div className="todo-actions">
                        <button 
                          className={`star-btn ${todo.important ? 'starred' : ''}`}
                          onClick={() => toggleStar(todo._id)}
                        >
                          ★
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => deleteTodo(todo._id)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <button className="close-btn" onClick={() => setShowModal(false)}>
              ×
            </button>
            <h2>Create New Task</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  placeholder="Enter task title..."
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="modal-btn modal-btn-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="modal-btn modal-btn-save"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}