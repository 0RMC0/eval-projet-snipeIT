import React, { useState, useEffect } from 'react';
import { backendApi, snipeApi } from '../../api/client.js';

const Dashboard = () => {
  const [loadingElements, setLoadingElements] = useState(true);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [elements, setElements] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [elementStats, setElementStats] = useState({ total: 0, byType: {} });
  const [ticketStats, setTicketStats] = useState({ total: 0, byStatus: { 'New': 0, 'In Progress': 0, 'Closed': 0 } });

  const [errorElements, setErrorElements] = useState('');
  const [errorTickets, setErrorTickets] = useState('');

  const fetchElements = async () => {
    setLoadingElements(true);
    setErrorElements('');
    try {
      const res = await snipeApi.get('/hardware', { params: { limit: 500 } });
      const rows = res.data?.rows || [];
      setElements(rows);

      // Compute statistics
      const byType = {};
      rows.forEach(item => {
        const catName = item.category?.name || 'Inconnu';
        byType[catName] = (byType[catName] || 0) + 1;
      });

      setElementStats({
        total: res.data?.total || rows.length,
        byType
      });
    } catch (err) {
      console.error('Error fetching elements:', err);
      setErrorElements(
        err.response?.status === 401
          ? 'Accès refusé — clé API invalide.'
          : 'Snipe-IT inaccessible.'
      );
    } finally {
      setLoadingElements(false);
    }
  };

  const fetchTickets = async () => {
    setLoadingTickets(true);
    setErrorTickets('');
    try {
      const res = await backendApi.get('/tickets');
      const data = res.data || [];
      setTickets(data);

      // Compute statistics
      const byStatus = { 'New': 0, 'In Progress': 0, 'Closed': 0 };
      data.forEach(t => {
        const status = t.status || 'New';
        byStatus[status] = (byStatus[status] || 0) + 1;
      });

      setTicketStats({
        total: data.length,
        byStatus
      });
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setErrorTickets('Serveur backend inaccessible.');
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchElements();
    fetchTickets();
  }, []);

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-header-row">
        <h3>Statistiques Générales</h3>
      </div>



      {/* Grid of General Stats */}
      <div className="stats-grid">
        {/* Elements Stats */}
        <div className="stats-card card">
          <h4>Équipements</h4>
          {loadingElements ? (
            <div className="loader">Chargement...</div>
          ) : errorElements ? (
            <div className="alert alert-danger">{errorElements}</div>
          ) : (
            <div className="stats-content">
              <div className="huge-number">{elementStats.total}</div>
              <p className="subtitle">Total</p>
              
              <div className="stats-details">
                <h5>Par catégorie</h5>
                {Object.keys(elementStats.byType).length === 0 ? (
                  <p className="text-muted">Aucune catégorie trouvée.</p>
                ) : (
                  <ul className="stats-list">
                    {Object.entries(elementStats.byType).map(([type, count]) => (
                      <li key={type} className="stats-list-item">
                        <span className="item-name">{type}</span>
                        <span className="item-badge badge-elements">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Tickets Stats */}
        <div className="stats-card card">
          <h4>Tickets</h4>
          {loadingTickets ? (
            <div className="loader">Chargement...</div>
          ) : errorTickets ? (
            <div className="alert alert-danger">{errorTickets}</div>
          ) : (
            <div className="stats-content">
              <div className="huge-number">{ticketStats.total}</div>
              <p className="subtitle">Total</p>
              
              <div className="stats-details">
                <h5>Par statut</h5>
                <ul className="stats-list">
                  <li className="stats-list-item">
                    <span className="item-name">Nouveau</span>
                    <span className="item-badge badge-new">{ticketStats.byStatus['New'] || 0}</span>
                  </li>
                  <li className="stats-list-item">
                    <span className="item-name">En cours</span>
                    <span className="item-badge badge-progress">{ticketStats.byStatus['In Progress'] || 0}</span>
                  </li>
                  <li className="stats-list-item">
                    <span className="item-name">Résolu</span>
                    <span className="item-badge badge-closed">{ticketStats.byStatus['Closed'] || 0}</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
