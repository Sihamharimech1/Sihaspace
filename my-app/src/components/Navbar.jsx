import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './Navbar.css'
import logo from './logo.png' // Adjust the path as necessary
import setting from './image.png'

export default function Navbar(){
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveClass = (path) => {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  };

  return (
    <header className="nav">
     <div className="nav-left">
        <div className="logo">
          <img src={logo} alt="SSPACE Logo" className="logo-image" />
        </div>
      </div>

      <nav className="nav-center">
        <a 
          className={getActiveClass('/')} 
          onClick={() => navigate('/')}
        >
          Subjects
        </a>
        <a 
          className={getActiveClass('/todos')} 
          onClick={() => navigate('/todos')}
        >
          Todos
        </a>
        <a 
          className={getActiveClass('/calendar')} 
          onClick={() => navigate('/calendar')}
        >
          Calendar
        </a>
           <a 
          className={getActiveClass('/browser')} 
          onClick={() => navigate('/browser')}
        >
          Browser
        </a>
      </nav>

      <div className="nav-right">
         <img src={setting} alt="Setting" className="icon-image" />
      </div>
    </header>
  )
}
