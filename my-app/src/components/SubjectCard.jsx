import React from 'react';
import './SubjectCard.css';

export default function SubjectCard({ subject, onOpen, deleteMode, isSelected, onSelect }) {
  // Create the image URL from the backend
  let imageUrl = null;
  
  if (subject.picture) {
    // If the path already includes 'uploads/', use it directly
    if (subject.picture.startsWith('uploads/')) {
      imageUrl = `http://localhost:5000/${subject.picture}`;
    } else {
      // Handle old absolute paths (backwards compatibility)
      const filename = subject.picture.split(/[\\/]/).pop();
      imageUrl = `http://localhost:5000/uploads/subjects/${filename}`;
    }
  }

  const handleImageError = (e) => {
    console.log('❌ Image failed to load:', imageUrl);
    e.target.style.display = 'none';
    e.target.nextSibling.style.display = 'block';
  };

  const handleCardClick = () => {
    if (deleteMode) {
      onSelect();
    } else {
      onOpen();
    }
  };

  return (
    <div 
      className={`subject-card ${deleteMode ? 'delete-mode' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={handleCardClick}
    >
      {deleteMode && (
        <div className="subject-checkbox">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      
      <div className="subject-image">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={subject.name}
            onLoad={() => console.log('✅ Image loaded:', imageUrl)}
            onError={handleImageError}
          />
        ) : null}
        <div 
          className="default-icon" 
          style={{ display: imageUrl ? 'none' : 'block' }}
        >
          📚
        </div>
      </div>
      <div className="subject-name">
        {subject.name}
      </div>
    </div>
  );
}
