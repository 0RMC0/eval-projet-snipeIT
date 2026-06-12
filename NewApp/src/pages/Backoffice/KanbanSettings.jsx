import React, { useState, useEffect } from 'react';
import {
  getKanbanSettings,
  updateKanbanSettings,
  getLanguages,
  getStatuses,
  getStatusNames,
  upsertStatusName,
  deleteStatusName,
  createLanguage
} from '../../services/kanbanService.js';

const KanbanSettings = () => {
  // Per-status color (unique per status_id)
  const [colorSettings, setColorSettings] = useState([]);   // [{ status_id, status_en, bg_color }]
  const [languages,     setLanguages]     = useState([]);
  const [statuses,      setStatuses]      = useState([]);
  const [translations,  setTranslations]  = useState([]);   // [{ id, status_id, status_en, localized_name, language_id, language_code, language_name }]

  const [activeLangCode, setActiveLangCode] = useState('mg');

  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving,     setSaving]     = useState(false);

  // Form: add language
  const [newLangCode, setNewLangCode] = useState('');
  const [newLangName, setNewLangName] = useState('');
  const [addingLang,  setAddingLang]  = useState(false);

  // Form: add/edit translation
  const [addStatusId,        setAddStatusId]        = useState('');
  const [addLangCode,        setAddLangCode]        = useState('');
  const [addName,            setAddName]            = useState('');
  const [addingTranslation,  setAddingTranslation]  = useState(false);

  // ─── Helpers ─────────────────────────────────────────────────────────────

  /** Returns the localized name for a status given the current active language. */
  const getLocalizedName = (statusId) => {
    const tr = translations.find(
      t => t.status_id === statusId && t.language_code === activeLangCode
    );
    return tr ? tr.localized_name : null;
  };

  // ─── Data loading ─────────────────────────────────────────────────────────

  const loadAllData = async () => {
    try {
      const [langs, stats, rawSettings, trans] = await Promise.all([
        getLanguages(),
        getStatuses(),
        getKanbanSettings(),
        getStatusNames()
      ]);

      setLanguages(langs);
      setStatuses(stats);
      setTranslations(trans);

      // Deduplicate: one entry per status_id (color is the same regardless of language)
      const seenIds = new Set();
      const deduped = [];
      for (const row of rawSettings) {
        if (!seenIds.has(row.status_id)) {
          seenIds.add(row.status_id);
          deduped.push({ status_id: row.status_id, status_en: row.status_en, bg_color: row.bg_color });
        }
      }
      setColorSettings(deduped);

      if (stats.length > 0 && !addStatusId) setAddStatusId(stats[0].id.toString());
      if (langs.length > 0 && !addLangCode) setAddLangCode(langs[0].code);

    } catch (err) {
      console.error('Error loading configuration:', err);
      setError('Impossible de charger les paramètres.');
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadAllData();
      setLoading(false);
    })();
  }, []);

  // ─── Color handlers ───────────────────────────────────────────────────────

  const handleColorChange = (idx, value) => {
    const updated = [...colorSettings];
    updated[idx] = { ...updated[idx], bg_color: value };
    setColorSettings(updated);
  };

  const handleSubmitColors = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setError('');

    for (const item of colorSettings) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(item.bg_color || '')) {
        setError(`Code couleur invalide pour "${item.status_en}" (attendu : #RRGGBB).`);
        setSaving(false);
        return;
      }
    }

    try {
      // Only send status_id + bg_color
      await updateKanbanSettings(colorSettings.map(({ status_id, bg_color }) => ({ status_id, bg_color })));
      setSuccessMsg('Couleurs enregistrées avec succès !');
      await loadAllData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Impossible d\'enregistrer les couleurs.');
    } finally {
      setSaving(false);
    }
  };

  // ─── Language handlers ────────────────────────────────────────────────────

  const handleAddLanguageSubmit = async (e) => {
    e.preventDefault();
    if (!newLangCode.trim() || !newLangName.trim()) {
      setError('Veuillez remplir le code et le nom de la langue.');
      return;
    }
    setAddingLang(true);
    setError('');
    setSuccessMsg('');
    try {
      const code = newLangCode.trim().toLowerCase();
      await createLanguage(code, newLangName.trim());
      setSuccessMsg(`Langue "${newLangName.trim()}" ajoutée.`);
      setNewLangCode('');
      setNewLangName('');
      await loadAllData();
      setAddLangCode(code);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Impossible d\'ajouter la langue.');
    } finally {
      setAddingLang(false);
    }
  };

  // ─── Translation handlers ─────────────────────────────────────────────────

  const handleAddTranslationSubmit = async (e) => {
    e.preventDefault();
    if (!addStatusId || !addLangCode || !addName.trim()) {
      setError('Veuillez remplir tous les champs de traduction.');
      return;
    }
    setAddingTranslation(true);
    setError('');
    setSuccessMsg('');
    try {
      await upsertStatusName(Number(addStatusId), addLangCode, addName.trim());
      setSuccessMsg('Traduction enregistrée avec succès !');
      setAddName('');
      await loadAllData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Impossible d\'enregistrer la traduction.');
    } finally {
      setAddingTranslation(false);
    }
  };

  const handleDeleteTranslation = async (id, langCode, statusEn) => {
    const tr = translations.find(t => t.id === id);
    if (tr && tr.language_code === activeLangCode) {
      if (!window.confirm(`Supprimer la traduction active de "${statusEn}" ? Le tableau affichera le nom anglais.`)) return;
    }
    setError('');
    setSuccessMsg('');
    try {
      await deleteStatusName(id);
      setSuccessMsg('Traduction supprimée.');
      await loadAllData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Impossible de supprimer la traduction.');
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  if (loading) return <div className="loader">Chargement des paramètres...</div>;
  if (error && colorSettings.length === 0) return <div className="alert alert-danger">{error}</div>;

  return (
    <div
      className="kanban-settings-wrapper"
      style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px', paddingBottom: '40px' }}
    >
      {/* ── Global feedback ─────────────────────────────────────────── */}
      {error      && <div className="alert alert-danger">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {/* ── 1. Column Colors ─────────────────────────────────────────── */}
      <div className="card">
        <h3>Couleurs des Colonnes</h3>
        <p className="text-muted" style={{ marginBottom: '20px', fontSize: '0.85rem' }}>
          Définissez la couleur de fond de chaque colonne du tableau Kanban.
        </p>

        {/* Language selector — display only, affects the preview label */}
        <div className="form-group" style={{ maxWidth: '300px', marginBottom: '24px' }}>
          <label style={{ fontWeight: '600' }}>Langue de prévisualisation</label>
          <select
            value={activeLangCode}
            onChange={e => setActiveLangCode(e.target.value)}
            style={{
              width: '100%', padding: '8px 12px',
              border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)',
              backgroundColor: 'var(--bg-app)', color: 'var(--text-main)', cursor: 'pointer'
            }}
          >
            {languages.map(l => (
              <option key={l.id} value={l.code}>{l.name || l.code} ({l.code})</option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSubmitColors} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {colorSettings.map((item, idx) => {
            const localizedLabel = getLocalizedName(item.status_id);
            return (
              <div
                key={item.status_id}
                style={{
                  border: '1px solid var(--border-color)', borderRadius: '8px',
                  padding: '16px', backgroundColor: 'rgba(255,255,255,0.01)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  {/* Color preview swatch */}
                  <span style={{
                    display: 'inline-block', width: '14px', height: '14px',
                    borderRadius: '3px', backgroundColor: item.bg_color, border: '1px solid var(--border-color)'
                  }} />
                  <h5 style={{ margin: 0 }}>
                    <span className="accent" style={{ fontWeight: '600' }}>{item.status_en}</span>
                    {localizedLabel && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                        — {localizedLabel}
                      </span>
                    )}
                  </h5>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Couleur de fond (HEX) *</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={item.bg_color || '#000000'}
                      onChange={e => handleColorChange(idx, e.target.value)}
                      style={{
                        width: '38px', height: '38px', padding: 0,
                        border: '1px solid var(--border-color)', borderRadius: '4px',
                        cursor: 'pointer', backgroundColor: 'transparent'
                      }}
                    />
                    <input
                      type="text"
                      value={item.bg_color || ''}
                      onChange={e => handleColorChange(idx, e.target.value)}
                      placeholder="#000000"
                      maxLength={7}
                      required
                      style={{ fontFamily: 'monospace' }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={saving}
            style={{ alignSelf: 'flex-start', minWidth: '180px', marginTop: '8px' }}
          >
            {saving ? 'Enregistrement...' : 'Enregistrer les Couleurs'}
          </button>
        </form>
      </div>

      {/* ── 2. Languages Manager ─────────────────────────────────────── */}
      <div className="card">
        <h3>Gestionnaire des Langues</h3>
        <p className="text-muted" style={{ marginBottom: '20px', fontSize: '0.85rem' }}>
          Ajoutez de nouvelles langues de traduction dans le système.
        </p>

        <form
          onSubmit={handleAddLanguageSubmit}
          style={{
            border: '1px solid var(--border-color)', borderRadius: '8px',
            padding: '16px', backgroundColor: 'rgba(255,255,255,0.01)',
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}
        >
          <h5 style={{ fontWeight: '600' }}>Ajouter une Nouvelle Langue</h5>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Code (ex : es, de)</label>
              <input
                type="text" value={newLangCode}
                onChange={e => setNewLangCode(e.target.value)}
                placeholder="Code" maxLength={5} required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Nom complet (ex : Español)</label>
              <input
                type="text" value={newLangName}
                onChange={e => setNewLangName(e.target.value)}
                placeholder="Nom complet" required
              />
            </div>
          </div>
          <button
            type="submit" className="btn btn-secondary"
            disabled={addingLang}
            style={{ alignSelf: 'flex-start', padding: '8px 16px', minWidth: '140px' }}
          >
            {addingLang ? 'Ajout...' : 'Ajouter la Langue'}
          </button>
        </form>
      </div>

      {/* ── 3. Translations Manager ──────────────────────────────────── */}
      <div className="card">
        <h3>Gestionnaire des Traductions</h3>
        <p className="text-muted" style={{ marginBottom: '20px', fontSize: '0.85rem' }}>
          Gérez les noms localisés des statuts pour chaque langue.
        </p>

        {/* Add/edit form */}
        <form
          onSubmit={handleAddTranslationSubmit}
          style={{
            border: '1px solid var(--border-color)', borderRadius: '8px',
            padding: '16px', backgroundColor: 'rgba(255,255,255,0.01)',
            display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px'
          }}
        >
          <h5 style={{ fontWeight: '600' }}>Ajouter / Modifier une Traduction</h5>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.5fr', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Statut</label>
              <select
                value={addStatusId} onChange={e => setAddStatusId(e.target.value)}
                style={{
                  width: '100%', padding: '8px 12px',
                  border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)',
                  backgroundColor: 'var(--bg-app)', color: 'var(--text-main)'
                }}
              >
                {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Langue</label>
              <select
                value={addLangCode} onChange={e => setAddLangCode(e.target.value)}
                style={{
                  width: '100%', padding: '8px 12px',
                  border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)',
                  backgroundColor: 'var(--bg-app)', color: 'var(--text-main)'
                }}
              >
                {languages.map(l => (
                  <option key={l.id} value={l.code}>{l.name || l.code} ({l.code})</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Nom traduit</label>
              <input
                type="text" value={addName}
                onChange={e => setAddName(e.target.value)}
                placeholder="Nom localisé" required
              />
            </div>
          </div>
          <button
            type="submit" className="btn btn-secondary"
            disabled={addingTranslation}
            style={{ alignSelf: 'flex-start', padding: '8px 16px', minWidth: '140px' }}
          >
            {addingTranslation ? 'Enregistrement...' : 'Ajouter / Modifier'}
          </button>
        </form>

        {/* Translations table */}
        <h5 style={{ fontWeight: '600', marginBottom: '10px' }}>Toutes les Traductions</h5>
        {translations.length === 0 ? (
          <p className="text-muted">Aucune traduction enregistrée.</p>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  borderBottom: '1px solid var(--border-color)', textAlign: 'left'
                }}>
                  <th style={{ padding: '12px 16px' }}>Statut</th>
                  <th style={{ padding: '12px 16px' }}>Langue</th>
                  <th style={{ padding: '12px 16px' }}>Traduction</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {translations.map(tr => (
                  <tr key={tr.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px' }}>{tr.status_en}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        backgroundColor: 'rgba(255,255,255,0.05)', padding: '2px 6px',
                        borderRadius: '4px', fontSize: '0.8rem', fontFamily: 'monospace'
                      }}>
                        {tr.language_name || tr.language_code} ({tr.language_code})
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: '500' }}>{tr.localized_name}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleDeleteTranslation(tr.id, tr.language_code, tr.status_en)}
                        style={{
                          backgroundColor: 'rgba(220,38,38,0.1)', color: 'var(--priority-high)',
                          border: '1px solid rgba(220,38,38,0.2)', borderRadius: '4px',
                          padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem',
                          transition: 'var(--transition)'
                        }}
                        onMouseEnter={e => e.target.style.backgroundColor = 'rgba(220,38,38,0.2)'}
                        onMouseLeave={e => e.target.style.backgroundColor = 'rgba(220,38,38,0.1)'}
                      >
                        Supprimer
                      </button>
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

export default KanbanSettings;
