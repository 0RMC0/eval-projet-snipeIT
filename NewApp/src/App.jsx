import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

// Layouts
import FrontofficeLayout from './components/FrontofficeLayout.jsx';
import BackofficeLayout from './components/BackofficeLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages - Frontoffice
import ElementList from './pages/Frontoffice/ElementList.jsx';
import CreateTicket from './pages/Frontoffice/CreateTicket.jsx';
import KanbanBoard from './pages/Frontoffice/KanbanBoard.jsx';

// Pages - Backoffice
import Login from './pages/Backoffice/Login.jsx';
import Dashboard from './pages/Backoffice/Dashboard.jsx';
import TicketList from './pages/Backoffice/TicketList.jsx';
import TicketDetail from './pages/Backoffice/TicketDetail.jsx';
import Import from './pages/Backoffice/Import.jsx';
import Reset from './pages/Backoffice/Reset.jsx';
import KanbanSettings from './pages/Backoffice/KanbanSettings.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Frontoffice Routes */}
          <Route path="/" element={<FrontofficeLayout />}>
            <Route index element={<ElementList />} />
            <Route path="tickets/new" element={<CreateTicket />} />
            <Route path="tickets/kanban" element={<KanbanBoard />} />
          </Route>

          {/* Backoffice Login */}
          <Route path="/backoffice/login" element={<Login />} />

          {/* Protected Backoffice Routes */}
          <Route 
            path="/backoffice" 
            element={
              <ProtectedRoute>
                <BackofficeLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="tickets" element={<TicketList />} />
            <Route path="tickets/:id" element={<TicketDetail />} />
            <Route path="import" element={<Import />} />
            <Route path="kanban-settings" element={<KanbanSettings />} />
            <Route path="reset" element={<Reset />} />
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
