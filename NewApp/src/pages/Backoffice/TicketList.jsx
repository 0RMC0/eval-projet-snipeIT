import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTickets } from '../../services/ticketService.js';

const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTickets();
      setTickets(data);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError('Impossible de récupérer la liste des tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div className="ticket-list-wrapper">
      <div className="card list-card">
        <div className="list-header">
          <h3>Tickets Signalés</h3>
          <button onClick={fetchTickets} className="btn btn-secondary btn-sm">Rafraîchir</button>
        </div>

        {loading ? (
          <div className="loader">Chargement...</div>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <h4>Aucun ticket trouvé</h4>
            <p className="text-muted">Aucun ticket enregistré.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>N° Ticket</th>
                  <th>Date & Heure</th>
                  <th>Titre</th>
                  <th>Éléments associés</th>
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(ticket => (
                  <tr key={ticket.id}>
                    <td><strong>#{ticket.num_ticket}</strong></td>
                    <td>
                      <div className="date-time-cell">
                        <span>{ticket.date}</span>
                        <span className="time-sub">{ticket.time}</span>
                      </div>
                    </td>
                    <td>
                      <div className="title-cell" title={ticket.description}>
                        <strong>{ticket.title}</strong>
                        <p className="desc-sub">{ticket.description || '—'}</p>
                      </div>
                    </td>
                    <td>
                      <div className="assets-badges">
                        {ticket.items.length === 0 ? (
                          <span className="no-asset">Aucun</span>
                        ) : (
                          ticket.items.map(tag => (
                            <span key={tag} className="tag-badge">{tag}</span>
                          ))
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`priority-badge p-${ticket.priority?.toLowerCase()}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge s-${ticket.status?.toLowerCase().replace(/\s+/g, '')}`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td>
                      <Link 
                        to={`/backoffice/tickets/${ticket.id}`} 
                        className="btn btn-primary btn-sm"
                      >
                        Fiche ticket
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketList;
