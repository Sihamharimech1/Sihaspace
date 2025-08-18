import Subject from '../models/Subject.js';
import Folder from '../models/Folder.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Use absolute path to uploads directory
    const uploadsPath = path.join(__dirname, '../../uploads/subjects');
    cb(null, uploadsPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const upload = multer({ storage: storage });

export const createSubject = async (req, res) => {
  try {
    console.log('Received data:', req.body);
    console.log('Received file:', req.file);
    
    const { name } = req.body;
    
    // Store relative path instead of absolute path
    const imagePath = req.file ? `uploads/subjects/${req.file.filename}` : null;
    
    console.log('Storing image path as:', imagePath);
    
    // First, create and save the subject
    const subject = new Subject({ 
      name, 
      picture: imagePath,
      folders: [] // Initialize empty folders array
    });
    
    const savedSubject = await subject.save();
    console.log('Subject saved with ID:', savedSubject._id);
    
    // Create default folders with the saved subject ID
    const tdFolder = new Folder({ 
      name: 'TD', 
      type: 'td', 
      subjectId: savedSubject._id 
    });
    
    const leconsFolder = new Folder({ 
      name: 'Leçons', 
      type: 'lecons', 
      subjectId: savedSubject._id 
    });
    
    // Save both folders
    const savedTdFolder = await tdFolder.save();
    const savedLeconsFolder = await leconsFolder.save();
    
    console.log('Folders created:', [savedTdFolder._id, savedLeconsFolder._id]);
    
    // Update the subject with folder references
    savedSubject.folders = [savedTdFolder._id, savedLeconsFolder._id];
    await savedSubject.save();
    
    console.log('Subject updated with folders:', savedSubject);
    
    // Return the subject populated with folders
    const populatedSubject = await Subject.findById(savedSubject._id).populate('folders');
    
    res.status(201).json(populatedSubject);
  } catch (error) {
    console.error('Error in createSubject:', error);
    res.status(400).json({ message: error.message });
  }
};

export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().populate('folders');
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate('folders');
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('folders');
    
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    
    res.json(subject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    
    // Delete associated folders
    await Folder.deleteMany({ subjectId: req.params.id });
    await Subject.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};