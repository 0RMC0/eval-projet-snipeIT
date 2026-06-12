import React, { useState, useEffect } from 'react';
import { getElements } from '../../services/elementService.js';

const ElementList = () => {
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');

  // Dropdown options
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [companies, setCompanies] = useState([]);

  const fetchElements = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await getElements();
      setElements(rows);

      // Extract unique categories, manufacturers, statuses, and companies for filters
      const uniqueCats = new Set();
      const uniqueMans = new Set();
      const uniqueStatuses = new Set();
      const uniqueCompanies = new Set();

      rows.forEach(item => {
        if (item.category?.name) uniqueCats.add(item.category.name);
        if (item.manufacturer?.name) uniqueMans.add(item.manufacturer.name);
        if (item.status_label?.name) uniqueStatuses.add(item.status_label.name);
        if (item.company?.name) uniqueCompanies.add(item.company.name);
      });

      setCategories(Array.from(uniqueCats).sort());
      setManufacturers(Array.from(uniqueMans).sort());
      setStatuses(Array.from(uniqueStatuses).sort());
      setCompanies(Array.from(uniqueCompanies).sort());

    } catch (err) {
      console.error('Error fetching elements:', err);
      setError(
        err.response?.status === 401
          ? 'Accès refusé — clé API invalide.'
          : 'Snipe-IT inaccessible.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElements();
  }, []);

  // Filter elements locally based on criteria
  const filteredElements = elements.filter(item => {
    // 1. Text search (Name, Asset Tag, Serial, Model, Manufacturer, Assigned User)
    const searchLower = searchTerm.toLowerCase();
    const matchesText = 
      !searchTerm ||
      (item.name || '').toLowerCase().includes(searchLower) ||
      (item.asset_tag || '').toLowerCase().includes(searchLower) ||
      (item.serial || '').toLowerCase().includes(searchLower) ||
      (item.model?.name || '').toLowerCase().includes(searchLower) ||
      (item.manufacturer?.name || '').toLowerCase().includes(searchLower) ||
      (item.assigned_to?.name || '').toLowerCase().includes(searchLower);

    // 2. Category filter
    const matchesCategory = !selectedCategory || item.category?.name === selectedCategory;

    // 3. Manufacturer filter
    const matchesManufacturer = !selectedManufacturer || item.manufacturer?.name === selectedManufacturer;

    // 4. Status filter
    const matchesStatus = !selectedStatus || item.status_label?.name === selectedStatus;

    // 5. Company filter
    const matchesCompany = !selectedCompany || item.company?.name === selectedCompany;

    return matchesText && matchesCategory && matchesManufacturer && matchesStatus && matchesCompany;
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedManufacturer('');
    setSelectedStatus('');
    setSelectedCompany('');
  };

  return (
    <div className="elements-page-wrapper">
      <div className="page-header">
        <h2>Inventaire</h2>
      </div>

      {/* Multi-criteria Search Form */}
      <div className="card search-card">
        <h4>Filtres</h4>
        <div className="search-grid">
          {/* General Text Search */}
          <div className="form-group span-full">
            <label htmlFor="search-text">Recherche</label>
            <input 
              id="search-text"
              type="text" 
              placeholder="Nom, tag, série, modèle..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="form-group">
            <label htmlFor="filter-cat">Catégorie</label>
            <select 
              id="filter-cat"
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Toutes</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {/* Manufacturer Filter */}
          <div className="form-group">
            <label htmlFor="filter-man">Fabricant</label>
            <select 
              id="filter-man"
              value={selectedManufacturer} 
              onChange={(e) => setSelectedManufacturer(e.target.value)}
            >
              <option value="">Tous</option>
              {manufacturers.map(man => <option key={man} value={man}>{man}</option>)}
            </select>
          </div>

          {/* Status Filter */}
          <div className="form-group">
            <label htmlFor="filter-status">Statut</label>
            <select 
              id="filter-status"
              value={selectedStatus} 
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">Tous</option>
              {statuses.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>

          {/* Company Filter */}
          <div className="form-group">
            <label htmlFor="filter-company">Société</label>
            <select 
              id="filter-company"
              value={selectedCompany} 
              onChange={(e) => setSelectedCompany(e.target.value)}
            >
              <option value="">Toutes</option>
              {companies.map(comp => <option key={comp} value={comp}>{comp}</option>)}
            </select>
          </div>
        </div>

        <div className="search-actions-row">
          <span className="results-count">
            {filteredElements.length} équipement(s) trouvé(s)
          </span>
          <button onClick={handleResetFilters} className="btn btn-secondary">
            Réinitialiser les filtres
          </button>
        </div>
      </div>

      {/* Grid or List of Elements */}
      {loading ? (
        <div className="loader">Chargement...</div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : filteredElements.length === 0 ? (
        <div className="card empty-card">
            <p className="text-muted text-center" style={{ margin: 0, padding: '40px 0' }}>
              Aucun équipement ne correspond aux filtres.
            </p>
        </div>
      ) : (
        <div className="elements-grid">
          {filteredElements.map(item => (
            <div key={item.id} className="element-card card">
              <div className="element-card-header">
                <span className="asset-tag-badge">Tag: {item.asset_tag}</span>
                <span className="element-status-label">{item.status_label?.name}</span>
              </div>
              <h4 className="element-name">{item.name || `${item.category?.name} - ${item.manufacturer?.name}`}</h4>
              
              <div className="element-spec-list">
                <div className="spec-item">
                  <span className="spec-lbl">Série:</span>
                  <span className="spec-val" title={item.serial}>{item.serial || '-'}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-lbl">Modèle:</span>
                  <span className="spec-val">{item.model?.name || '-'}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-lbl">Fabricant:</span>
                  <span className="spec-val">{item.manufacturer?.name || '-'}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-lbl">Catégorie:</span>
                  <span className="spec-val">{item.category?.name || '-'}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-lbl">Société:</span>
                  <span className="spec-val">{item.company?.name || '-'}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-lbl">Utilisateur:</span>
                  <span className="spec-val">
                    {item.assigned_to ? item.assigned_to.name : <em className="text-muted">Non assigné</em>}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ElementList;
