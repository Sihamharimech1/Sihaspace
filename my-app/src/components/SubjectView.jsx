import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import './SubjectView.css'

export default function SubjectView() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  
  const [subject, setSubject] = useState(null);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newFolderName, setNewFolderName] = useState('');
  const [showAddFolderModal, setShowAddFolderModal] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedFolders, setSelectedFolders] = useState([]);

  // Fetch subject and folders when component mounts
  useEffect(() => {
    fetchSubject();
    fetchFolders();
  }, [subjectId]);

  const fetchSubject = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/subjects/${subjectId}`);
      
      if (response.ok) {
        const subjectData = await response.json();
        setSubject(subjectData);
      } else {
        console.error('Failed to fetch subject');
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching subject:', error);
      navigate('/');
    }
  };

  const fetchFolders = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/folders/subject/${subjectId}`);
      
      if (response.ok) {
        const foldersData = await response.json();
        setFolders(foldersData);
      } else {
        console.error('Failed to fetch folders');
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFolder = async (e) => {
    e.preventDefault();
    
    if (!newFolderName.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newFolderName.trim(),
          subjectId: subjectId,
          type: 'custom'
        }),
      });

      if (response.ok) {
        const newFolder = await response.json();
        setFolders(prev => [...prev, newFolder]);
        setNewFolderName('');
        setShowAddFolderModal(false);
      } else {
        console.error('Failed to add folder');
        alert('Failed to add folder. Please try again.');
      }
    } catch (error) {
      console.error('Error adding folder:', error);
      alert('Failed to add folder. Please try again.');
    }
  };

  const handleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setSelectedFolders([]); // Clear selections when toggling mode
  };

  const handleFolderSelection = (folderId) => {
    setSelectedFolders(prev => {
      if (prev.includes(folderId)) {
        return prev.filter(id => id !== folderId);
      } else {
        return [...prev, folderId];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedFolders.length === 0) {
      alert('Please select folders to delete');
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to delete ${selectedFolders.length} folder(s)?`);
    
    if (!confirmDelete) return;

    try {
      // Delete each selected folder
      const deletePromises = selectedFolders.map(folderId =>
        fetch(`http://localhost:5000/api/folders/${folderId}`, {
          method: 'DELETE',
        })
      );

      const results = await Promise.all(deletePromises);
      
      // Check if all deletions were successful
      const allSuccessful = results.every(response => response.ok);
      
      if (allSuccessful) {
        // Remove deleted folders from state
        setFolders(prev => prev.filter(folder => !selectedFolders.includes(folder._id)));
        setSelectedFolders([]);
        setDeleteMode(false);
      } else {
        alert('Some folders could not be deleted. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting folders:', error);
      alert('Failed to delete folders. Please try again.');
    }
  };

  const handleBackToSubjects = () => {
    navigate('/');
  };

  if (!subject) {
    return (
      <div className="subject-view-page">
        <Navbar />
        <div className="loading">Loading subject...</div>
      </div>
    );
  }

  return (
    <div className="subject-view-page">
      <Navbar />

      {/* Header */}
      <div className="subject-view-header">
        <div className="subject-info">
          <h1>Folders</h1>
          <div className="subject-badge">
            {subject.name}
          </div>
        </div>
        
        <div className="header-actions">
          {deleteMode ? (
            <>
              <button 
                className="action-btn cancel-btn"
                onClick={() => {
                  setDeleteMode(false);
                  setSelectedFolders([]);
                }}
              >
                Cancel
              </button>
              <button 
                className="delete-confirm-btn"
                onClick={handleDeleteSelected}
                disabled={selectedFolders.length === 0}
              >
                Delete Selected ({selectedFolders.length})
              </button>
            </>
          ) : (
            <>
              <button 
                className="add-btn"
                onClick={handleDeleteMode}
              >
                Delete folder <span className="icon">×</span>
              </button>
              <button 
                className="add-btn"
                onClick={() => setShowAddFolderModal(true)}
              >
                Add folder <span className="icon">+</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Delete Mode Instructions */}
      {deleteMode && (
        <div className="delete-instructions">
          <p>Select folders to delete by clicking on them</p>
        </div>
      )}

      {/* Folders Grid */}
      <div className="folders-container">
        {loading ? (
          <div className="loading">Loading folders...</div>
        ) : (
          <div className="folders-grid">
            {folders.map(folder => (
              <div 
                key={folder._id} 
                className={`folder-item ${deleteMode ? 'delete-mode' : ''} ${
                  selectedFolders.includes(folder._id) ? 'selected' : ''
                }`}
                onClick={deleteMode ? () => handleFolderSelection(folder._id) : () => navigate(`/subject/${subjectId}/folder/${folder._id}`)}
              >
                {deleteMode && (
                  <div className="folder-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedFolders.includes(folder._id)}
                      onChange={() => handleFolderSelection(folder._id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                )}
                <div className="folder-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M10 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2h-8l-2-2z"/>
                  </svg>
                </div>
                <div className="folder-name">{folder.name}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Folder Modal */}
      {showAddFolderModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAddFolderModal(false)}>
          <div className="modal">
            <button className="close-btn" onClick={() => setShowAddFolderModal(false)}>
              ×
            </button>
            <h2>Create New Folder</h2>
            <form onSubmit={handleAddFolder}>
              <div className="form-group">
                <label className="form-label">Folder Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="e.g. Exercises, Notes, Exams..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  required
                />
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="modal-btn modal-btn-cancel"
                  onClick={() => setShowAddFolderModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="modal-btn modal-btn-save"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
