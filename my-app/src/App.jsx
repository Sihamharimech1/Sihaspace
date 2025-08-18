import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SubjectView from './components/SubjectView'
import FolderView from './components/FolderView'
import Todos from './pages/Todos'
export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/subject/:subjectId" element={<SubjectView />} />
        <Route path="/subject/:subjectId/folder/:folderId" element={<FolderView />} />
        <Route path="/todos" element={<Todos />} />
      </Routes>
    </Router>
  )
}
