import express from 'express';
import {
  getAllSubjects,
  createSubject,
  getSubjectById,
  updateSubject,
  deleteSubject,
  upload
} from '../controllers/subjectController.js';

const router = express.Router();

router.get('/', getAllSubjects);
router.post('/', upload.single('image'), createSubject); // Added multer middleware
router.get('/:id', getSubjectById);
router.put('/:id', updateSubject);
router.delete('/:id', deleteSubject);

export default router;