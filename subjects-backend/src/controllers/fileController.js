import mongoose from 'mongoose';
import multer from 'multer';
import { GridFSBucket } from 'mongodb';
import File from '../models/File.js';

let gfsBucket;

// Initialize GridFS bucket
mongoose.connection.once('open', () => {
  gfsBucket = new GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads'
  });
  console.log('GridFS bucket initialized');
});

// Configure multer for memory storage
const storage = multer.memoryStorage();
export const upload = multer({ 
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Upload file to GridFS
export const uploadFile = async (req, res) => {
  try {
    console.log('Upload request received');
    console.log('File:', req.file);
    console.log('Body:', req.body);

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    if (!gfsBucket) {
      return res.status(500).json({ message: 'GridFS not initialized' });
    }

    const { folderId } = req.body;

    if (!folderId) {
      return res.status(400).json({ message: 'Folder ID is required' });
    }

    // Create unique filename
    const uniqueFilename = `${Date.now()}-${req.file.originalname}`;

    // Create upload stream to GridFS
    const uploadStream = gfsBucket.openUploadStream(uniqueFilename, {
      metadata: {
        folderId: folderId,
        contentType: req.file.mimetype,
        originalName: req.file.originalname
      }
    });

    // Write file buffer to GridFS
    uploadStream.end(req.file.buffer);

    uploadStream.on('finish', async () => {
      try {
        console.log('File uploaded to GridFS with ID:', uploadStream.id);

        // Save file metadata to your File collection
        const newFile = new File({
          filename: uniqueFilename,
          originalName: req.file.originalname,
          contentType: req.file.mimetype,
          size: req.file.size,
          folderId: folderId,
          gridFSId: uploadStream.id
        });

        const savedFile = await newFile.save();
        console.log('File metadata saved:', savedFile);
        
        res.status(201).json(savedFile);
      } catch (error) {
        console.error('Error saving file metadata:', error);
        res.status(500).json({ message: 'Error saving file metadata', error: error.message });
      }
    });

    uploadStream.on('error', (error) => {
      console.error('GridFS upload error:', error);
      res.status(500).json({ message: 'Error uploading file', error: error.message });
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get files for a folder
export const getFilesByFolder = async (req, res) => {
  try {
    const { folderId } = req.params;
    console.log('Fetching files for folder:', folderId);
    
    const files = await File.find({ folderId }).sort({ uploadDate: -1 });
    console.log('Found files:', files.length);
    
    res.json(files);
  } catch (error) {
    console.error('Error fetching files:', error);
    res.status(500).json({ message: 'Error fetching files', error: error.message });
  }
};

// Download file from GridFS
export const downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    console.log('Download request for file:', fileId);
    
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    console.log('File found, downloading from GridFS:', file.gridFSId);

    if (!gfsBucket) {
      return res.status(500).json({ message: 'GridFS not initialized' });
    }

    const downloadStream = gfsBucket.openDownloadStream(file.gridFSId);
    
    // Check if we should open inline or download
    const openInline = canOpenInBrowser(file.contentType);
    
    res.set({
      'Content-Type': file.contentType,
      'Content-Disposition': openInline 
        ? `inline; filename="${file.originalName}"` 
        : `attachment; filename="${file.originalName}"`
    });

    downloadStream.pipe(res);

    downloadStream.on('error', (error) => {
      console.error('Download stream error:', error);
      res.status(404).json({ message: 'File not found in GridFS', error: error.message });
    });

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Error downloading file', error: error.message });
  }
};

const canOpenInBrowser = (contentType) => {
  const browserSupportedTypes = [
    'application/pdf',
    'text/',
    'image/',
    'video/',
    'audio/',
    'application/json',
    'application/javascript'
  ];
  
  return browserSupportedTypes.some(type => contentType.includes(type));
};

// Delete file from GridFS
export const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    console.log('Delete request for file:', fileId);
    
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (!gfsBucket) {
      return res.status(500).json({ message: 'GridFS not initialized' });
    }

    // Delete from GridFS
    await gfsBucket.delete(file.gridFSId);
    console.log('File deleted from GridFS');
    
    // Delete file metadata
    await File.findByIdAndDelete(fileId);
    console.log('File metadata deleted');

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting file', error: error.message });
  }
};