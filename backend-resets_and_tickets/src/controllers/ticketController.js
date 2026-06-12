import * as ticketDao from '../dao/ticketDao.js';
import { findAssetByTag } from '../config/snipeClient.js';


// Get all tickets
export const getTickets = async (req, res) => {
  try {
    const rows = await ticketDao.getAllTickets();
    const tickets = rows.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',') : []
    }));
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get a single ticket
export const getTicketById = async (req, res) => {
  const { id } = req.params;
  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json({
      id: ticket.id,
      num_ticket: ticket.num_ticket || ticket.id,
      date: ticket.date || '',
      time: ticket.time || '',
      title: ticket.title || '',
      description: ticket.description || '',
      status: ticket.status || 'New',
      priority: ticket.priority || 'Medium',
      items: ticket.items,
      status_history: ticket.status_history || []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new ticket
export const createTicket = async (req, res) => {
  const { date, time, title, description, status, priority, items } = req.body;

  const missing = [];
  if (!String(title || '').trim()) missing.push('title');
  if (!String(description || '').trim()) missing.push('description');
  if (!String(status || '').trim()) missing.push('status');
  if (!String(priority || '').trim()) missing.push('priority');

  if (missing.length > 0) {
    return res.status(400).json({ error: `Les champs suivants sont obligatoires : ${missing.join(', ')}` });
  }

  // Vérification de l'existence des assets dans Snipe-IT
  if (Array.isArray(items) && items.length > 0) {
    const notFound = [];
    for (const tag of items) {
      const asset = await findAssetByTag(tag);
      if (!asset) notFound.push(tag);
    }
    if (notFound.length > 0) {
      return res.status(422).json({
        error: `Asset(s) introuvable(s) dans Snipe-IT : ${notFound.join(', ')}`
      });
    }
  }

  try {
    const nextNum = await ticketDao.getNextTicketNum();
    const formattedDate = date || new Date().toLocaleDateString('fr-FR');
    const formattedTime = time || new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const ticketId = await ticketDao.insertTicket(
      nextNum,
      formattedDate,
      formattedTime,
      title,
      description || '',
      status || 'New',
      priority || 'Medium',
      items
    );

    res.status(201).json({
      message: 'Ticket created successfully',
      ticketId,
      num_ticket: nextNum
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bulk import tickets
export const bulkImportTickets = async (req, res) => {
  const tickets = req.body;

  if (!Array.isArray(tickets)) {
    return res.status(400).json({ error: 'Payload must be an array of tickets' });
  }

  const valid = [];
  const skipped = [];
  const warnings = [];

  for (const ticket of tickets) {
    const title = String(ticket.title || '').trim();
    const description = String(ticket.description || '').trim();
    const status = String(ticket.status || '').trim();
    const priority = String(ticket.priority || '').trim();

    // Enforce presence of title, description, status, and priority
    if (!title || !description || !status || !priority) {
      const missingFields = [];
      if (!title) missingFields.push('titre');
      if (!description) missingFields.push('description');
      if (!status) missingFields.push('statut');
      if (!priority) missingFields.push('priorité');

      skipped.push({
        ticket: ticket.num_ticket || ticket.title || 'Sans titre',
        reason: `Champs requis manquants : ${missingFields.join(', ')}.`
      });
      continue;
    }

    const rawItems = Array.isArray(ticket.items) ? ticket.items : [];
    
    /* 
     ========================================================================
     STRATÉGIE A : ACCEPTATION PARTIELLE (Active par défaut)
     - Filtre les éléments vides.
     - Si au moins un équipement existe dans Snipe-IT, le ticket est importé 
       avec les équipements valides trouvés (les autres sont ignorés).
     - Si aucun équipement valide n'est trouvé, toute la ligne est rejetée.
     ========================================================================
    */
    const items = rawItems.map(tag => String(tag).trim()).filter(Boolean);

    if (items.length === 0) {
      skipped.push({
        ticket: ticket.num_ticket || ticket.title || 'Sans titre',
        reason: 'Aucun équipement sélectionné.'
      });
      continue;
    }

    const foundTags = [];
    const notFoundTags = [];

    for (const tag of items) {
      const asset = await findAssetByTag(tag);
      if (asset) {
        foundTags.push(tag);
      } else {
        notFoundTags.push(tag);
      }
    }

    if (foundTags.length > 0) {
      ticket.items = foundTags;
      valid.push(ticket);

      if (notFoundTags.length > 0) {
        warnings.push({
          ticket: ticket.num_ticket || ticket.title,
          message: `Équipement(s) ignoré(s) (introuvable dans Snipe-IT) : ${notFoundTags.join(', ')}`
        });
      }
    } else {
      skipped.push({
        ticket: ticket.num_ticket || ticket.title || 'Sans titre',
        reason: `Aucun équipement trouvé dans Snipe-IT parmi : ${notFoundTags.join(', ')}`
      });
    }

    /* 
     ========================================================================
     STRATÉGIE B : VALIDATION STRICTE (Commentée, prête à être activée)
     Pour passer à cette stratégie, commentez la Stratégie A ci-dessus 
     et décommentez le bloc ci-dessous.
     
     Règles appliquées :
     1. Si un équipement dans items n'est pas disponible, on rejette toute la ligne.
     2. Si un équipement dans items est vide, on l'ignore mais on insère quand même la ligne.
     3. La règle 1 prend l'avantage si les deux cas de figure se présentent sur la même ligne.
     ========================================================================
     
     const items = rawItems.map(tag => String(tag).trim()).filter(Boolean);

     if (items.length === 0) {
       skipped.push({
         ticket: ticket.num_ticket || ticket.title || 'Sans titre',
         reason: 'Aucun équipement sélectionné.'
       });
       continue;
     }

     let hasInvalidAsset = false;
     const notFoundTags = [];

     for (const tag of items) {
       const asset = await findAssetByTag(tag);
       if (!asset) {
         hasInvalidAsset = true;
         notFoundTags.push(tag);
       }
     }

     if (hasInvalidAsset) {
       skipped.push({
         ticket: ticket.num_ticket || ticket.title || 'Sans titre',
         reason: `Équipement(s) introuvable(s) dans Snipe-IT : ${notFoundTags.join(', ')} (la ligne entière a été rejetée)`
       });
     } else {
       ticket.items = items;
       valid.push(ticket);
     }
     ========================================================================
    */
  }

  try {
    if (valid.length > 0) {
      await ticketDao.executeBulkImport(valid);
    }
    res.json({
      message: 'Import terminé',
      inserted: valid.length,
      skipped: skipped.length,
      skippedDetails: skipped,
      warnings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update a ticket's status with comment
export const changeTicketStatus = async (req, res) => {
  const { id } = req.params;
  const { status, comment } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  try {
    const formattedDate = new Date().toLocaleDateString('fr-FR');
    const formattedTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    await ticketDao.updateTicketStatus(id, status, comment || '', formattedDate, formattedTime);
    res.json({ message: 'Ticket status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get kanban settings
export const getSettings = async (req, res) => {
  try {
    const settings = await ticketDao.getKanbanSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update kanban settings
export const updateSettings = async (req, res) => {
  const settings = req.body;
  if (!Array.isArray(settings)) {
    return res.status(400).json({ error: 'Payload must be an array of settings' });
  }

  try {
    await ticketDao.updateKanbanSettings(settings);
    res.json({ message: 'Kanban settings updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// --- Language & Status Names Management ---

export const getLanguages = async (req, res) => {
  try {
    const languages = await ticketDao.getAllLanguages();
    res.json(languages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStatuses = async (req, res) => {
  try {
    const statuses = await ticketDao.getAllStatuses();
    res.json(statuses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStatusNames = async (req, res) => {
  try {
    const names = await ticketDao.getAllStatusNames();
    res.json(names);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const upsertStatusNameHandler = async (req, res) => {
  const { statusId, languageCode, name } = req.body;
  if (!statusId || !languageCode || !name) {
    return res.status(400).json({ error: 'statusId, languageCode and name are required' });
  }
  try {
    await ticketDao.upsertStatusName(Number(statusId), languageCode, name);
    res.json({ message: 'Status name saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStatusNameHandler = async (req, res) => {
  const { id } = req.params;
  try {
    await ticketDao.deleteStatusName(id);
    res.json({ message: 'Status name deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createLanguageHandler = async (req, res) => {
  const { code, name } = req.body;
  if (!code || !name) {
    return res.status(400).json({ error: 'code and name are required' });
  }
  try {
    await ticketDao.insertLanguage(code, name);
    res.json({ message: 'Language saved successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// NEW COMPREHENSIVE CRUD HANDLERS FOR TICKETS
// ============================================================================

// UPDATE: Update a ticket (title and description)
export const updateTicket = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'title and description are required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticketDao.updateTicket(ticket.id, title.trim(), description.trim());
    res.json({ message: 'Ticket updated successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE: Partial update a ticket (PATCH)
export const partialUpdateTicket = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  if (!title && !description) {
    return res.status(400).json({ error: 'At least one field (title or description) is required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const finalTitle = title !== undefined ? title.trim() : ticket.title;
    const finalDescription = description !== undefined ? description.trim() : ticket.description;

    await ticketDao.updateTicket(ticket.id, finalTitle, finalDescription);
    res.json({ message: 'Ticket updated successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE: Delete a ticket
export const deleteTicketHandler = async (req, res) => {
  const { id } = req.params;

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticketDao.deleteTicket(ticket.id);
    res.json({ message: 'Ticket deleted successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE: Change ticket title only
export const updateTicketTitle = async (req, res) => {
  const { id } = req.params;
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticketDao.updateTicketTitle(ticket.id, title.trim());
    res.json({ message: 'Ticket title updated successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE: Change ticket description only
export const updateTicketDescription = async (req, res) => {
  const { id } = req.params;
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'description is required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticketDao.updateTicketDescription(ticket.id, description.trim());
    res.json({ message: 'Ticket description updated successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE: Change ticket priority
export const updateTicketPriorityHandler = async (req, res) => {
  const { id } = req.params;
  const { priority } = req.body;

  if (!priority) {
    return res.status(400).json({ error: 'priority is required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const formattedDate = new Date().toLocaleDateString('fr-FR');
    const formattedTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    await ticketDao.updateTicketPriority(ticket.id, priority.trim(), formattedDate, formattedTime);
    res.json({ message: 'Ticket priority updated successfully', ticketId: ticket.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILTER: Get tickets by status
export const getTicketsByStatusHandler = async (req, res) => {
  const { status } = req.params;

  try {
    const tickets = await ticketDao.getTicketsByStatus(status);
    const formattedTickets = tickets.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',').filter(Boolean) : []
    }));
    res.json(formattedTickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILTER: Get tickets by priority
export const getTicketsByPriorityHandler = async (req, res) => {
  const { priority } = req.params;

  try {
    const tickets = await ticketDao.getTicketsByPriority(priority);
    const formattedTickets = tickets.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',').filter(Boolean) : []
    }));
    res.json(formattedTickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// SEARCH: Search tickets by title or description
export const searchTicketsHandler = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim() === '') {
    return res.status(400).json({ error: 'Search query (q) is required' });
  }

  try {
    const tickets = await ticketDao.searchTickets(q.trim());
    const formattedTickets = tickets.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',').filter(Boolean) : []
    }));
    res.json(formattedTickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILTER: Advanced filter with multiple criteria
export const filterTicketsHandler = async (req, res) => {
  const { status, priority, search, limit = 10, offset = 0 } = req.query;

  try {
    const tickets = await ticketDao.filterTickets(status || null, priority || null, search || null, parseInt(limit), parseInt(offset));
    const formattedTickets = tickets.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',').filter(Boolean) : []
    }));
    res.json(formattedTickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PAGINATION: Get tickets with pagination
export const getTicketsWithPaginationHandler = async (req, res) => {
  const { limit = 10, offset = 0, sort = 'id', order = 'DESC' } = req.query;

  try {
    const tickets = await ticketDao.getTicketsWithPagination(parseInt(limit), parseInt(offset), sort, order);
    const formattedTickets = tickets.map(row => ({
      id: row.id,
      num_ticket: row.num_ticket || row.id,
      date: row.date || '',
      time: row.time || '',
      title: row.title || '',
      description: row.description || '',
      status: row.status || 'New',
      priority: row.priority || 'Medium',
      items: row.assets ? row.assets.split(',').filter(Boolean) : []
    }));
    res.json(formattedTickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATS: Get ticket statistics
export const getTicketsStatsHandler = async (req, res) => {
  try {
    const stats = await ticketDao.getTicketsStatistics();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATS: Count total tickets
export const countTicketsHandler = async (req, res) => {
  try {
    const count = await ticketDao.countTickets();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATS: Count tickets by status
export const countTicketsByStatusHandler = async (req, res) => {
  try {
    const counts = await ticketDao.countTicketsByStatus();
    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATS: Count tickets by priority
export const countTicketsByPriorityHandler = async (req, res) => {
  try {
    const counts = await ticketDao.countTicketsByPriority();
    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ASSETS: Get all assets for a ticket
export const getTicketAssetsHandler = async (req, res) => {
  const { id } = req.params;

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const assets = await ticketDao.getTicketAssets(ticket.id);
    res.json({ assets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ASSETS: Add an asset to a ticket
export const addAssetToTicketHandler = async (req, res) => {
  const { id } = req.params;
  const { assetTag } = req.body;

  if (!assetTag) {
    return res.status(400).json({ error: 'assetTag is required' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Verify asset exists in Snipe-IT
    const asset = await findAssetByTag(assetTag.trim());
    if (!asset) {
      return res.status(422).json({ error: `Asset not found in Snipe-IT: ${assetTag}` });
    }

    await ticketDao.addAssetToTicket(ticket.id, assetTag.trim());
    res.json({ message: 'Asset added successfully', ticketId: ticket.id, assetTag: assetTag.trim() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ASSETS: Remove an asset from a ticket
export const removeAssetFromTicketHandler = async (req, res) => {
  const { id, assetTag } = req.params;

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticketDao.removeAssetFromTicket(ticket.id, assetTag);
    res.json({ message: 'Asset removed successfully', ticketId: ticket.id, assetTag });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ASSETS: Replace all assets for a ticket
export const replaceTicketAssetsHandler = async (req, res) => {
  const { id } = req.params;
  const { items } = req.body;

  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'items must be an array of asset tags' });
  }

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Verify all assets exist in Snipe-IT
    if (items.length > 0) {
      const notFound = [];
      for (const tag of items) {
        const asset = await findAssetByTag(tag);
        if (!asset) notFound.push(tag);
      }
      if (notFound.length > 0) {
        return res.status(422).json({ error: `Assets not found in Snipe-IT: ${notFound.join(', ')}` });
      }
    }

    await ticketDao.replaceTicketAssets(ticket.id, items);
    res.json({ message: 'Assets replaced successfully', ticketId: ticket.id, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATUS: Get ticket status history
export const getTicketHistoryHandler = async (req, res) => {
  const { id } = req.params;

  try {
    const ticket = await ticketDao.getTicketByIdOrNum(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const history = await ticketDao.getTicketStatusHistory(ticket.id);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET: Get all statuses available
export const getStatusesListHandler = async (req, res) => {
  try {
    const statuses = await ticketDao.getAllStatuses();
    res.json(statuses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET: Get all priorities available
export const getPrioritiesListHandler = async (req, res) => {
  try {
    const priorities = await ticketDao.getAllPriorities();
    res.json(priorities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
