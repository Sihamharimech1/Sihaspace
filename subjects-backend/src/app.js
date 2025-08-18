import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import subjectsRoutes from './routes/subjects.js'
import foldersRoutes from './routes/folders.js'
import filesRoutes from './routes/files.js'
import TodoRoutes from './routes/TodoRoutes.js'
import { config } from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'// Add this line
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Point to the .env file in the parent directory
config({ path: path.join(__dirname, '../.env') })

const app = express()

// CORS configuration - Add this BEFORE other middleware
app.use(cors({
  origin: 'http://localhost:5173', // Your React app URL
  credentials: true,
  optionsSuccessStatus: 200
}))

// Create uploads directory in the project root
const uploadsDir = path.join(__dirname, '../uploads')
const subjectsDir = path.join(uploadsDir, 'subjects')

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(subjectsDir)) {
  fs.mkdirSync(subjectsDir, { recursive: true });
}

console.log('Uploads directory:', uploadsDir);
console.log('Subjects directory:', subjectsDir);

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files statically with logging
app.use('/uploads', (req, res, next) => {
  console.log('Serving static file:', req.url);
  const filePath = path.join(uploadsDir, req.url);
  console.log('Looking for file at:', filePath);
  console.log('File exists:', fs.existsSync(filePath));
  next();
}, express.static(uploadsDir))

console.log('MongoDB URI:', process.env.MONGODB_URI) // Debug line

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err))

app.use('/api/subjects', subjectsRoutes)
app.use('/api/folders', foldersRoutes)
app.use('/api/files', filesRoutes)
app.use('/api/subjects', subjectsRoutes);
app.use('/api/todos', TodoRoutes);

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
  console.log(`Static files served from: ${uploadsDir}`)
})