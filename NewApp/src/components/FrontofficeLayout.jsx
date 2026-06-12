import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

const FrontofficeLayout = () => {
  const location = useLocation();

  return (
    <div className="app-container">
      <header className="main-header">
        <div className="header-logo">
          <span className="logo-text">New<span className="accent">APP</span></span>
        </div>
        <nav className="main-nav">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Liste des Éléments
          </Link>
          <Link 
            to="/tickets/kanban" 
            className={`nav-link ${location.pathname === '/tickets/kanban' ? 'active' : ''}`}
          >
            Tableau Kanban
          </Link>
          <Link 
            to="/tickets/new" 
            className={`nav-link ${location.pathname === '/tickets/new' ? 'active' : ''}`}
          >
            Signaler un incident
          </Link>
          <Link 
            to="/backoffice" 
            className="nav-link nav-link-admin"
          >
            Backoffice
          </Link>
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="main-footer">
        <p>&copy; {new Date().getFullYear()} - NewAPP - Intégration Snipe-IT</p>
      </footer>
    </div>
  );
};

export default FrontofficeLayout;
