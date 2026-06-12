import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTicketById } from '../../services/ticketService.js';
import { getElementByTag } from '../../services/elementService.js';

const TicketDetail = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Real-time details of assets fetched from Snipe-IT
  const [assetsDetails, setAssetsDetails] = useState({});
  const [loadingAssets, setLoadingAssets] = useState(false);

  useEffect(() => {
    const fetchTicketDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const ticketData = await getTicketById(id);
        setTicket(ticketData);

        // If ticket has associated assets, fetch their details from Snipe-IT in parallel
        if (ticketData?.items && ticketData.items.length > 0) {
          fetchSnipeAssets(ticketData.items);
        }
      } catch (err) {
        console.error('Error fetching ticket details:', err);
        setError('Impossible de récupérer les détails du ticket.');
      } finally {
        setLoading(false);
      }
    };

    fetchTicketDetails();
  }, [id]);

  const fetchSnipeAssets = async (assetTags) => {
    setLoadingAssets(true);
    const detailsMap = {};
    try {
      await Promise.all(
        assetTags.map(async (tag) => {
          try {
            const assetData = await getElementByTag(tag);
            if (assetData) {
              detailsMap[tag] = assetData;
            }
          } catch (e) {
            console.error(`Error fetching Snipe asset ${tag}:`, e);
          }
        })
      );
      setAssetsDetails(detailsMap);
    } catch (err) {
      console.error('Error in batch fetching Snipe assets:', err);
    } finally {
      setLoadingAssets(false);
    }
  };

  if (loading) return <div className="loader">Chargement de la fiche ticket...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!ticket) return <div className="alert alert-warning">Ticket introuvable.</div>;

  return (
    <div className="ticket-detail-wrapper">
      <div className="back-link-row">
        <Link to="/backoffice/tickets" className="btn btn-link">
          Retour à la liste
        </Link>
      </div>

      <div className="fiche-grid">
        {/* Ticket Info Card */}
        <div className="card ticket-info-card">
          <div className="card-header-with-badge">
            <span className="ticket-number">Ticket #{ticket.num_ticket}</span>
            <span className={`status-badge s-${ticket.status?.toLowerCase().replace(/\s+/g, '')}`}>
              {ticket.status}
            </span>
          </div>

          <h3 className="ticket-title">{ticket.title}</h3>
          
          <div className="meta-info-box">
            <div className="meta-item">
              <span className="lbl">Date</span>
              <span className="val">{ticket.date}</span>
            </div>
            <div className="meta-item">
              <span className="lbl">Heure</span>
              <span className="val">{ticket.time}</span>
            </div>
            <div className="meta-item">
              <span className="lbl">Priorité</span>
              <span className={`priority-badge p-${ticket.priority?.toLowerCase()}`}>
                {ticket.priority}
              </span>
            </div>
          </div>

          <div className="description-section">
            <h5>Description du problème</h5>
            <p className="description-text">
              {ticket.description || <em>Aucune description fournie.</em>}
            </p>
          </div>
        </div>

        {/* Associated Assets Details Card */}
        <div className="card assets-details-card">
          <h4>Équipements Associés ({ticket.items?.length || 0})</h4>
          
          {loadingAssets ? (
            <div className="loader">Chargement des détails matériels (Snipe-IT)...</div>
          ) : ticket.items?.length === 0 ? (
            <p className="text-muted">Aucun équipement matériel n'est associé à ce ticket.</p>
          ) : (
            <div className="assets-list-vertical">
              {ticket.items.map((tag) => {
                const details = assetsDetails[tag];

                if (!details) {
                  return (
                    <div key={tag} className="asset-detail-row not-found">
                      <div className="row-header">
                        <strong>Tag: {tag}</strong>
                        <span className="badge-missing">Non trouvé dans Snipe-IT</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={tag} className="asset-detail-row">
                    <div className="row-header">
                      <strong>Tag: {details.asset_tag}</strong>
                      <span className="asset-cat-tag">{details.category?.name || 'Équipement'}</span>
                    </div>

                    <div className="row-body-grid">
                      <div className="grid-cell">
                        <span className="lbl">Nom</span>
                        <span className="val">{details.name || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Série</span>
                        <span className="val">{details.serial || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Modèle</span>
                        <span className="val">{details.model?.name || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Fabricant</span>
                        <span className="val">{details.manufacturer?.name || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Date Achat</span>
                        <span className="val">{details.purchase_date?.formatted || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Coût</span>
                        <span className="val">{details.purchase_cost ? `${details.purchase_cost} €` : '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Statut Snipe-IT</span>
                        <span className="val status-lbl-val">{details.status_label?.name || '-'}</span>
                      </div>
                      <div className="grid-cell">
                        <span className="lbl">Assigné à</span>
                        <span className="val">
                          {details.assigned_to ? (
                            <span>{details.assigned_to.name} ({details.assigned_to.email})</span>
                          ) : (
                            <span className="text-muted">Non assigné</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
