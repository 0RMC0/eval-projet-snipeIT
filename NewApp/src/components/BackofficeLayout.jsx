import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const BackofficeLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleBackToFront = (e) => {
    e.preventDefault();
    logout();
    window.location.href = '/';
  };

  return (
    <div className="backoffice-container">
      <aside className="backoffice-sidebar">
        <div className="sidebar-header">
          <span className="logo-text">Back<span className="accent">office</span></span>
        </div>
        
        <nav className="sidebar-nav">
          <Link 
            to="/backoffice" 
            className={`sidebar-link ${location.pathname === '/backoffice' ? 'active' : ''}`}
          >
            Tableau de Bord
          </Link>
          <Link 
            to="/backoffice/tickets" 
            className={`sidebar-link ${location.pathname.startsWith('/backoffice/tickets') ? 'active' : ''}`}
          >
            Liste des Tickets
          </Link>
          <Link 
            to="/backoffice/import" 
            className={`sidebar-link ${location.pathname === '/backoffice/import' ? 'active' : ''}`}
          >
            Importer CSV
          </Link>
          <Link 
            to="/backoffice/kanban-settings" 
            className={`sidebar-link ${location.pathname === '/backoffice/kanban-settings' ? 'active' : ''}`}
          >
            Configuration Kanban
          </Link>
          <Link 
            to="/backoffice/reset" 
            className={`sidebar-link ${location.pathname === '/backoffice/reset' ? 'active' : ''}`}
          >
            Réinitialisation
          </Link>
        </nav>

        <div className="sidebar-footer">
          <a href="/" onClick={handleBackToFront} className="sidebar-link link-light">
            Retour Frontoffice
          </a>
        </div>
      </aside>

      <main className="backoffice-main">
        <header className="backoffice-header">
          <h2>Administration NewAPP</h2>
        </header>
        <div className="backoffice-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default BackofficeLayout;
