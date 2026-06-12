import React, { useState } from 'react';
import { resetData } from '../../services/ticketService.js';

const Reset = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!window.confirm('Attention : Êtes-vous sûr de vouloir réinitialiser toutes les données ? Cette action est irréversible et effacera tous les tickets (SQLite) et tous les équipements importés de Snipe-IT (MySQL).')) {
      return;
    }

    setLoading(true);
    setResult(null);
    setError('');

    try {
      const data = await resetData();
      setResult(data);
    } catch (err) {
      console.error('Reset failed:', err);
      setError(err.response?.data?.error || 'Erreur lors de la réinitialisation des données.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page-wrapper">
      <div className="card reset-card">
        <h3>Zone de réinitialisation</h3>
        <p className="description">
          Cette action permet de vider l'ensemble du système afin de pouvoir importer de nouveaux jeux de données propres.
        </p>

        <div className="reset-details-box">
          <h5>Données à supprimer :</h5>
          <ul>
            <li><strong>Base SQLite</strong> : Tous les tickets créés et importés ainsi que leurs associations.</li>
            <li><strong>Base MySQL Snipe-IT</strong> : Tous les équipements (assets), les catégories, les fabricants (manufacturers), les modèles (models), les entreprises (companies), les départements et les utilisateurs (sauf l'administrateur principal ID: 1).</li>
          </ul>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        
        {result && (
          <div className="alert alert-success">
            <strong>Réinitialisation réussie</strong>
            <ul className="details-list" style={{ marginTop: '10px', paddingLeft: '20px' }}>
              <li>Tickets SQLite : {result.details?.sqlite}</li>
              <li>Éléments Snipe-IT MySQL : {result.details?.mysql}</li>
            </ul>
          </div>
        )}

        <button 
          onClick={handleReset} 
          disabled={loading}
          className="btn btn-danger btn-large btn-block"
        >
          {loading ? 'Réinitialisation en cours...' : 'Réinitialiser les données'}
        </button>
      </div>
    </div>
  );
};

export default Reset;
