import { sqliteRun, sqliteAll, sqliteGet } from '../config/db.js';

// Get all tickets with current status and priority (using the latest history records)
export const getAllTickets = async () => {
  const sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    -- Join current status (latest ID in ticket_statuses for this ticket)
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    -- Join current priority (latest ID in ticket_priorities for this ticket)
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    -- Join assets
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    GROUP BY t.id
    ORDER BY t.id DESC
  `;
  return sqliteAll(sql);
};

// Get a single ticket by id or num_ticket
export const getTicketByIdOrNum = async (id) => {
  const ticketSql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority
    FROM tickets t
    -- Join current status
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    -- Join current priority
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    WHERE t.id = ? OR t.num_ticket = ?
  `;
  
  const ticket = await sqliteGet(ticketSql, [id, id]);
  if (!ticket) return null;

  const assetsSql = `SELECT asset_tag FROM ticket_assets WHERE ticket_id = ?`;
  const assetRows = await sqliteAll(assetsSql, [ticket.id]);
  
  const history = await getTicketStatusHistory(ticket.id);
  
  return {
    ...ticket,
    items: assetRows.map(r => r.asset_tag),
    status_history: history
  };
};

// Get the next ticket number
export const getNextTicketNum = async () => {
  const row = await sqliteGet(`SELECT MAX(num_ticket) as maxNum FROM tickets`);
  return (row?.maxNum || 0) + 1;
};

// Insert a single ticket and associate its status and priority history
export const insertTicket = async (numTicket, date, time, title, description, status, priority, items) => {
  // 1. Insert the ticket details
  const insertSql = `
    INSERT INTO tickets (num_ticket, date, time, title, description)
    VALUES (?, ?, ?, ?, ?)
  `;
  const result = await sqliteRun(insertSql, [
    numTicket,
    date,
    time,
    title,
    description
  ]);
  const ticketId = result.lastID;

  // 2. Resolve status ID
  const statusId = await resolveStatusId(status);

  // 3. Resolve priority ID
  const priorityName = priority || 'Medium';
  const priorityRow = await sqliteGet("SELECT id FROM priorities WHERE name = ?", [priorityName]);
  const priorityId = priorityRow ? priorityRow.id : 2;

  // 4. Insert into association tables (history logs)
  const statusHistorySql = `
    INSERT INTO ticket_statuses (ticket_id, status_id, date, time)
    VALUES (?, ?, ?, ?)
  `;
  await sqliteRun(statusHistorySql, [ticketId, statusId, date, time]);

  const priorityHistorySql = `
    INSERT INTO ticket_priorities (ticket_id, priority_id, date, time)
    VALUES (?, ?, ?, ?)
  `;
  await sqliteRun(priorityHistorySql, [ticketId, priorityId, date, time]);

  // 5. Insert assets
  if (items && items.length > 0) {
    const assetSql = `INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`;
    for (const tag of items) {
      await sqliteRun(assetSql, [ticketId, tag]);
    }
  }

  return ticketId;
};

// Execute bulk import
export const executeBulkImport = async (tickets) => {
  await sqliteRun('BEGIN TRANSACTION');
  try {
    for (const t of tickets) {
      const numTicket = parseInt(t.Num_Ticket || t.num_ticket, 10);
      const date = t.Date || t.date || '';
      const time = t.Heure || t.time || '';
      const title = t.Titre || t.title || '';
      const description = t.Description || t.description || '';
      const status = t.Status || t.status || 'New';
      const priority = t.Priority || t.priority || 'Medium';
      
      let items = [];
      if (t.Items || t.items) {
        const rawItems = t.Items || t.items;
        if (Array.isArray(rawItems)) {
          items = rawItems;
        } else if (typeof rawItems === 'string') {
          try {
            items = JSON.parse(rawItems);
          } catch (e) {
            items = rawItems.split(',').map(s => s.trim()).filter(Boolean);
          }
        }
      }

      // Drop existing if num_ticket matches to simulate replacement
      if (numTicket) {
        const existing = await sqliteGet(`SELECT id FROM tickets WHERE num_ticket = ?`, [numTicket]);
        if (existing) {
          await sqliteRun(`DELETE FROM tickets WHERE id = ?`, [existing.id]);
          // Cascade delete automatically cleans ticket_assets, ticket_statuses, and ticket_priorities
        }
      }

      /*
       =============================================================================
       FUSION DE DOUBLONS (Testée — prête à être activée)
       Pour l'activer :
         1. Commentez le bloc "Drop existing" ci-dessus.
         2. Décommentez ce bloc.
       
       Stratégies de détection disponibles (configurer DUPLICATE_STRATEGY) :
         - 'num_ticket'  : doublon si même numéro de ticket
         - 'title'       : doublon si même titre (insensible à la casse)
         - 'num+title'   : doublon si même numéro ET même titre

       Comportement de fusion :
         - Assets (items) : union sans doublons (les nouveaux assets s'ajoutent).
         - Statut et priorité : un nouvel enregistrement est ajouté dans les tables 
           d'association (historique conservé, le dernier est l'actuel).
         - Les données de base du ticket (titre, description) restent inchangées.
       =============================================================================

       const DUPLICATE_STRATEGY = 'num_ticket'; // 'num_ticket' | 'title' | 'num+title'

       const findDuplicate = async () => {
         if (DUPLICATE_STRATEGY === 'num_ticket' && numTicket)
           return sqliteGet(`SELECT id FROM tickets WHERE num_ticket = ?`, [numTicket]);
         if (DUPLICATE_STRATEGY === 'title' && title)
           return sqliteGet(`SELECT id FROM tickets WHERE LOWER(title) = LOWER(?)`, [title]);
         if (DUPLICATE_STRATEGY === 'num+title' && numTicket && title)
           return sqliteGet(
             `SELECT id FROM tickets WHERE num_ticket = ? AND LOWER(title) = LOWER(?)`,
             [numTicket, title]
           );
         return null;
       };

       const existing = await findDuplicate();

       if (existing) {
         // -- Fusion des assets (union sans doublons) --
         const existingAssets = await sqliteAll(
           `SELECT asset_tag FROM ticket_assets WHERE ticket_id = ?`, [existing.id]
         );
         const existingTags = existingAssets.map(r => r.asset_tag);
         for (const tag of items) {
           if (!existingTags.includes(tag)) {
             await sqliteRun(
               `INSERT OR IGNORE INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`,
               [existing.id, tag]
             );
           }
         }

         // -- Nouveau statut dans l'historique --
         const sRow = await sqliteGet("SELECT id FROM statuses WHERE name = ?", [status]);
         await sqliteRun(
           `INSERT INTO ticket_statuses (ticket_id, status_id, date, time) VALUES (?, ?, ?, ?)`,
           [existing.id, sRow ? sRow.id : 1, date, time]
         );

         // -- Nouvelle priorité dans l'historique --
         const pRow = await sqliteGet("SELECT id FROM priorities WHERE name = ?", [priority]);
         await sqliteRun(
           `INSERT INTO ticket_priorities (ticket_id, priority_id, date, time) VALUES (?, ?, ?, ?)`,
           [existing.id, pRow ? pRow.id : 2, date, time]
         );

        continue; // Ticket fusionné — on passe au suivant sans réinsérer
       }
       // Si aucun doublon : on tombe dans le flux normal d'insertion ci-dessous
       =============================================================================
      */

      /*
       =============================================================================
       STRATÉGIE C : TOUJOURS INSÉRER UN NOUVEAU TICKET (Testée — prête à être activée)
       Pour l'activer :
         1. Commentez le bloc "Drop existing" et la Stratégie B ci-dessus.
         2. Décommentez ce bloc.
         3. Commentez le bloc "1. Insert details" ci-dessous (qui utilise numTicket).

       Comportement :
         - Le num_ticket du fichier CSV est entièrement ignoré.
         - Un nouveau num_ticket est auto-généré pour chaque ligne importée.
         - Chaque ligne du CSV produit un ticket distinct, même si le num_ticket
           ou le titre sont identiques à un ticket existant.
         - Aucun ticket existant n'est modifié ou supprimé.
       =============================================================================

       const newNum = await getNextTicketNum();
       const result = await sqliteRun(
         `INSERT INTO tickets (num_ticket, date, time, title, description) VALUES (?, ?, ?, ?, ?)`,
         [newNum, date, time, title, description]
       );
       const ticketId = result.lastID;

       const sRow = await sqliteGet("SELECT id FROM statuses WHERE name = ?", [status]);
       await sqliteRun(
         `INSERT INTO ticket_statuses (ticket_id, status_id, date, time) VALUES (?, ?, ?, ?)`,
         [ticketId, sRow ? sRow.id : 1, date, time]
       );

       const pRow = await sqliteGet("SELECT id FROM priorities WHERE name = ?", [priority]);
       await sqliteRun(
         `INSERT INTO ticket_priorities (ticket_id, priority_id, date, time) VALUES (?, ?, ?, ?)`,
         [ticketId, pRow ? pRow.id : 2, date, time]
       );

       for (const tag of items) {
         await sqliteRun(
           `INSERT OR IGNORE INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`,
           [ticketId, tag]
         );
       }

       continue; // Ticket inséré — passer à la ligne suivante du CSV
       =============================================================================
      */

      // 1. Insert details
      const insertSql = `
        INSERT INTO tickets (num_ticket, date, time, title, description)
        VALUES (?, ?, ?, ?, ?)
      `;
      const result = await sqliteRun(insertSql, [
        numTicket,
        date,
        time,
        title,
        description
      ]);
      const ticketId = result.lastID;

      // 2. Resolve status ID
      const statusId = await resolveStatusId(status);

      // 3. Resolve priority ID
      const priorityRow = await sqliteGet("SELECT id FROM priorities WHERE name = ?", [priority]);
      const priorityId = priorityRow ? priorityRow.id : 2;

      // 4. Insert historical logs
      const statusHistorySql = `
        INSERT INTO ticket_statuses (ticket_id, status_id, date, time)
        VALUES (?, ?, ?, ?)
      `;
      await sqliteRun(statusHistorySql, [ticketId, statusId, date, time]);

      const priorityHistorySql = `
        INSERT INTO ticket_priorities (ticket_id, priority_id, date, time)
        VALUES (?, ?, ?, ?)
      `;
      await sqliteRun(priorityHistorySql, [ticketId, priorityId, date, time]);

      // 5. Insert assets
      if (items.length > 0) {
        const assetSql = `INSERT OR IGNORE INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`;
        for (const tag of items) {
          await sqliteRun(assetSql, [ticketId, tag]);
        }
      }
    }
    await sqliteRun('COMMIT');
  } catch (error) {
    await sqliteRun('ROLLBACK');
    throw error;
  }
};

// Clear all tickets data for db reset
export const clearAllTicketsData = async () => {
  await sqliteRun('DELETE FROM ticket_assets');
  await sqliteRun('DELETE FROM ticket_statuses');
  await sqliteRun('DELETE FROM ticket_priorities');
  await sqliteRun('DELETE FROM tickets');
  try {
    await sqliteRun('DELETE FROM sqlite_sequence WHERE name IN ("tickets", "ticket_assets", "ticket_statuses", "ticket_priorities")');
  } catch (seqError) {
    // Sequence table entries might not exist yet
  }
};

// Resolve status ID from canonical English name, then from any localized translation
export const resolveStatusId = async (statusString) => {
  if (!statusString) {
    const defaultRow = await sqliteGet("SELECT id FROM statuses WHERE name = 'New'");
    return defaultRow ? defaultRow.id : 1;
  }

  const clean = String(statusString).trim().toLowerCase();

  // 1. Match canonical English name in statuses table
  const statusRow = await sqliteGet("SELECT id FROM statuses WHERE LOWER(name) = ?", [clean]);
  if (statusRow) return statusRow.id;

  // 2. Match any localized name in kanban_status_name (any language)
  const nameRow = await sqliteGet("SELECT status_id FROM kanban_status_name WHERE LOWER(name) = ?", [clean]);
  if (nameRow) return nameRow.status_id;

  // 3. Fallback: default to 'New'
  const defaultRow = await sqliteGet("SELECT id FROM statuses WHERE name = 'New'");
  return defaultRow ? defaultRow.id : 1;
};

// Get full status history for a ticket
// The localized label shown is the first available translation across all languages
export const getTicketStatusHistory = async (ticketId) => {
  const sql = `
    SELECT
      ts.id,
      ts.date,
      ts.time,
      ts.comment,
      s.name  AS status_en,
      ksn.name AS status_localized
    FROM ticket_statuses ts
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN kanban_status_name ksn ON ksn.status_id = s.id
    WHERE ts.ticket_id = ?
    GROUP BY ts.id
    ORDER BY ts.id ASC
  `;
  return sqliteAll(sql, [ticketId]);
};

// Update ticket status with comment
export const updateTicketStatus = async (ticketId, statusName, comment, date, time) => {
  const statusId = await resolveStatusId(statusName);
  
  const sql = `
    INSERT INTO ticket_statuses (ticket_id, status_id, comment, date, time)
    VALUES (?, ?, ?, ?, ?)
  `;
  return sqliteRun(sql, [ticketId, statusId, comment || '', date, time]);
};

// Get kanban settings: per-status color + all localized names grouped by language
export const getKanbanSettings = async () => {
  const sql = `
    SELECT
      s.id        AS status_id,
      s.name      AS status_en,
      ks.color_hex AS bg_color,
      ksn.name     AS name,
      l.code       AS language_code,
      l.id         AS language_id
    FROM statuses s
    LEFT JOIN kanban_settings ks      ON ks.status_id   = s.id
    LEFT JOIN kanban_status_name ksn  ON ksn.status_id  = s.id
    LEFT JOIN languages l             ON l.id           = ksn.language_id
    ORDER BY s.id ASC, l.id ASC
  `;
  return sqliteAll(sql);
};

// Update kanban settings: only stores color_hex per status
export const updateKanbanSettings = async (settings) => {
  // settings is an array of { status_id, bg_color }
  for (const item of settings) {
    const { status_id, bg_color } = item;
    if (!status_id) continue;

    await sqliteRun(`
      INSERT INTO kanban_settings (status_id, color_hex)
      VALUES (?, ?)
      ON CONFLICT(status_id) DO UPDATE SET color_hex = excluded.color_hex
    `, [status_id, bg_color]);
  }
};

// Get all languages
export const getAllLanguages = async () => {
  return sqliteAll('SELECT id, code, name FROM languages ORDER BY id ASC');
};

// Insert a new language
export const insertLanguage = async (code, name) => {
  return sqliteRun('INSERT OR REPLACE INTO languages (code, name) VALUES (?, ?)', [code.toLowerCase().trim(), name.trim()]);
};

// Get all localized status name translations
export const getAllStatusNames = async () => {
  const sql = `
    SELECT
      ksn.id,
      ksn.status_id,
      s.name   AS status_en,
      ksn.name AS localized_name,
      ksn.language_id,
      l.code   AS language_code,
      l.name   AS language_name
    FROM kanban_status_name ksn
    JOIN statuses  s ON s.id = ksn.status_id
    JOIN languages l ON l.id = ksn.language_id
    ORDER BY s.id ASC, l.id ASC
  `;
  return sqliteAll(sql);
};

// Upsert a localized status name translation
export const upsertStatusName = async (statusId, languageCode, name) => {
  // Ensure language exists
  await sqliteRun('INSERT OR IGNORE INTO languages (code) VALUES (?)', [languageCode]);
  const langRow = await sqliteGet('SELECT id FROM languages WHERE code = ?', [languageCode]);
  const langId = langRow.id;

  await sqliteRun(`
    INSERT INTO kanban_status_name (status_id, name, language_id)
    VALUES (?, ?, ?)
    ON CONFLICT(status_id, language_id) DO UPDATE SET name = excluded.name
  `, [statusId, name, langId]);
};

// Delete a localized status name translation by id
export const deleteStatusName = async (id) => {
  return sqliteRun('DELETE FROM kanban_status_name WHERE id = ?', [id]);
};

// Get all statuses (canonical English names)
export const getAllStatuses = async () => {
  return sqliteAll('SELECT id, name FROM statuses ORDER BY id ASC');
};

// ============================================================================
// NEW COMPREHENSIVE CRUD OPERATIONS FOR TICKETS
// ============================================================================

// UPDATE: Update entire ticket (title, description only - use dedicated functions for status/priority)
export const updateTicket = async (ticketId, title, description) => {
  const sql = `
    UPDATE tickets
    SET title = ?, description = ?
    WHERE id = ?
  `;
  return sqliteRun(sql, [title, description, ticketId]);
};

// UPDATE: Change ticket title only
export const updateTicketTitle = async (ticketId, title) => {
  const sql = `UPDATE tickets SET title = ? WHERE id = ?`;
  return sqliteRun(sql, [title, ticketId]);
};

// UPDATE: Change ticket description only
export const updateTicketDescription = async (ticketId, description) => {
  const sql = `UPDATE tickets SET description = ? WHERE id = ?`;
  return sqliteRun(sql, [description, ticketId]);
};

// UPDATE: Change ticket priority (adds to history)
export const updateTicketPriority = async (ticketId, priorityName, date, time) => {
  const priorityRow = await sqliteGet("SELECT id FROM priorities WHERE name = ?", [priorityName]);
  const priorityId = priorityRow ? priorityRow.id : 2;
  
  const sql = `
    INSERT INTO ticket_priorities (ticket_id, priority_id, date, time)
    VALUES (?, ?, ?, ?)
  `;
  return sqliteRun(sql, [ticketId, priorityId, date, time]);
};

// DELETE: Delete a ticket (cascade deletes its assets, statuses, priorities)
export const deleteTicket = async (ticketId) => {
  const sql = `DELETE FROM tickets WHERE id = ?`;
  return sqliteRun(sql, [ticketId]);
};

// FILTER: Get tickets by status name
export const getTicketsByStatus = async (statusName) => {
  const sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    WHERE s.name = ? OR s.name IS NULL
    GROUP BY t.id
    ORDER BY t.id DESC
  `;
  return sqliteAll(sql, [statusName]);
};

// FILTER: Get tickets by priority name
export const getTicketsByPriority = async (priorityName) => {
  const sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    WHERE p.name = ?
    GROUP BY t.id
    ORDER BY t.id DESC
  `;
  return sqliteAll(sql, [priorityName]);
};

// FILTER: Search tickets by title or description (contains search)
export const searchTickets = async (query) => {
  const searchTerm = `%${query}%`;
  const sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    WHERE t.title LIKE ? OR t.description LIKE ?
    GROUP BY t.id
    ORDER BY t.id DESC
  `;
  return sqliteAll(sql, [searchTerm, searchTerm]);
};

// FILTER: Get tickets with pagination and optional sorting
export const getTicketsWithPagination = async (limit = 10, offset = 0, sortBy = 'id', sortOrder = 'DESC') => {
  const validSortColumns = ['id', 'num_ticket', 'date', 'time', 'title', 'status', 'priority'];
  const validOrders = ['ASC', 'DESC'];
  
  const sort = validSortColumns.includes(sortBy) ? sortBy : 'id';
  const order = validOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
  
  const sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    GROUP BY t.id
    ORDER BY ${sort} ${order}
    LIMIT ? OFFSET ?
  `;
  return sqliteAll(sql, [limit, offset]);
};

// STATS: Count total tickets
export const countTickets = async () => {
  const row = await sqliteGet(`SELECT COUNT(*) as count FROM tickets`);
  return row?.count || 0;
};

// STATS: Count tickets by status
export const countTicketsByStatus = async () => {
  const sql = `
    SELECT 
      s.name as status, 
      COUNT(t.id) as count
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    GROUP BY s.name
    ORDER BY s.name
  `;
  return sqliteAll(sql);
};

// STATS: Count tickets by priority
export const countTicketsByPriority = async () => {
  const sql = `
    SELECT 
      p.name as priority, 
      COUNT(t.id) as count
    FROM tickets t
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    GROUP BY p.name
    ORDER BY p.name
  `;
  return sqliteAll(sql);
};

// STATS: Get comprehensive ticket statistics
export const getTicketsStatistics = async () => {
  const totalCount = await countTickets();
  const byStatus = await countTicketsByStatus();
  const byPriority = await countTicketsByPriority();
  
  return {
    total: totalCount,
    byStatus,
    byPriority
  };
};

// ASSETS: Get all assets for a ticket
export const getTicketAssets = async (ticketId) => {
  const sql = `SELECT asset_tag FROM ticket_assets WHERE ticket_id = ? ORDER BY asset_tag`;
  const rows = await sqliteAll(sql, [ticketId]);
  return rows.map(r => r.asset_tag);
};

// ASSETS: Add a single asset to a ticket
export const addAssetToTicket = async (ticketId, assetTag) => {
  const sql = `INSERT OR IGNORE INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`;
  return sqliteRun(sql, [ticketId, assetTag]);
};

// ASSETS: Remove an asset from a ticket
export const removeAssetFromTicket = async (ticketId, assetTag) => {
  const sql = `DELETE FROM ticket_assets WHERE ticket_id = ? AND asset_tag = ?`;
  return sqliteRun(sql, [ticketId, assetTag]);
};

// ASSETS: Replace all assets for a ticket (clear old, add new)
export const replaceTicketAssets = async (ticketId, assetTags) => {
  // Delete all existing assets
  await sqliteRun(`DELETE FROM ticket_assets WHERE ticket_id = ?`, [ticketId]);
  
  // Insert new assets
  if (assetTags && assetTags.length > 0) {
    const sql = `INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)`;
    for (const tag of assetTags) {
      await sqliteRun(sql, [ticketId, tag]);
    }
  }
};

// Get all priorities (canonical English names)
export const getAllPriorities = async () => {
  return sqliteAll('SELECT id, name FROM priorities ORDER BY id ASC');
};

// FILTER: Advanced filter with multiple criteria
export const filterTickets = async (statusName = null, priorityName = null, searchQuery = null, limit = 10, offset = 0) => {
  let sql = `
    SELECT 
      t.*, 
      s.name as status, 
      p.name as priority,
      GROUP_CONCAT(ta.asset_tag) as assets
    FROM tickets t
    LEFT JOIN (
      SELECT ts1.*
      FROM ticket_statuses ts1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_statuses
        GROUP BY ticket_id
      ) ts2 ON ts1.id = ts2.max_id
    ) ts ON t.id = ts.ticket_id
    LEFT JOIN statuses s ON ts.status_id = s.id
    LEFT JOIN (
      SELECT tp1.*
      FROM ticket_priorities tp1
      INNER JOIN (
        SELECT ticket_id, MAX(id) as max_id
        FROM ticket_priorities
        GROUP BY ticket_id
      ) tp2 ON tp1.id = tp2.max_id
    ) tp ON t.id = tp.ticket_id
    LEFT JOIN priorities p ON tp.priority_id = p.id
    LEFT JOIN ticket_assets ta ON t.id = ta.ticket_id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (statusName) {
    sql += ` AND s.name = ?`;
    params.push(statusName);
  }
  
  if (priorityName) {
    sql += ` AND p.name = ?`;
    params.push(priorityName);
  }
  
  if (searchQuery) {
    sql += ` AND (t.title LIKE ? OR t.description LIKE ?)`;
    params.push(`%${searchQuery}%`, `%${searchQuery}%`);
  }
  
  sql += ` GROUP BY t.id ORDER BY t.id DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);
  
  return sqliteAll(sql, params);
};

