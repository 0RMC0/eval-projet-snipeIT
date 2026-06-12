import React, { useState, useEffect } from 'react';
import { getTickets, createTicket } from '../../services/ticketService.js';
import { getElements } from '../../services/elementService.js';
import { getKanbanSettings, updateTicketStatus } from '../../services/kanbanService.js';

const KanbanBoard = () => {
  const [tickets, setTickets] = useState([]);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals visibility states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Detail Modal State
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Add Modal Form States
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [allAssets, setAllAssets] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [assetSearch, setAssetSearch] = useState('');
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [addError, setAddError] = useState('');
  const [submittingAdd, setSubmittingAdd] = useState(false);

  // Drag & Drop Transition State
  const [draggedTicket, setDraggedTicket] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [transitionComment, setTransitionComment] = useState('');
  const [submittingTransition, setSubmittingTransition] = useState(false);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ticketsList, kanbanSettings] = await Promise.all([
        getTickets(),
        getKanbanSettings()
      ]);
      setTickets(ticketsList);
      setSettings(kanbanSettings);
    } catch (err) {
      console.error('Error fetching Kanban data:', err);
      setError('Impossible de charger les données du Kanban.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch assets for creation modal
  const handleOpenAddModal = async () => {
    setIsAddModalOpen(true);
    setLoadingAssets(true);
    setAddError('');
    try {
      const assetsData = await getElements();
      setAllAssets(assetsData);
    } catch (err) {
      console.error('Error fetching assets for creation:', err);
      setAddError('Impossible de charger la liste des équipements.');
    } finally {
      setLoadingAssets(false);
    }
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewDescription('');
    setNewPriority('Medium');
    setSelectedAssets([]);
    setAssetSearch('');
  };

  // Submit quick ticket creation
  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setAddError('Le titre est requis.');
      return;
    }
    if (selectedAssets.length === 0) {
      setAddError('Associez au moins un équipement.');
      return;
    }

    setSubmittingAdd(true);
    setAddError('');
    try {
      const payload = {
        title: newTitle.trim(),
        description: newDescription.trim(),
        priority: newPriority,
        status: 'New',
        items: selectedAssets
      };
      await createTicket(payload);
      handleCloseAddModal();
      await fetchData();
    } catch (err) {
      console.error('Error creating ticket:', err);
      setAddError(err.response?.data?.error || 'Erreur lors de la création.');
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Drag & Drop Handlers
  const handleDragStart = (e, ticket) => {
    setDraggedTicket(ticket);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, statusEn) => {
    e.preventDefault();
    if (!draggedTicket) return;
    if (draggedTicket.status === statusEn) return; // Same column

    // Open comment modal to finalize transition
    setTargetStatus(statusEn);
    setTransitionComment('');
    setIsCommentModalOpen(true);
  };

  const handleConfirmTransition = async () => {
    if (!draggedTicket || !targetStatus) return;

    setSubmittingTransition(true);
    try {
      // Calls update status API
      await updateTicketStatus(draggedTicket.id, targetStatus, transitionComment.trim());
      setIsCommentModalOpen(false);
      setDraggedTicket(null);
      setTargetStatus('');
      setTransitionComment('');
      await fetchData();
    } catch (err) {
      console.error('Error transitioning ticket status:', err);
      alert('Impossible de changer le statut du ticket.');
    } finally {
      setSubmittingTransition(false);
    }
  };

  // View Ticket details in modal
  const handleViewDetails = async (ticket) => {
    setSelectedTicket(ticket);
    setIsDetailModalOpen(true);
    setLoadingDetails(true);
    setTicketDetails(null);
    try {
      // Reload specific ticket to get full status history and items list
      // Let's call /api/tickets/:id
      const res = await getTickets();
      const detailed = res.find(t => t.id === ticket.id);
      
      // Let's call details endpoint directly if it exists
      // ticketService has getTicketById
      const detailResponse = await getTickets().then(list => list.find(t => t.id === ticket.id));
      
      // Let's query API directly via endpoint
      const response = await fetch(`http://localhost:5000/api/tickets/${ticket.id}`).then(r => r.json());
      setTicketDetails(response);
    } catch (err) {
      console.error('Error fetching ticket details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedTicket(null);
    setTicketDetails(null);
  };

  const toggleAssetSelection = (tag) => {
    if (selectedAssets.includes(tag)) {
      setSelectedAssets(selectedAssets.filter(t => t !== tag));
    } else {
      setSelectedAssets([...selectedAssets, tag]);
    }
  };

  // Language selector state for display
  const [boardLang, setBoardLang] = useState('mg');

  // Filter column configuration
  const getColSetting = (statusEn) => {
    const matched = settings.find(s => s.status_en === statusEn && s.language_code === boardLang);
    const fallbackColor = statusEn === 'New' ? '#1e293b' : statusEn === 'In Progress' ? '#2c1d11' : '#122416';
    
    if (matched) {
      return {
        name: matched.name || statusEn,
        bg_color: matched.bg_color || fallbackColor
      };
    }
    
    // Fallback to any language translation for the status to extract color
    const anyLang = settings.find(s => s.status_en === statusEn);
    return {
      name: statusEn,
      bg_color: anyLang?.bg_color || fallbackColor
    };
  };

  // Extract list of unique language codes from settings to populate selector
  const availableLangs = Array.from(
    new Map(
      settings
        .filter(s => s.language_code)
        .map(s => [s.language_code, s.language_code])
    ).keys()
  );

  const filteredAssetsList = allAssets.filter(a => {
    const s = assetSearch.toLowerCase();
    return !assetSearch || 
      (a.asset_tag || '').toLowerCase().includes(s) || 
      (a.name || '').toLowerCase().includes(s) || 
      (a.model?.name || '').toLowerCase().includes(s);
  });

  if (loading) return <div className="loader">Chargement du Kanban...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const columns = ['New', 'In Progress', 'Closed'];

  return (
    <div className="kanban-page-wrapper">
      <div className="kanban-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h2>Tableau Kanban</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {availableLangs.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Langue :</span>
              <select
                value={boardLang}
                onChange={e => setBoardLang(e.target.value)}
                style={{
                  padding: '6px 12px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                {availableLangs.map(lang => (
                  <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                ))}
              </select>
            </div>
          )}
          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            Ajouter 1 ticket
          </button>
        </div>
      </div>

      <div className="kanban-board-grid">
        {columns.map(statusEn => {
          const colSetting = getColSetting(statusEn);
          const colTickets = tickets.filter(t => t.status === statusEn);
          
          return (
            <div 
              key={statusEn} 
              className="kanban-column"
              style={{ backgroundColor: colSetting.bg_color || 'rgba(30, 41, 59, 0.5)' }}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, statusEn)}
            >
              <div className="kanban-column-header">
                <h3>
                  {colSetting.name || statusEn} 
                  <span className="kanban-status-subtitle">({statusEn})</span>
                </h3>
                <span className="kanban-column-badge">{colTickets.length}</span>
              </div>

              <div className="kanban-cards-container">
                {colTickets.length === 0 ? (
                  <div className="kanban-cards-empty">Aucun ticket</div>
                ) : (
                  colTickets.map(ticket => (
                    <div 
                      key={ticket.id} 
                      className="kanban-card"
                      draggable
                      onDragStart={(e) => handleDragStart(e, ticket)}
                      onClick={() => handleViewDetails(ticket)}
                    >
                      <div className="kanban-card-top">
                        <span className="kanban-card-id"># {ticket.num_ticket || ticket.id}</span>
                        <span className={`priority-tag p-${ticket.priority?.toLowerCase()}`}>
                          {ticket.priority}
                        </span>
                      </div>
                      <h4 className="kanban-card-title">{ticket.title}</h4>
                      <p className="kanban-card-desc">
                        {ticket.description ? (
                          ticket.description.length > 80 
                            ? ticket.description.substring(0, 80) + '...'
                            : ticket.description
                        ) : (
                          <span className="text-muted">Aucune description</span>
                        )}
                      </p>
                      <div className="kanban-card-footer">
                        <span className="kanban-card-date">{ticket.date} - {ticket.time}</span>
                        <span className="kanban-card-assets">
                          {ticket.items?.length || 0} éqp.
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* QUICK ADD TICKET MODAL */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Créer un nouveau ticket</h3>
              <button className="modal-close-btn" onClick={handleCloseAddModal}>✕</button>
            </div>
            
            <form onSubmit={handleQuickAddSubmit} className="modal-form">
              {addError && <div className="alert alert-danger">{addError}</div>}
              
              <div className="form-group">
                <label>Titre de l'incident *</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={(e) => setNewTitle(e.target.value)} 
                  placeholder="Titre court"
                  required
                />
              </div>

              <div className="form-group">
                <label>Niveau de priorité</label>
                <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                  <option value="Low">Low (Faible)</option>
                  <option value="Medium">Medium (Moyen)</option>
                  <option value="High">High (Élevé)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description détaillée</label>
                <textarea 
                  rows="3" 
                  value={newDescription} 
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Détaillez le problème..."
                />
              </div>

              <div className="form-group">
                <label>Associer des Équipements ({selectedAssets.length} sélectionnés)</label>
                <input 
                  type="text" 
                  placeholder="Filtrer les équipements..." 
                  value={assetSearch} 
                  onChange={(e) => setAssetSearch(e.target.value)}
                  style={{ marginBottom: '8px' }}
                />
                
                <div className="modal-asset-select-list">
                  {loadingAssets ? (
                    <div className="text-center" style={{ padding: '10px' }}>Chargement...</div>
                  ) : filteredAssetsList.length === 0 ? (
                    <div className="text-muted text-center" style={{ padding: '10px' }}>Aucun élément disponible</div>
                  ) : (
                    filteredAssetsList.map(item => {
                      const isChecked = selectedAssets.includes(item.asset_tag);
                      return (
                        <div 
                          key={item.id} 
                          className={`modal-asset-select-item ${isChecked ? 'selected' : ''}`}
                          onClick={() => toggleAssetSelection(item.asset_tag)}
                        >
                          <div className={`custom-checkbox ${isChecked ? 'checked' : ''}`}>
                            {isChecked && (
                              <svg viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                          <div style={{ marginLeft: '10px' }}>
                            <strong>{item.asset_tag}</strong> - {item.name || item.model?.name}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseAddModal} disabled={submittingAdd}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingAdd}>
                  {submittingAdd ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STATUS CHANGE / COMMENT MODAL */}
      {isCommentModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container max-sm">
            <div className="modal-header">
              <h3>Transition de statut</h3>
              <button className="modal-close-btn" onClick={() => setIsCommentModalOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p>
                Vous déplacez le ticket <strong>#{draggedTicket?.num_ticket || draggedTicket?.id}</strong> vers{' '}
                <strong>{getColSetting(targetStatus).name || targetStatus}</strong>.
              </p>
              
              <div className="form-group" style={{ marginTop: '16px' }}>
                <label>Commentaire / Explications pour ce changement :</label>
                <textarea 
                  rows="4" 
                  placeholder="Ex: Cause résolue, travaux en cours par le technicien..." 
                  value={transitionComment}
                  onChange={(e) => setTransitionComment(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => {
                  setIsCommentModalOpen(false);
                  setDraggedTicket(null);
                  setTargetStatus('');
                }}
                disabled={submittingTransition}
              >
                Annuler
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={handleConfirmTransition}
                disabled={submittingTransition}
              >
                {submittingTransition ? 'Enregistrement...' : 'Valider'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TICKET DETAIL MODAL */}
      {isDetailModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container wide">
            <div className="modal-header">
              <h3>Détails du Ticket #{selectedTicket?.num_ticket || selectedTicket?.id}</h3>
              <button className="modal-close-btn" onClick={handleCloseDetailModal}>✕</button>
            </div>
            
            <div className="modal-body">
              {loadingDetails ? (
                <div className="loader">Chargement des détails...</div>
              ) : !ticketDetails ? (
                <div className="alert alert-danger">Erreur de chargement.</div>
              ) : (
                <div className="ticket-detail-grid">
                  <div className="detail-main-col">
                    <div className="detail-section">
                      <h4>{ticketDetails.title}</h4>
                      <div className="detail-meta-box">
                        <span className="detail-meta-badge">Statut: <strong>{getColSetting(ticketDetails.status).name || ticketDetails.status}</strong></span>
                        <span className={`detail-meta-badge priority-badge p-${ticketDetails.priority?.toLowerCase()}`}>
                          Priorité: <strong>{ticketDetails.priority}</strong>
                        </span>
                        <span>Créé le: <strong>{ticketDetails.date} à {ticketDetails.time}</strong></span>
                      </div>
                    </div>

                    <div className="detail-section" style={{ marginTop: '20px' }}>
                      <h5>Description du problème</h5>
                      <p className="detail-desc-text">
                        {ticketDetails.description || <em>Aucune description fournie.</em>}
                      </p>
                    </div>

                    <div className="detail-section" style={{ marginTop: '20px' }}>
                      <h5>Équipements associés ({ticketDetails.items?.length || 0})</h5>
                      <div className="detail-items-tags">
                        {ticketDetails.items && ticketDetails.items.length > 0 ? (
                          ticketDetails.items.map(tag => (
                            <span key={tag} className="detail-item-tag">{tag}</span>
                          ))
                        ) : (
                          <span className="text-muted">Aucun équipement lié.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="detail-history-col">
                    <h5>Historique des Statuts</h5>
                    <div className="detail-history-timeline">
                      {ticketDetails.status_history && ticketDetails.status_history.length > 0 ? (
                        ticketDetails.status_history.map((hist, idx) => (
                          <div key={idx} className="timeline-item">
                            <div className="timeline-bullet"></div>
                            <div className="timeline-content">
                              <div className="timeline-header">
                                <span className="timeline-status-name">
                                  {hist.status_localized || hist.status_en}
                                </span>
                                <span className="timeline-time">
                                  {hist.date} - {hist.time}
                                </span>
                              </div>
                              {hist.comment && (
                                <p className="timeline-comment">"{hist.comment}"</p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-muted timeline-empty">Aucun historique.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCloseDetailModal}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;
