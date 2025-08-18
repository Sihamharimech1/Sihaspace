import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import './FolderView.css'

export default function FolderView() {
  const { subjectId, folderId } = useParams();
  const navigate = useNavigate();
  
  const [folder, setFolder] = useState(null);
  const [subject, setSubject] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFileModal, setShowAddFileModal] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false); // Add this state
  const [contextMenu, setContextMenu] = useState({ show: false, x: 0, y: 0, file: null });

  useEffect(() => {
    fetchFolderData();
    fetchSubject();
    fetchFiles();
  }, [folderId, subjectId]);

  const fetchFolderData = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/folders/${folderId}`);
      if (response.ok) {
        const folderData = await response.json();
        setFolder(folderData);
      }
    } catch (error) {
      console.error('Error fetching folder:', error);
    }
  };

  const fetchSubject = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/subjects/${subjectId}`);
      if (response.ok) {
        const subjectData = await response.json();
        setSubject(subjectData);
      }
    } catch (error) {
      console.error('Error fetching subject:', error);
    }
  };

  const fetchFiles = async () => {
    try {
      setLoading(true);
      // Change this line to match your backend route
      const response = await fetch(`http://localhost:5000/api/files/folder/${folderId}`);
      
      if (response.ok) {
        const filesData = await response.json();
        console.log('Files fetched:', filesData); // Add this for debugging
        setFiles(filesData);
      } else {
        console.error('Failed to fetch files', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFile = async (e) => {
    e.preventDefault();
    
    if (!uploadFile) {
      alert('Please select a file first');
      return;
    }

    setUploading(true); // Set uploading state

    console.log('Uploading file:', uploadFile);
    console.log('Folder ID:', folderId);

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('folderId', folderId);

    try {
      const response = await fetch('http://localhost:5000/api/files/upload', {
        method: 'POST',
        body: formData,
      });

      console.log('Upload response status:', response.status);

      if (response.ok) {
        const newFile = await response.json();
        console.log('File uploaded successfully:', newFile);
        
        // Clear the form
        setUploadFile(null);
        setShowAddFileModal(false);
        
        // Refresh the files list
        await fetchFiles();
        
      } else {
        const errorText = await response.text();
        console.error('Upload failed:', errorText);
        alert('Failed to upload file. Please try again.');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false); // Reset uploading state
    }
  };

  const handleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setSelectedFiles([]);
  };

  const handleFileSelection = (fileId) => {
    setSelectedFiles(prev => {
      if (prev.includes(fileId)) {
        return prev.filter(id => id !== fileId);
      } else {
        return [...prev, fileId];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select files to delete');
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to delete ${selectedFiles.length} file(s)?`);
    
    if (!confirmDelete) return;

    try {
      const deletePromises = selectedFiles.map(fileId =>
        fetch(`http://localhost:5000/api/files/${fileId}`, {
          method: 'DELETE',
        })
      );

      const results = await Promise.all(deletePromises);
      const allSuccessful = results.every(response => response.ok);
      
      if (allSuccessful) {
        setFiles(prev => prev.filter(file => !selectedFiles.includes(file._id)));
        setSelectedFiles([]);
        setDeleteMode(false);
      } else {
        alert('Some files could not be deleted. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting files:', error);
      alert('Failed to delete files. Please try again.');
    }
  };

  const getFileExtension = (fileName) => {
    return fileName.split('.').pop().toLowerCase();
  };

  const getFileType = (fileName) => {
    const extension = getFileExtension(fileName);
    
    // Map extensions to general file types for CSS classes
    const fileTypeMap = {
      // Documents
      'pdf': 'pdf',
      'doc': 'word',
      'docx': 'word',
      'txt': 'text',
      'rtf': 'text',
      
      // Spreadsheets
      'xls': 'excel',
      'xlsx': 'excel',
      'csv': 'excel',
      
      // Presentations
      'ppt': 'powerpoint',
      'pptx': 'powerpoint',
      
      // Images
      'jpg': 'image',
      'jpeg': 'image',
      'png': 'image',
      'gif': 'image',
      'bmp': 'image',
      'svg': 'image',
      'webp': 'image',
      
      // Videos
      'mp4': 'video',
      'avi': 'video',
      'mov': 'video',
      'wmv': 'video',
      'flv': 'video',
      'webm': 'video',
      
      // Audio
      'mp3': 'audio',
      'wav': 'audio',
      'flac': 'audio',
      'aac': 'audio',
      'ogg': 'audio',
      
      // Archives
      'zip': 'archive',
      'rar': 'archive',
      '7z': 'archive',
      'tar': 'archive',
      'gz': 'archive',
      
      // Code
      'js': 'code',
      'html': 'code',
      'css': 'code',
      'php': 'code',
      'py': 'code',
      'java': 'code',
      'cpp': 'code',
      'c': 'code',
      
      // Default
      'default': 'file'
    };

    return fileTypeMap[extension] || 'file';
  };

  const getFileIcon = (fileName) => {
    const extension = getFileExtension(fileName);
    
    const iconMap = {
      // Documents
      'pdf': 'fas fa-file-pdf',
      'doc': 'fas fa-file-word',
      'docx': 'fas fa-file-word',
      'txt': 'fas fa-file-alt',
      'rtf': 'fas fa-file-alt',
      
      // Spreadsheets
      'xls': 'fas fa-file-excel',
      'xlsx': 'fas fa-file-excel',
      'csv': 'fas fa-file-csv',
      
      // Presentations
      'ppt': 'fas fa-file-powerpoint',
      'pptx': 'fas fa-file-powerpoint',
      
      // Images
      'jpg': 'fas fa-file-image',
      'jpeg': 'fas fa-file-image',
      'png': 'fas fa-file-image',
      'gif': 'fas fa-file-image',
      'bmp': 'fas fa-file-image',
      'svg': 'fas fa-file-image',
      'webp': 'fas fa-file-image',
      
      // Videos
      'mp4': 'fas fa-file-video',
      'avi': 'fas fa-file-video',
      'mov': 'fas fa-file-video',
      'wmv': 'fas fa-file-video',
      'flv': 'fas fa-file-video',
      'webm': 'fas fa-file-video',
      
      // Audio
      'mp3': 'fas fa-file-audio',
      'wav': 'fas fa-file-audio',
      'flac': 'fas fa-file-audio',
      'aac': 'fas fa-file-audio',
      'ogg': 'fas fa-file-audio',
      
      // Archives
      'zip': 'fas fa-file-archive',
      'rar': 'fas fa-file-archive',
      '7z': 'fas fa-file-archive',
      'tar': 'fas fa-file-archive',
      'gz': 'fas fa-file-archive',
      
      // Code
      'js': 'fas fa-file-code',
      'html': 'fas fa-file-code',
      'css': 'fas fa-file-code',
      'php': 'fas fa-file-code',
      'py': 'fas fa-file-code',
      'java': 'fas fa-file-code',
      'cpp': 'fas fa-file-code',
      'c': 'fas fa-file-code',
      'json': 'fas fa-file-code',
      'xml': 'fas fa-file-code',
      
      // Default
      'default': 'fas fa-file'
    };

    return iconMap[extension] || iconMap.default;
  };

  const handleDownloadFile = async (file) => {
    try {
      console.log('Opening file:', file);
      
      // Check if the file can be opened in browser
      if (canOpenInBrowser(file.contentType)) {
        // For files that can be viewed in browser, open directly via URL
        const fileUrl = `http://localhost:5000/api/files/download/${file._id}`;
        window.open(fileUrl, '_blank');
      } else {
        // For files that can't be viewed in browser, download them
        downloadFileToDevice(file);
      }
    } catch (error) {
      console.error('Error opening file:', error);
      alert('Failed to open file');
    }
  };

  const canOpenInBrowser = (contentType) => {
    const browserSupportedTypes = [
      'application/pdf',
      'text/plain',
      'text/html',
      'text/css',
      'text/javascript',
      'application/javascript',
      'application/json',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'video/mp4',
      'video/webm',
      'video/ogg',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/webm'
    ];
    
    return browserSupportedTypes.some(type => contentType.includes(type));
  };

  const downloadFileToDevice = async (file) => {
    try {
      console.log('Downloading file to device:', file);
      
      const response = await fetch(`http://localhost:5000/api/files/download/${file._id}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Create download link
        const a = document.createElement('a');
        a.href = url;
        a.download = file.originalName || file.filename;
        a.style.display = 'none';
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Clean up
        setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      } else {
        console.error('Download failed:', response.status, response.statusText);
        alert('Failed to download file');
      }
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    console.log('File selected:', file);
    setUploadFile(file);
  };

  const handleFileRightClick = (e, file) => {
    e.preventDefault();
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      file: file
    });
  };

  const handleContextMenuAction = (action) => {
    if (action === 'open') {
      handleDownloadFile(contextMenu.file);
    } else if (action === 'download') {
      downloadFileToDevice(contextMenu.file);
    }
    setContextMenu({ show: false, x: 0, y: 0, file: null });
  };

  if (!folder || !subject) {
    return (
      <div className="folder-view-page">
        <Navbar />
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="folder-view-page">
      <Navbar />

      {/* Breadcrumb Navigation */}
      <div className="breadcrumb-navigation">
        <button 
          className="breadcrumb-btn"
          onClick={() => navigate('/')}
        >
          Subjects
        </button>
        <span className="breadcrumb-separator">›</span>
        <button 
          className="breadcrumb-btn"
          onClick={() => navigate(`/subject/${subjectId}`)}
        >
          {subject.name}
        </button>
        <span className="breadcrumb-separator">›</span>
        <span className="breadcrumb-current">{folder.name}</span>
      </div>

      {/* Header */}
      <div className="folder-view-header">
        <div className="folder-info">
          <h1>Files in {folder.name}</h1>
          <div className="folder-badge">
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
                  setSelectedFiles([]);
                }}
              >
                Cancel
              </button>
              <button 
                className="action-btn delete-confirm-btn"
                onClick={handleDeleteSelected}
                disabled={selectedFiles.length === 0}
              >
                Delete Selected ({selectedFiles.length})
              </button>
            </>
          ) : (
            <>
              <button 
                className="add-btn"
                onClick={handleDeleteMode}
              >
                Delete files <span className="icon">×</span>
              </button>
              <button 
                className="add-btn"
                onClick={() => setShowAddFileModal(true)}
              >
                Add file <span className="icon">+</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Delete Mode Instructions */}
      {deleteMode && (
        <div className="delete-instructions">
          <p>Select files to delete by clicking on them</p>
        </div>
      )}

      {/* Files Grid - UPDATE THIS SECTION */}
      <div className="files-container">
        {loading ? (
          <div className="loading">Loading files...</div>
        ) : (
          <div className="files-grid">
            {files.length === 0 ? (
              <div className="no-files">
                <p>No files in this folder yet. Add your first file!</p>
              </div>
            ) : (
              files.map(file => (
                <div 
                  key={file._id} 
                  className={`file-item ${deleteMode ? 'delete-mode' : ''} ${
                    selectedFiles.includes(file._id) ? 'selected' : ''
                  }`}
                  onClick={deleteMode ? () => handleFileSelection(file._id) : () => handleDownloadFile(file)}
                  onContextMenu={!deleteMode ? (e) => handleFileRightClick(e, file) : undefined}
                >
                  {deleteMode && (
                    <div className="file-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file._id)}
                        onChange={() => handleFileSelection(file._id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                  
                  {/* Updated file icon section */}
                  <div className="file-icon-container">
                    <i className={`${getFileIcon(file.originalName || file.filename)} file-icon-fa`}></i>
                    <div className="file-extension">
                      {getFileExtension(file.originalName || file.filename).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="file-name">{file.originalName || file.filename}</div>
                  <div className="file-size">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add File Modal */}
      {showAddFileModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAddFileModal(false)}>
          <div className="modal">
            <button className="close-btn" onClick={() => setShowAddFileModal(false)}>
              ×
            </button>
            <h2>Upload File</h2>
            <form onSubmit={handleAddFile}>
              <div className="form-group">
                <label className="form-label">Select File</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    id="file-upload"
                    name="file"
                    className="file-input"
                    onChange={handleFileInputChange}
                    required
                  />
                  <label 
                    htmlFor="file-upload" 
                    className={`file-input-button ${uploadFile ? 'file-selected' : ''}`}
                  >
                    <span className="file-icon">
                      {uploadFile ? '✓' : '📁'}
                    </span>
                    {uploadFile ? uploadFile.name : 'Choose a file'}
                  </label>
                </div>
                {uploadFile && (
                  <div className="file-preview">
                    <small>Selected: {uploadFile.name} ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)</small>
                  </div>
                )}
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="modal-btn modal-btn-cancel"
                  onClick={() => {
                    setShowAddFileModal(false);
                    setUploadFile(null);
                  }}
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="modal-btn modal-btn-save"
                  disabled={!uploadFile || uploading}
                >
                  {uploading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu.show && (
        <>
          <div 
            className="context-menu-overlay" 
            onClick={() => setContextMenu({ show: false, x: 0, y: 0, file: null })}
          />
          <div 
            className="context-menu"
            style={{ 
              left: contextMenu.x, 
              top: contextMenu.y 
            }}
          >
            <button 
              className="context-menu-item"
              onClick={() => handleContextMenuAction('open')}
            >
              <i className="fas fa-external-link-alt"></i>
              Open
            </button>
            <button 
              className="context-menu-item"
              onClick={() => handleContextMenuAction('download')}
            >
              <i className="fas fa-download"></i>
              Download
            </button>
          </div>
        </>
      )}
    </div>
  );
}