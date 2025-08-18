import Folder from '../models/Folder.js';
import Subject from '../models/Subject.js';

export const createFolder = async (req, res) => {
  try {
    const { name, subjectId, type = 'custom' } = req.body;
    
    const folder = new Folder({ name, subjectId, type });
    const savedFolder = await folder.save();
    
    // Update subject's folders array
    await Subject.findByIdAndUpdate(
      subjectId,
      { $push: { folders: savedFolder._id } }
    );
    
    res.status(201).json(savedFolder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getFolders = async (req, res) => {
  try {
    const folders = await Folder.find();
    res.json(folders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFoldersBySubject = async (req, res) => {
  try {
    const folders = await Folder.find({ subjectId: req.params.subjectId });
    res.json(folders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFolderById = async (req, res) => {
  try {
    const folder = await Folder.findById(req.params.id);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    res.json(folder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateFolder = async (req, res) => {
  try {
    const folder = await Folder.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    
    res.json(folder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteFolder = async (req, res) => {
  try {
    const folder = await Folder.findById(req.params.id);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    
    // Remove folder reference from subject
    await Subject.findByIdAndUpdate(
      folder.subjectId,
      { $pull: { folders: req.params.id } }
    );
    
    await Folder.findByIdAndDelete(req.params.id);
    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};