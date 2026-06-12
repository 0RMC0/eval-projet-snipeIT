import React, { useState, useRef } from 'react';
import { bulkImportTickets } from '../../services/ticketService.js';
import { importElementsCSV } from '../../services/importService.js';
import { parseCSV } from '../../utils/csvParser.js';

const Import = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const inputRef1 = useRef(null);
  const inputRef2 = useRef(null);

  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);

  // Stats séparées : éléments vs tickets
  const [statsEl,  setStatsEl]  = useState({ success: 0, error: 0 });
  const [statsTk,  setStatsTk]  = useState({ success: 0, error: 0 });

  const [logs, setLogs] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [done, setDone] = useState(false);

  const addLog = (type, text) =>
    setLogs(prev => [...prev, { type, text }]);

  // -------------------------------------------------------
  // Gestion fichiers
  // -------------------------------------------------------
  const handleFileChange1 = (e) => setFile1(e.target.files[0] || null);
  const handleFileChange2 = (e) => setFile2(e.target.files[0] || null);

  const removeFile1 = () => {
    setFile1(null);
    if (inputRef1.current) inputRef1.current.value = '';
  };
  const removeFile2 = () => {
    setFile2(null);
    if (inputRef2.current) inputRef2.current.value = '';
  };

  // -------------------------------------------------------
  // Import
  // -------------------------------------------------------
  const handleImport = async (e) => {
    e.preventDefault();
    if (!file1 && !file2) {
      alert('Sélectionnez au moins un fichier à importer.');
      return;
    }

    setImporting(true);
    setDone(false);
    setProgress(0);
    setStatsEl({ success: 0, error: 0 });
    setStatsTk({ success: 0, error: 0 });
    setLogs([]);
    setStatusMessage('Démarrage...');

    try {
      // ---- Éléments (Snipe-IT) ----
      if (file1) {
        addLog('header', '══════════  IMPORT ÉLÉMENTS — SNIPE-IT  ══════════');
        setStatusMessage('Lecture du fichier éléments...');
        const text1 = await file1.text();
        const data1 = parseCSV(text1);

        if (data1.length === 0) throw new Error('Fichier éléments vide ou mal formaté.');

        setStatusMessage(`Importation de ${data1.length} éléments vers Snipe-IT...`);

        const res1 = await importElementsCSV(data1, (pct, success, error, logLines) => {
          setProgress(pct);
          setStatsEl({ success, error });
          setLogs([
            { type: 'header', text: '══════════  IMPORT ÉLÉMENTS — SNIPE-IT  ══════════' },
            ...logLines,
          ]);
        });

        const elSuccess = res1.successCount ?? 0;
        const elError   = res1.errorCount   ?? 0;
        setStatsEl({ success: elSuccess, error: elError });
        addLog('divider', '');
        addLog('success', `Éléments — réussites : ${elSuccess}   •   échecs : ${elError}`);
      }

      // ---- Tickets (SQLite) ----
      if (file2) {
        addLog('header', '══════════  IMPORT TICKETS — BASE LOCALE  ══════════');
        setStatusMessage('Lecture du fichier tickets...');
        const text2 = await file2.text();
        const data2 = parseCSV(text2);

        if (data2.length === 0) throw new Error('Fichier tickets vide ou mal formaté.');

        setStatusMessage(`Traitement de ${data2.length} ticket(s)...`);
        addLog('info', `Lignes détectées : ${data2.length}`);

        // Logs ligne par ligne côté front avant l'envoi
        data2.forEach((row, i) => {
          const num   = row.Num_Ticket || row.num_ticket || '—';
          const title = row.Titre || row.title || '(sans titre)';
          const items = row.Items || row.items;
          const hasItems = Array.isArray(items) ? items.length > 0
                         : typeof items === 'string' ? items.trim().length > 0
                         : false;
          addLog(
            'info',
            `  [${String(i + 1).padStart(3, '0')}] #${num}  ${title}${hasItems ? '' : '  (Attention: aucun équipement)'}`
          );
        });

        const res2 = await bulkImportTickets(data2);

        const inserted = res2?.inserted ?? res2?.count ?? data2.length;
        const skipped  = res2?.skipped  ?? 0;
        const tkError  = res2?.errors   ?? 0;

        setStatsTk({ success: inserted, error: skipped + tkError });

        addLog('divider', '');

        if (inserted > 0)
          addLog('success', `Tickets insérés : ${inserted}`);

        if (skipped > 0)
          addLog('warning', `Tickets ignorés (équipements introuvables) : ${skipped}`);

        if (tkError > 0)
          addLog('error', `Tickets en erreur : ${tkError}`);

        if (res2?.skippedDetails?.length > 0) {
          res2.skippedDetails.forEach(s =>
            addLog('error', `  -> Ignoré — ${s.ticket} : ${s.reason}`)
          );
        }

        if (res2?.warnings?.length > 0) {
          res2.warnings.forEach(w =>
            addLog('warning', `  -> Partiel — ${w.ticket} : ${w.message}`)
          );
        }

        addLog('success', `Tickets — réussites : ${inserted}   •   ignorés/échecs : ${skipped + tkError}`);
      }

      setStatusMessage('Importation terminée.');
      setDone(true);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || err.message;
      addLog('error', `ERREUR GLOBALE : ${errMsg}`);
      setStatusMessage('Erreur durant l\'importation.');
    } finally {
      setImporting(false);
    }
  };

  // -------------------------------------------------------
  // Rendu
  // -------------------------------------------------------
  return (
    <div className="import-page-wrapper">
      <div className="card import-card">
        <h3>Import CSV</h3>

        <form onSubmit={handleImport} className="import-form">

          {/* Fichier 1 — Éléments */}
          <div className="file-drop-zone">
            <div className="file-drop-label">
              <span className="file-drop-title">Éléments <span className="tag-csv">CSV</span></span>
              <span className="file-drop-hint">asset_tag, serial, name, model…</span>
            </div>
            <div className="file-drop-controls">
              {file1 ? (
                <div className="file-selected-row">
                  <span className="file-selected-name">{file1.name}</span>
                  <button
                    type="button"
                    className="btn-remove-file"
                    onClick={removeFile1}
                    disabled={importing}
                    title="Retirer le fichier"
                  >✕</button>
                </div>
              ) : (
                <label className="btn-choose-file" htmlFor="file-input-1">
                  Choisir un fichier
                </label>
              )}
              <input
                ref={inputRef1}
                id="file-input-1"
                type="file"
                accept=".csv"
                onChange={handleFileChange1}
                disabled={importing}
                className="file-input-hidden"
              />
            </div>
          </div>

          {/* Fichier 2 — Tickets */}
          <div className="file-drop-zone">
            <div className="file-drop-label">
              <span className="file-drop-title">Tickets <span className="tag-csv">CSV</span></span>
              <span className="file-drop-hint">Num_Ticket, Titre, Description…</span>
            </div>
            <div className="file-drop-controls">
              {file2 ? (
                <div className="file-selected-row">
                  <span className="file-selected-name">{file2.name}</span>
                  <button
                    type="button"
                    className="btn-remove-file"
                    onClick={removeFile2}
                    disabled={importing}
                    title="Retirer le fichier"
                  >✕</button>
                </div>
              ) : (
                <label className="btn-choose-file" htmlFor="file-input-2">
                  Choisir un fichier
                </label>
              )}
              <input
                ref={inputRef2}
                id="file-input-2"
                type="file"
                accept=".csv"
                onChange={handleFileChange2}
                disabled={importing}
                className="file-input-hidden"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={importing || (!file1 && !file2)}
            className="btn btn-primary btn-large btn-block"
          >
            {importing ? 'Importation en cours…' : 'Lancer l\'importation'}
          </button>
        </form>
      </div>

      {/* Journal */}
      {(importing || logs.length > 0) && (
        <div className="card log-console-card">
          <div className="log-console-header">
            <h4>Journal</h4>
            {done && <span className="log-done-badge">Terminé</span>}
          </div>

          <p className="log-status-msg">{statusMessage}</p>

          {/* Barres de progression + compteurs */}
          <div className="log-stats-row">
            {file1 && (
              <div className="log-stat-block">
                <span className="log-stat-label">Éléments</span>
                <span className="log-stat-ok">Reussis: {statsEl.success}</span>
                <span className="log-stat-err">Echecs: {statsEl.error}</span>
              </div>
            )}
            {file2 && (
              <div className="log-stat-block">
                <span className="log-stat-label">Tickets</span>
                <span className="log-stat-ok">Reussis: {statsTk.success}</span>
                <span className="log-stat-err">Echecs: {statsTk.error}</span>
              </div>
            )}
          </div>

          {file1 && importing && (
            <div className="progress-bar-container">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
              <span className="progress-bar-text">{progress}%</span>
            </div>
          )}

          <div className="log-console">
            {logs.length === 0 ? (
              <div className="log-placeholder">—</div>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} className={`log-line log-${log?.type || 'info'}`}>
                  {log?.type === 'divider' ? <hr className="log-divider-hr" /> : log?.text}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Import;
