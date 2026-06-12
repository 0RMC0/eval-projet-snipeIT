/**
 * Services Index - Export all services
 * This file provides a centralized location for importing all application services
 */

// Ticket Service - Manage ticket operations
export * as ticketService from './ticketService.js';

// Snipe-IT Service - Manage Snipe-IT asset operations
export * as snipeItService from './snipeItService.js';

// Element Service (existing)
export { getElements, createElement, updateElement, deleteElement } from './elementService.js';

// Import Service (existing)
export { importFromCsv } from './importService.js';

// Kanban Service (existing)
export { 
  getKanbanData, 
  updateTicketStatus, 
  getStatusOptions, 
  getPriorityOptions, 
  getFilteredTickets 
} from './kanbanService.js';
