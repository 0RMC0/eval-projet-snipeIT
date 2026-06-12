import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../../services/ticketService.js';
import { getElements } from '../../services/elementService.js';

const CreateTicket = () => {
  const navigate = useNavigate();

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [selectedAssets, setSelectedAssets] = useState([]);

  // Assets list states
  const [assets, setAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [assetSearch, setAssetSearch] = useState('');
  const [errorAssets, setErrorAssets] = useState('');

  // Submit states
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    const fetchAssets = async () => {
      setLoadingAssets(true);
      setErrorAssets('');
      try {
        const rows = await getElements();
        setAssets(rows);
      } catch (err) {
        console.error('Error fetching assets for ticket creation:', err);
        setErrorAssets('Impossible de charger la liste des équipements depuis Snipe-IT.');
      } finally {
        setLoadingAssets(false);
      }
    };
    fetchAssets();
  }, []);

  const handleAssetToggle = (tag) => {
    if (selectedAssets.includes(tag)) {
      setSelectedAssets(selectedAssets.filter(t => t !== tag));
    } else {
      setSelectedAssets([...selectedAssets, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // -- VERSION SANS ELEMENT OBLIGATOIRE (commentée) --
    // if (!title.trim()) {
    //   alert('Veuillez entrer un titre pour le ticket.');
    //   return;
    // }

    // -- VERSION AVEC ELEMENT OBLIGATOIRE --
    if (!title.trim()) {
      setSubmitError('Le titre est requis.');
      return;
    }
    if (selectedAssets.length === 0) {
      setSubmitError('Vous devez associer au moins un équipement.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        priority,
        status: 'New',
        items: selectedAssets
      };

      const res = await createTicket(payload);
      setSubmitSuccess(`Ticket #${res?.num_ticket} créé avec succès !`);
      
      // Reset form
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setSelectedAssets([]);
      
      // Redirect to home/elements list after 3 seconds
      setTimeout(() => {
        navigate('/');
      }, 3000);

    } catch (err) {
      console.error('Submit ticket failed:', err);
      setSubmitError(err.response?.data?.error || 'Erreur lors de la création du ticket. Vérifiez la connexion avec le serveur backend.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter assets for selection list
  const filteredAssets = assets.filter(a => {
    const searchLower = assetSearch.toLowerCase();
    return (
      !assetSearch ||
      (a.asset_tag || '').toLowerCase().includes(searchLower) ||
      (a.name || '').toLowerCase().includes(searchLower) ||
      (a.serial || '').toLowerCase().includes(searchLower) ||
      (a.model?.name || '').toLowerCase().includes(searchLower) ||
      (a.assigned_to?.name || '').toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="create-ticket-wrapper">
      <div className="page-header">
        <h2>Nouveau ticket</h2>
      </div>

      <div className="form-grid">
        {/* Ticket form */}
        <form onSubmit={handleSubmit} className="card form-card">
          <h4>Incident</h4>
          
          {submitError && <div className="alert alert-danger">{submitError}</div>}
          {submitSuccess && <div className="alert alert-success">{submitSuccess}</div>}

          <div className="form-group">
            <label htmlFor="ticket-title">Titre de l'incident *</label>
            <input 
              id="ticket-title"
              type="text" 
              placeholder="Titre de l'incident"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="ticket-priority">Niveau de Priorité</label>
            <select 
              id="ticket-priority"
              value={priority} 
              onChange={(e) => setPriority(e.target.value)}
              disabled={submitting}
            >
              <option value="Low">Faible (Low)</option>
              <option value="Medium">Moyenne (Medium)</option>
              <option value="High">Haute (High)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="ticket-desc">Description détaillée</label>
            <textarea 
              id="ticket-desc"
              rows="5"
              placeholder="Description du problème..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            ></textarea>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-large btn-block"
            disabled={submitting}
          >
            {submitting ? 'Envoi en cours...' : 'Créer le ticket'}
          </button>
        </form>

        {/* Asset selection list */}
        <div className="card asset-select-card">
          <h4>Associer des Équipements ({selectedAssets.length} sélectionné(s))</h4>
          <p className="text-muted subtitle">Matériels concernés :</p>
          
          <div className="asset-select-search-box">
            <input 
              type="text" 
              placeholder="Tag, nom, série..." 
              value={assetSearch}
              onChange={(e) => setAssetSearch(e.target.value)}
              disabled={loadingAssets}
            />
          </div>

          {loadingAssets ? (
            <div className="loader">Chargement...</div>
          ) : errorAssets ? (
            <div className="alert alert-danger">{errorAssets}</div>
          ) : filteredAssets.length === 0 ? (
            <p className="text-muted text-center" style={{ padding: '20px' }}>Aucun équipement disponible.</p>
          ) : (
            <div className="asset-select-list">
              {filteredAssets.map(item => {
                const isChecked = selectedAssets.includes(item.asset_tag);
                return (
                  <div
                    key={item.id}
                    className={`asset-select-item ${isChecked ? 'selected' : ''}`}
                    onClick={() => handleAssetToggle(item.asset_tag)}
                    role="checkbox"
                    aria-checked={isChecked}
                    tabIndex={0}
                    onKeyDown={e => e.key === ' ' && handleAssetToggle(item.asset_tag)}
                  >
                    <div className="select-checkbox-col">
                      <div className={`custom-checkbox ${isChecked ? 'checked' : ''}`}>
                        {isChecked && (
                          <svg viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 5L4.5 8.5L11 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                    </div>
                    <div className="select-info-col">
                      <div className="asset-header">
                        <strong>Tag: {item.asset_tag}</strong>
                        <span className="asset-cat">{item.category?.name}</span>
                      </div>
                      <div className="asset-body">
                        <span>{item.name || `${item.manufacturer?.name} ${item.model?.name}`}</span>
                        {item.assigned_to && (
                          <span className="assignee">Utilisateur: {item.assigned_to.name}</span>
                        )}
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

export default CreateTicket;
