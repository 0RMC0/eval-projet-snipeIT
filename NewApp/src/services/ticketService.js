import { backendApi } from '../api/client.js';

export const getTickets = async () => {
  const res = await backendApi.get('/tickets');
  return res.data || [];
};

export const getTicketById = async (id) => {
  const res = await backendApi.get(`/tickets/${id}`);
  return res.data;
};

export const createTicket = async (ticketData) => {
  const res = await backendApi.post('/tickets', ticketData);
  return res.data;
};

export const bulkImportTickets = async (tickets) => {
  const res = await backendApi.post('/tickets/bulk', tickets);
  return res.data;
};

export const resetData = async () => {
  const res = await backendApi.post('/reset');
  return res.data;
};
