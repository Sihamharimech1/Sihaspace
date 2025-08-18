import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['td', 'lecons', 'custom'],
    default: 'custom'
  },
  subjectId: {  // Make sure this matches what you're using in the controller
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  files: [{
    name: String,
    path: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Folder', folderSchema);