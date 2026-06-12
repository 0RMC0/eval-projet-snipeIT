import { backendApi } from '../api/client.js';

export const getKanbanSettings = async () => {
  const res = await backendApi.get('/kanban/settings');
  return res.data || [];
};

export const updateKanbanSettings = async (settings) => {
  const res = await backendApi.put('/kanban/settings', settings);
  return res.data;
};

export const updateTicketStatus = async (ticketId, status, comment) => {
  const res = await backendApi.put(`/tickets/${ticketId}/status`, { status, comment });
  return res.data;
};

export const getLanguages = async () => {
  const res = await backendApi.get('/kanban/languages');
  return res.data || [];
};

export const getStatuses = async () => {
  const res = await backendApi.get('/kanban/statuses');
  return res.data || [];
};

export const getStatusNames = async () => {
  const res = await backendApi.get('/kanban/status-names');
  return res.data || [];
};

export const upsertStatusName = async (statusId, languageCode, name) => {
  const res = await backendApi.put('/kanban/status-names', { statusId, languageCode, name });
  return res.data;
};

export const deleteStatusName = async (id) => {
  const res = await backendApi.delete(`/kanban/status-names/${id}`);
  return res.data;
};

export const createLanguage = async (code, name) => {
  const res = await backendApi.post('/kanban/languages', { code, name });
  return res.data;
};
