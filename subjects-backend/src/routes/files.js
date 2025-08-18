import express from 'express';
import { uploadFile, getFilesByFolder, downloadFile, deleteFile, upload } from '../controllers/fileController.js';

const router = express.Router();

router.post('/upload', upload.single('file'), uploadFile);
router.get('/folder/:folderId', getFilesByFolder);
router.get('/download/:fileId', downloadFile);
router.delete('/:fileId', deleteFile);

export default router;