import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
  folderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', required: true },
  gridFSId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Reference to GridFS file
  uploadDate: { type: Date, default: Date.now }
});

export default mongoose.model('File', fileSchema);