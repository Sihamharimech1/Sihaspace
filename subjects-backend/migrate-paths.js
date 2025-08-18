import mongoose from 'mongoose';
import Subject from './src/models/Subject.js';
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config({ path: path.join(__dirname, '.env') });

async function migratePaths() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const subjects = await Subject.find({ picture: { $exists: true } });
    
    for (const subject of subjects) {
      if (subject.picture && !subject.picture.startsWith('uploads/')) {
        const filename = subject.picture.split(/[\\/]/).pop();
        const newPath = `uploads/subjects/${filename}`;
        
        console.log(`Updating ${subject.name}: ${subject.picture} -> ${newPath}`);
        
        await Subject.findByIdAndUpdate(subject._id, { picture: newPath });
      }
    }
    
    console.log('Migration completed!');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

migratePaths();