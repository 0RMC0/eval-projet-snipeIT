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
  createLanguageHandler
} from '../controllers/ticketController.js';
import { resetData } from '../controllers/resetController.js';

const router = express.Router();

// Ticket routes
router.get('/tickets', getTickets);
router.get('/tickets/:id', getTicketById);
router.post('/tickets', createTicket);
router.post('/tickets/bulk', bulkImportTickets);
router.put('/tickets/:id/status', changeTicketStatus);

// Settings routes
router.get('/kanban/settings', getSettings);
router.put('/kanban/settings', updateSettings);

// Language & status names routes
router.get('/kanban/languages', getLanguages);
router.post('/kanban/languages', createLanguageHandler);
router.get('/kanban/statuses', getStatuses);
router.get('/kanban/status-names', getStatusNames);
router.put('/kanban/status-names', upsertStatusNameHandler);
router.delete('/kanban/status-names/:id', deleteStatusNameHandler);

// Reset route
router.post('/reset', resetData);

export default router;
