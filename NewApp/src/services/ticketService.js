import { backendApi } from '../api/client.js';

// ============================================================================
// CORE CRUD OPERATIONS
// ============================================================================

/** Get all tickets */
export const getTickets = async () => {
  const res = await backendApi.get('/tickets');
  return res.data || [];
};

/** Get a single ticket by ID or ticket number */
export const getTicketById = async (id) => {
  const res = await backendApi.get(`/tickets/${id}`);
  return res.data;
};

/** Create a new ticket */
export const createTicket = async (ticketData) => {
  const res = await backendApi.post('/tickets', ticketData);
  return res.data;
};

/** Update entire ticket (title and description) */
export const updateTicket = async (id, updateData) => {
  const res = await backendApi.put(`/tickets/${id}`, updateData);
  return res.data;
};

/** Partial update of a ticket */
export const partialUpdateTicket = async (id, updateData) => {
  const res = await backendApi.patch(`/tickets/${id}`, updateData);
  return res.data;
};

/** Delete a ticket */
export const deleteTicket = async (id) => {
  const res = await backendApi.delete(`/tickets/${id}`);
  return res.data;
};

// ============================================================================
// TICKET FIELD OPERATIONS
// ============================================================================

/** Update ticket title only */
export const updateTicketTitle = async (id, title) => {
  const res = await backendApi.put(`/tickets/${id}/title`, { title });
  return res.data;
};

/** Update ticket description only */
export const updateTicketDescription = async (id, description) => {
  const res = await backendApi.put(`/tickets/${id}/description`, { description });
  return res.data;
};

/** Update ticket status */
export const updateTicketStatus = async (id, status, comment = '') => {
  const res = await backendApi.put(`/tickets/${id}/status`, { status, comment });
  return res.data;
};

/** Update ticket priority */
export const updateTicketPriority = async (id, priority) => {
  const res = await backendApi.put(`/tickets/${id}/priority`, { priority });
  return res.data;
};

/** Get ticket status history */
export const getTicketHistory = async (id) => {
  const res = await backendApi.get(`/tickets/${id}/history`);
  return res.data;
};

// ============================================================================
// SEARCH & FILTERING
// ============================================================================

/** Search tickets by title or description */
export const searchTickets = async (query) => {
  const res = await backendApi.get('/tickets-search', { params: { q: query } });
  return res.data || [];
};

/** Filter tickets by status */
export const getTicketsByStatus = async (status) => {
  const res = await backendApi.get(`/tickets-status/${status}`);
  return res.data || [];
};

/** Filter tickets by priority */
export const getTicketsByPriority = async (priority) => {
  const res = await backendApi.get(`/tickets-priority/${priority}`);
  return res.data || [];
};

/** Advanced filter with multiple criteria */
export const filterTickets = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.append('status', filters.status);
  if (filters.priority) params.append('priority', filters.priority);
  if (filters.search) params.append('search', filters.search);
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.offset !== undefined) params.append('offset', filters.offset);
  
  const res = await backendApi.get('/tickets-filter', { params });
  return res.data || [];
};

/** Get paginated tickets with optional sorting */
export const getTicketsWithPagination = async (options = {}) => {
  const params = {
    limit: options.limit || 10,
    offset: options.offset || 0,
    sort: options.sort || 'id',
    order: options.order || 'DESC'
  };
  
  const res = await backendApi.get('/tickets-paginated', { params });
  return res.data || [];
};

// ============================================================================
// STATISTICS & REPORTING
// ============================================================================

/** Get comprehensive ticket statistics */
export const getTicketsStatistics = async () => {
  const res = await backendApi.get('/tickets-stats');
  return res.data;
};

/** Get total ticket count */
export const countTickets = async () => {
  const res = await backendApi.get('/tickets-count');
  return res.data?.count || 0;
};

/** Get ticket count by status */
export const countTicketsByStatus = async () => {
  const res = await backendApi.get('/tickets-count-status');
  return res.data || [];
};

/** Get ticket count by priority */
export const countTicketsByPriority = async () => {
  const res = await backendApi.get('/tickets-count-priority');
  return res.data || [];
};

// ============================================================================
// ASSET MANAGEMENT
// ============================================================================

/** Get all assets for a ticket */
export const getTicketAssets = async (id) => {
  const res = await backendApi.get(`/tickets/${id}/assets`);
  return res.data?.assets || [];
};

/** Add an asset to a ticket */
export const addAssetToTicket = async (id, assetTag) => {
  const res = await backendApi.post(`/tickets/${id}/assets`, { assetTag });
  return res.data;
};

/** Remove an asset from a ticket */
export const removeAssetFromTicket = async (id, assetTag) => {
  const res = await backendApi.delete(`/tickets/${id}/assets/${assetTag}`);
  return res.data;
};

/** Replace all assets for a ticket */
export const replaceTicketAssets = async (id, items) => {
  const res = await backendApi.put(`/tickets/${id}/assets`, { items });
  return res.data;
};

// ============================================================================
// REFERENCE DATA
// ============================================================================

/** Get all available statuses */
export const getStatuses = async () => {
  const res = await backendApi.get('/statuses');
  return res.data || [];
};

/** Get all available priorities */
export const getPriorities = async () => {
  const res = await backendApi.get('/priorities');
  return res.data || [];
};

// ============================================================================
// KANBAN & SETTINGS
// ============================================================================

/** Get kanban settings */
export const getKanbanSettings = async () => {
  const res = await backendApi.get('/kanban/settings');
  return res.data || [];
};

/** Update kanban settings */
export const updateKanbanSettings = async (settings) => {
  const res = await backendApi.put('/kanban/settings', settings);
  return res.data;
};

/** Get all languages for localization */
export const getLanguages = async () => {
  const res = await backendApi.get('/kanban/languages');
  return res.data || [];
};

/** Create a new language */
export const createLanguage = async (code, name) => {
  const res = await backendApi.post('/kanban/languages', { code, name });
  return res.data;
};

/** Get all localized status names */
export const getStatusNames = async () => {
  const res = await backendApi.get('/kanban/status-names');
  return res.data || [];
};

/** Upsert a localized status name */
export const upsertStatusName = async (statusId, languageCode, name) => {
  const res = await backendApi.put('/kanban/status-names', { statusId, languageCode, name });
  return res.data;
};

/** Delete a localized status name */
export const deleteStatusName = async (id) => {
  const res = await backendApi.delete(`/kanban/status-names/${id}`);
  return res.data;
};

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/** Bulk import tickets */
export const bulkImportTickets = async (tickets) => {
  const res = await backendApi.post('/tickets/bulk', tickets);
  return res.data;
};

// ============================================================================
// SYSTEM OPERATIONS
// ============================================================================

/** Reset all data */
export const resetData = async () => {
  const res = await backendApi.post('/reset');
  return res.data;
};
