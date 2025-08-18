import express from 'express';
import {
  createFolder,
  getFolders,
  getFoldersBySubject,
  getFolderById,
  updateFolder,
  deleteFolder
} from '../controllers/folderController.js';

const router = express.Router();

// Route to create a new folder
router.post('/', createFolder);

// Route to get all folders
router.get('/', getFolders);

// Route to get folders by subject
router.get('/subject/:subjectId', getFoldersBySubject);

// Route to get a specific folder by ID
router.get('/:id', getFolderById);

// Route to update a folder by ID
router.put('/:id', updateFolder);

// Route to delete a folder by ID
router.delete('/:id', deleteFolder);

export default router;