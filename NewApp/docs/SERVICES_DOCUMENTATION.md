# 📚 NewApp Services Documentation

## Overview

The NewApp includes comprehensive services for interacting with:
1. **Ticket API** - All ticket CRUD operations and management
2. **Snipe-IT API** - Asset management from Snipe-IT

All services are fully functional but **not yet connected to the UI**.

---

## 🎫 Ticket Service

**File:** `src/services/ticketService.js`

### Import
```javascript
import * as ticketService from './services/ticketService.js';
// OR
import { getTickets, createTicket, searchTickets, ... } from './services/ticketService.js';
```

### Core CRUD Operations

#### Get All Tickets
```javascript
const tickets = await ticketService.getTickets();
```

#### Get Single Ticket
```javascript
const ticket = await ticketService.getTicketById(1);
// or by ticket number
const ticket = await ticketService.getTicketById(1001);
```

#### Create Ticket
```javascript
const newTicket = await ticketService.createTicket({
  title: 'Server Issue',
  description: 'Server is down',
  status: 'Open',
  priority: 'High',
  items: ['ASSET001', 'ASSET002'], // optional
  date: '12/06/2026', // optional
  time: '14:30' // optional
});
```

#### Update Ticket (Full)
```javascript
const updated = await ticketService.updateTicket(1, {
  title: 'New Title',
  description: 'New Description'
});
```

#### Update Ticket (Partial)
```javascript
// Update only title
const updated = await ticketService.partialUpdateTicket(1, {
  title: 'New Title'
});

// Update only description
const updated = await ticketService.partialUpdateTicket(1, {
  description: 'New Description'
});
```

#### Delete Ticket
```javascript
const deleted = await ticketService.deleteTicket(1);
```

---

### Field-Specific Operations

#### Update Title Only
```javascript
await ticketService.updateTicketTitle(1, 'New Title');
```

#### Update Description Only
```javascript
await ticketService.updateTicketDescription(1, 'New Description');
```

#### Update Status
```javascript
await ticketService.updateTicketStatus(1, 'Closed', 'Issue resolved');
// Without comment
await ticketService.updateTicketStatus(1, 'In Progress');
```

#### Update Priority
```javascript
await ticketService.updateTicketPriority(1, 'Critical');
```

#### Get Status History
```javascript
const history = await ticketService.getTicketHistory(1);
// Returns array of status changes with timestamps
```

---

### Search & Filtering

#### Simple Search
```javascript
const results = await ticketService.searchTickets('server');
// Searches in title and description
```

#### Filter by Status
```javascript
const openTickets = await ticketService.getTicketsByStatus('Open');
// Also: 'New', 'In Progress', 'Closed'
```

#### Filter by Priority
```javascript
const highPriority = await ticketService.getTicketsByPriority('High');
// Also: 'Low', 'Medium', 'Critical'
```

#### Advanced Filter
```javascript
const filtered = await ticketService.filterTickets({
  status: 'Open',
  priority: 'High',
  search: 'server',
  limit: 20,
  offset: 0
});
```

#### Paginated Results
```javascript
const page1 = await ticketService.getTicketsWithPagination({
  limit: 10,
  offset: 0,
  sort: 'date',
  order: 'DESC'
});

// Valid sort fields: id, num_ticket, date, time, title, status, priority
```

---

### Statistics & Reporting

#### Get All Statistics
```javascript
const stats = await ticketService.getTicketsStatistics();
// Returns: { total: 25, byStatus: [...], byPriority: [...] }
```

#### Get Total Count
```javascript
const count = await ticketService.countTickets();
```

#### Count by Status
```javascript
const statusCounts = await ticketService.countTicketsByStatus();
// Returns: [{ status: 'Open', count: 10 }, ...]
```

#### Count by Priority
```javascript
const priorityCounts = await ticketService.countTicketsByPriority();
// Returns: [{ priority: 'High', count: 5 }, ...]
```

---

### Asset Management

#### Get Ticket Assets
```javascript
const assets = await ticketService.getTicketAssets(1);
// Returns: ['ASSET001', 'ASSET002']
```

#### Add Asset to Ticket
```javascript
await ticketService.addAssetToTicket(1, 'ASSET003');
```

#### Remove Asset from Ticket
```javascript
await ticketService.removeAssetFromTicket(1, 'ASSET003');
```

#### Replace All Assets
```javascript
await ticketService.replaceTicketAssets(1, ['ASSET001', 'ASSET002']);
```

---

### Reference Data

#### Get All Statuses
```javascript
const statuses = await ticketService.getStatuses();
// Returns: [{ id: 1, name: 'New' }, { id: 2, name: 'Open' }, ...]
```

#### Get All Priorities
```javascript
const priorities = await ticketService.getPriorities();
// Returns: [{ id: 1, name: 'Low' }, { id: 2, name: 'Medium' }, ...]
```

---

### Kanban & Settings

#### Get Kanban Settings
```javascript
const settings = await ticketService.getKanbanSettings();
// Returns settings with colors and status names
```

#### Update Kanban Settings
```javascript
await ticketService.updateKanbanSettings([
  { status_id: 1, bg_color: '#FF0000' },
  { status_id: 2, bg_color: '#FFA500' }
]);
```

#### Get Languages
```javascript
const languages = await ticketService.getLanguages();
// Returns: [{ id: 1, code: 'en', name: 'English' }, ...]
```

#### Create Language
```javascript
await ticketService.createLanguage('es', 'Español');
```

#### Get Status Names (Localized)
```javascript
const statusNames = await ticketService.getStatusNames();
// Returns localized status names by language
```

#### Upsert Status Name
```javascript
await ticketService.upsertStatusName(1, 'fr', 'Nouveau');
```

#### Delete Status Name
```javascript
await ticketService.deleteStatusName(1);
```

---

### Bulk Operations

#### Bulk Import
```javascript
const result = await ticketService.bulkImportTickets([
  {
    title: 'Ticket 1',
    description: 'Description 1',
    status: 'Open',
    priority: 'High',
    items: ['ASSET001']
  },
  {
    title: 'Ticket 2',
    description: 'Description 2',
    status: 'In Progress',
    priority: 'Medium',
    items: ['ASSET002']
  }
]);
// Returns: { inserted: 2, skipped: 0, skippedDetails: [...] }
```

---

### System Operations

#### Reset Data
```javascript
await ticketService.resetData();
```

---

## 📦 Snipe-IT Service

**File:** `src/services/snipeItService.js`

### Import
```javascript
import * as snipeItService from './services/snipeItService.js';
// OR
import { getAllAssets, getAssetById, searchAssetByTag, ... } from './services/snipeItService.js';
```

### Assets Operations

#### Get All Assets
```javascript
const assets = await snipeItService.getAllAssets({
  limit: 100,
  offset: 0
});
```

#### Get Single Asset
```javascript
const asset = await snipeItService.getAssetById(1);
```

#### Search Asset by Tag
```javascript
const asset = await snipeItService.searchAssetByTag('ASSET001');
```

#### Get Assets by Status
```javascript
const activeAssets = await snipeItService.getAssetsByStatus('Active');
```

#### Get Assets by Category
```javascript
const laptops = await snipeItService.getAssetsByCategory(1);
```

#### Create Asset
```javascript
const newAsset = await snipeItService.createAsset({
  asset_tag: 'ASSET100',
  model_id: 1,
  serial: 'SN123456',
  name: 'New Asset'
});
```

#### Update Asset
```javascript
await snipeItService.updateAsset(1, {
  name: 'Updated Name',
  status_id: 2
});
```

#### Delete Asset
```javascript
await snipeItService.deleteAsset(1);
```

---

### Categories

#### Get All Categories
```javascript
const categories = await snipeItService.getCategories();
```

#### Get Category by ID
```javascript
const category = await snipeItService.getCategoryById(1);
```

---

### Manufacturers

#### Get All Manufacturers
```javascript
const manufacturers = await snipeItService.getManufacturers();
```

#### Get Manufacturer by ID
```javascript
const manufacturer = await snipeItService.getManufacturerById(1);
```

---

### Locations

#### Get All Locations
```javascript
const locations = await snipeItService.getLocations();
```

#### Get Location by ID
```javascript
const location = await snipeItService.getLocationById(1);
```

---

### Users

#### Get All Users
```javascript
const users = await snipeItService.getUsers();
```

#### Get User by ID
```javascript
const user = await snipeItService.getUserById(1);
```

#### Get User Assets
```javascript
const userAssets = await snipeItService.getUserAssets(1);
```

---

### Asset Assignment

#### Assign Asset to User
```javascript
await snipeItService.assignAssetToUser(1, 5, {
  location_id: 2,
  assigned_date: '2026-06-12'
});
```

#### Unassign Asset
```javascript
await snipeItService.unassignAsset(1);
```

---

### Status Labels

#### Get All Status Labels
```javascript
const statusLabels = await snipeItService.getStatusLabels();
```

#### Get Status Label by ID
```javascript
const label = await snipeItService.getStatusLabelById(1);
```

---

### Asset Models

#### Get All Asset Models
```javascript
const models = await snipeItService.getAssetModels();
```

#### Get Asset Model by ID
```javascript
const model = await snipeItService.getAssetModelById(1);
```

---

### Departments

#### Get All Departments
```javascript
const departments = await snipeItService.getDepartments();
```

#### Get Department by ID
```javascript
const department = await snipeItService.getDepartmentById(1);
```

---

## 🔧 Error Handling

All services include error handling. Errors are logged to console and rethrown:

```javascript
try {
  const ticket = await ticketService.getTicketById(999);
} catch (error) {
  console.error('Error fetching ticket:', error.message);
  // Handle error appropriately
}
```

---

## 🎯 Usage Example

### Complete Workflow
```javascript
import * as ticketService from './services/ticketService.js';
import * as snipeItService from './services/snipeItService.js';

// 1. Get all statuses
const statuses = await ticketService.getStatuses();

// 2. Create a new ticket
const newTicket = await ticketService.createTicket({
  title: 'New Issue',
  description: 'Description of the issue',
  status: 'Open',
  priority: 'High'
});

console.log('Ticket created:', newTicket.ticketId);

// 3. Add assets to ticket
await ticketService.addAssetToTicket(newTicket.ticketId, 'ASSET001');

// 4. Update ticket status
await ticketService.updateTicketStatus(newTicket.ticketId, 'In Progress', 'Started investigation');

// 5. Get ticket with all details
const ticket = await ticketService.getTicketById(newTicket.ticketId);
console.log('Ticket:', ticket);

// 6. Get statistics
const stats = await ticketService.getTicketsStatistics();
console.log('Statistics:', stats);

// 7. Get assets from Snipe-IT
const assets = await snipeItService.getAllAssets({ limit: 50 });
console.log('Available assets:', assets);
```

---

## 📋 Service Function Reference

### Ticket Service Functions (45)
- Core CRUD: getTickets, getTicketById, createTicket, updateTicket, partialUpdateTicket, deleteTicket
- Field Updates: updateTicketTitle, updateTicketDescription, updateTicketStatus, updateTicketPriority, getTicketHistory
- Search & Filter: searchTickets, getTicketsByStatus, getTicketsByPriority, filterTickets, getTicketsWithPagination
- Statistics: getTicketsStatistics, countTickets, countTicketsByStatus, countTicketsByPriority
- Assets: getTicketAssets, addAssetToTicket, removeAssetFromTicket, replaceTicketAssets
- Reference: getStatuses, getPriorities
- Kanban: getKanbanSettings, updateKanbanSettings, getLanguages, createLanguage, getStatusNames, upsertStatusName, deleteStatusName
- Bulk: bulkImportTickets
- System: resetData

### Snipe-IT Service Functions (35+)
- Assets: getAllAssets, getAssetById, searchAssetByTag, getAssetsByStatus, getAssetsByCategory, createAsset, updateAsset, deleteAsset
- Categories: getCategories, getCategoryById
- Manufacturers: getManufacturers, getManufacturerById
- Locations: getLocations, getLocationById
- Users: getUsers, getUserById, getUserAssets
- Assignment: assignAssetToUser, unassignAsset
- Status: getStatusLabels, getStatusLabelById
- Models: getAssetModels, getAssetModelById
- Departments: getDepartments, getDepartmentById

---

## 📚 API Documentation

For complete API endpoint documentation, see:
- Backend: `backend-resets_and_tickets/Docs/API_DOCUMENTATION.md`
- Snipe-IT: Official Snipe-IT API documentation

---

## 🚀 Ready for Integration

All services are ready to be integrated into components whenever needed. Simply import and use the service functions as shown in the examples above.

No UI changes required until you're ready to implement the features!

---

**Last Updated:** June 12, 2026  
**Status:** ✅ All Services Ready for Use
