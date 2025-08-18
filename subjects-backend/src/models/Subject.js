import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String,
    default: '📚'
  },
  picture: {
    type: String,
    default: null
  },
  folders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Subject', subjectSchema);