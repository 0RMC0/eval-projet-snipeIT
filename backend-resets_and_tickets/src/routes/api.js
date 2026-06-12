import express from 'express';
import { 
  getTickets, 
  getTicketById, 
  createTicket, 
  bulkImportTickets,
  changeTicketStatus,
  getSettings,
  updateSettings,
  getLanguages,
  getStatuses,
  getStatusNames,
  upsertStatusNameHandler,
  deleteStatusNameHandler,
  createLanguageHandler,
  // New CRUD handlers
  updateTicket,
  partialUpdateTicket,
  deleteTicketHandler,
  updateTicketTitle,
  updateTicketDescription,
  updateTicketPriorityHandler,
  getTicketsByStatusHandler,
  getTicketsByPriorityHandler,
  searchTicketsHandler,
  filterTicketsHandler,
  getTicketsWithPaginationHandler,
  getTicketsStatsHandler,
  countTicketsHandler,
  countTicketsByStatusHandler,
  countTicketsByPriorityHandler,
  getTicketAssetsHandler,
  addAssetToTicketHandler,
  removeAssetFromTicketHandler,
  replaceTicketAssetsHandler,
  getTicketHistoryHandler,
  getStatusesListHandler,
  getPrioritiesListHandler
} from '../controllers/ticketController.js';
import { resetData } from '../controllers/resetController.js';

const router = express.Router();

// ============================================================================
// CORE TICKET ENDPOINTS (CRUD - Create, Read, Update, Delete)
// ============================================================================

// GET - Retrieve all tickets (with optional pagination)
router.get('/tickets', getTickets);

// GET - Retrieve a single ticket by ID or ticket number
router.get('/tickets/:id', getTicketById);

// POST - Create a new ticket
router.post('/tickets', createTicket);

// PUT - Update entire ticket (full update)
router.put('/tickets/:id', updateTicket);

// PATCH - Partial update of a ticket
router.patch('/tickets/:id', partialUpdateTicket);

// DELETE - Delete a ticket
router.delete('/tickets/:id', deleteTicketHandler);

// ============================================================================
// TICKET FIELD-SPECIFIC ENDPOINTS
// ============================================================================

// PUT - Update ticket title only
router.put('/tickets/:id/title', updateTicketTitle);

// PUT - Update ticket description only
router.put('/tickets/:id/description', updateTicketDescription);

// PUT - Update ticket status with comment
router.put('/tickets/:id/status', changeTicketStatus);

// PUT - Update ticket priority
router.put('/tickets/:id/priority', updateTicketPriorityHandler);

// ============================================================================
// TICKET FILTERING & SEARCH ENDPOINTS
// ============================================================================

// GET - Search tickets by title or description
// Usage: GET /api/tickets/search?q=keyword
router.get('/tickets-search', searchTicketsHandler);

// GET - Advanced filter (status, priority, search, pagination)
// Usage: GET /api/tickets-filter?status=Open&priority=High&search=keyword&limit=10&offset=0
router.get('/tickets-filter', filterTicketsHandler);

// GET - Tickets by specific status
// Usage: GET /api/tickets-status/Open
router.get('/tickets-status/:status', getTicketsByStatusHandler);

// GET - Tickets by specific priority
// Usage: GET /api/tickets-priority/High
router.get('/tickets-priority/:priority', getTicketsByPriorityHandler);

// GET - Get tickets with pagination and sorting
// Usage: GET /api/tickets-paginated?limit=10&offset=0&sort=id&order=DESC
router.get('/tickets-paginated', getTicketsWithPaginationHandler);

// ============================================================================
// TICKET STATISTICS & REPORTING ENDPOINTS
// ============================================================================

// GET - Get comprehensive ticket statistics
router.get('/tickets-stats', getTicketsStatsHandler);

// GET - Count total tickets
router.get('/tickets-count', countTicketsHandler);

// GET - Count tickets grouped by status
router.get('/tickets-count-status', countTicketsByStatusHandler);

// GET - Count tickets grouped by priority
router.get('/tickets-count-priority', countTicketsByPriorityHandler);

// ============================================================================
// TICKET ASSET MANAGEMENT ENDPOINTS
// ============================================================================

// GET - Get all assets for a ticket
router.get('/tickets/:id/assets', getTicketAssetsHandler);

// POST - Add a single asset to a ticket
router.post('/tickets/:id/assets', addAssetToTicketHandler);

// PUT - Replace all assets for a ticket
router.put('/tickets/:id/assets', replaceTicketAssetsHandler);

// DELETE - Remove a specific asset from a ticket
router.delete('/tickets/:id/assets/:assetTag', removeAssetFromTicketHandler);

// ============================================================================
// TICKET HISTORY & METADATA ENDPOINTS
// ============================================================================

// GET - Get ticket status history (change log)
router.get('/tickets/:id/history', getTicketHistoryHandler);

// ============================================================================
// TICKET BULK OPERATIONS
// ============================================================================

// POST - Bulk import tickets from file/array
router.post('/tickets/bulk', bulkImportTickets);

// ============================================================================
// REFERENCE DATA ENDPOINTS (Statuses, Priorities, etc.)
// ============================================================================

// GET - Get all available statuses
router.get('/statuses', getStatusesListHandler);

// GET - Get all available priorities
router.get('/priorities', getPrioritiesListHandler);

// ============================================================================
// KANBAN & SETTINGS ENDPOINTS
// ============================================================================

// GET - Get kanban settings (colors, status names, etc.)
router.get('/kanban/settings', getSettings);

// PUT - Update kanban settings
router.put('/kanban/settings', updateSettings);

// GET - Get all languages
router.get('/kanban/languages', getLanguages);

// POST - Create a new language
router.post('/kanban/languages', createLanguageHandler);

// GET - Get all available statuses for kanban
router.get('/kanban/statuses', getStatuses);

// GET - Get all localized status names
router.get('/kanban/status-names', getStatusNames);

// PUT - Upsert a localized status name
router.put('/kanban/status-names', upsertStatusNameHandler);

// DELETE - Delete a localized status name by ID
router.delete('/kanban/status-names/:id', deleteStatusNameHandler);

// ============================================================================
// SYSTEM ENDPOINTS
// ============================================================================

// POST - Reset all data (use with caution)
router.post('/reset', resetData);

export default router;
