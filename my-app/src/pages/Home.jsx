import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import SubjectCard from "../components/SubjectCard";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    image: null,
  });
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  // Fetch subjects from database when component mounts
  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("http://localhost:5000/api/subjects");
      
      if (!response.ok) {
        throw new Error(`Failed to fetch subjects: ${response.status}`);
      }
      
      const subjectsData = await response.json();
      console.log("Fetched subjects:", subjectsData);
      
      setSubjects(subjectsData);
    } catch (err) {
      console.error("Error fetching subjects:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSubject = (subject) => {
    navigate(`/subject/${subject._id}`);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.name);
    data.append("image", formData.image);

    try {
      console.log("Sending request...");
      
      const res = await fetch("http://localhost:5000/api/subjects", {
        method: "POST",
        body: data,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`HTTP error! status: ${res.status}, response: ${errorText}`);
      }

      const newSubject = await res.json();
      
      // Add new subject to existing subjects
      setSubjects((prev) => [...prev, newSubject]);
      setShowModal(false);
      setFormData({ name: "", image: null });
      
      console.log("Subject created successfully:", newSubject);
    } catch (err) {
      console.error("Detailed error:", err);
      alert(`Failed to create subject: ${err.message}`);
    }
  };

  const handleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setSelectedSubjects([]); // Clear selections when toggling mode
  };

  const handleSubjectSelection = (subjectId) => {
    setSelectedSubjects(prev => {
      if (prev.includes(subjectId)) {
        return prev.filter(id => id !== subjectId);
      } else {
        return [...prev, subjectId];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedSubjects.length === 0) {
      alert('Please select subjects to delete');
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to delete ${selectedSubjects.length} subject(s)? This will also delete all folders and files within them.`);
    
    if (!confirmDelete) return;

    try {
      // Delete each selected subject
      const deletePromises = selectedSubjects.map(subjectId =>
        fetch(`http://localhost:5000/api/subjects/${subjectId}`, {
          method: 'DELETE',
        })
      );

      const results = await Promise.all(deletePromises);
      
      // Check if all deletions were successful
      const allSuccessful = results.every(response => response.ok);
      
      if (allSuccessful) {
        // Remove deleted subjects from state
        setSubjects(prev => prev.filter(subject => !selectedSubjects.includes(subject._id)));
        setSelectedSubjects([]);
        setDeleteMode(false);
        alert('Subjects deleted successfully');
      } else {
        alert('Some subjects could not be deleted. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting subjects:', error);
      alert('Failed to delete subjects. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
          <div className="header-actions">
            {deleteMode ? (
              <>
                <button 
                  className="action-btn cancel-btn"
                  onClick={() => {
                    setDeleteMode(false);
                    setSelectedSubjects([]);
                  }}
                >
                  Cancel
                </button>
                <button 
                  className="action-btn delete-confirm-btn"
                  onClick={handleDeleteSelected}
                  disabled={selectedSubjects.length === 0}
                >
                  Delete Selected ({selectedSubjects.length})
                </button>
              </>
            ) : (
              <>
                <button 
                  className="add-btn"
                  onClick={handleDeleteMode}
                >
                  Delete subjects <span className="icon">×</span>
                </button>
                <button 
                  className="add-btn"
                  onClick={() => setShowModal(true)}
                >
                  Add Subject <span className="icon">+</span>
                </button>
              </>
            )}
          </div>
  

      {/* Delete Mode Instructions */}
      {deleteMode && (
        <div className="delete-instructions">
          <p>Select subjects to delete by clicking on them</p>
        </div>
      )}

      <div className="app-container">
        {/* Loading State */}
        {loading && (
          <div className="loading-message">
            <p>Loading subjects...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-message">
            <p>Error: {error}</p>
            <button onClick={fetchSubjects}>Try Again</button>
          </div>
        )}

        {/* Subjects Grid */}
        {!loading && !error && (
          <div className="subjects-grid">
            {subjects.length === 0 ? (
              <div className="no-subjects">
                <p>No subjects yet. Create your first subject!</p>
              </div>
            ) : (
              subjects.map((subject) => (
                <SubjectCard
                  key={subject._id}
                  subject={subject}
                  onOpen={() => !deleteMode && navigate(`/subject/${subject._id}`)}
                  deleteMode={deleteMode}
                  isSelected={selectedSubjects.includes(subject._id)}
                  onSelect={() => handleSubjectSelection(subject._id)}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <button className="close-btn" onClick={() => setShowModal(false)}>
              ×
            </button>
            <h2>Create New Subject</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Subject Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="e.g. Mathematics, Physics..."
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Subject Image</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    id="image-upload"
                    name="image"
                    className="file-input"
                    accept="image/*"
                    onChange={handleChange}
                    required
                  />
                  <label 
                    htmlFor="image-upload" 
                    className={`file-input-button ${formData.image ? 'file-selected' : ''}`}
                  >
                    <span className="file-icon">
                      {formData.image ? '✓' : '📁'}
                    </span>
                    {formData.image ? formData.image.name : 'Choose an image'}
                  </label>
                </div>
                {formData.image && (
                  <div className="file-preview">
                    <small>Selected: {formData.image.name}</small>
                  </div>
                )}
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
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
