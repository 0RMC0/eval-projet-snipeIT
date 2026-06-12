# 🎯 Ticket Management API - Complete Reference

## Overview

This is a comprehensive **Ticket Management System** backend built with **Express.js** and **SQLite**. It provides 34 REST API endpoints for complete CRUD operations, filtering, searching, statistics, and asset management for tickets.

---

## 📚 Documentation Files

### Main Documentation
1. **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - Complete API reference with all 34 endpoints
2. **[CRUD_IMPLEMENTATION_SUMMARY.md](./CRUD_IMPLEMENTATION_SUMMARY.md)** - Summary of changes and new features
3. **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Quick testing guide with examples

### Source Code Files
- **[src/dao/ticketDao.js](./src/dao/ticketDao.js)** - Database layer (19 new functions)
- **[src/controllers/ticketController.js](./src/controllers/ticketController.js)** - Business logic (22 new handlers)
- **[src/routes/api.js](./src/routes/api.js)** - API routes (34 endpoints)

---

## 🚀 Quick Start

### Installation
```bash
# Navigate to backend directory
cd backend-resets_and_tickets

# Install dependencies
npm install
```

### Run Server
```bash
npm start
# Server will run on http://localhost:3000
```

### API Base URL
```
http://localhost:3000/api
```

---

## 📋 API Endpoints Summary

### CRUD Operations (6)
- **POST** `/tickets` - Create
- **GET** `/tickets` - List all
- **GET** `/tickets/:id` - Get one
- **PUT** `/tickets/:id` - Update full
- **PATCH** `/tickets/:id` - Update partial
- **DELETE** `/tickets/:id` - Delete

### Ticket Fields (5)
- **PUT** `/tickets/:id/title` - Update title
- **PUT** `/tickets/:id/description` - Update description
- **PUT** `/tickets/:id/status` - Update status
- **PUT** `/tickets/:id/priority` - Update priority
- **GET** `/tickets/:id/history` - Get history

### Filtering & Search (5)
- **GET** `/tickets-search?q=query` - Full-text search
- **GET** `/tickets-filter?status=...&priority=...` - Advanced filter
- **GET** `/tickets-status/:status` - By status
- **GET** `/tickets-priority/:priority` - By priority
- **GET** `/tickets-paginated?limit=...` - Paginated

### Statistics (4)
- **GET** `/tickets-stats` - All statistics
- **GET** `/tickets-count` - Total count
- **GET** `/tickets-count-status` - Count by status
- **GET** `/tickets-count-priority` - Count by priority

### Assets (4)
- **GET** `/tickets/:id/assets` - List assets
- **POST** `/tickets/:id/assets` - Add asset
- **PUT** `/tickets/:id/assets` - Replace assets
- **DELETE** `/tickets/:id/assets/:assetTag` - Remove asset

### Reference Data (2)
- **GET** `/statuses` - List statuses
- **GET** `/priorities` - List priorities

### Kanban & Settings (7)
- **GET** `/kanban/settings` - Get settings
- **PUT** `/kanban/settings` - Update settings
- **GET** `/kanban/languages` - List languages
- **POST** `/kanban/languages` - Create language
- **GET** `/kanban/status-names` - Get status names
- **PUT** `/kanban/status-names` - Upsert status name
- **DELETE** `/kanban/status-names/:id` - Delete status name

### Bulk Operations (1)
- **POST** `/tickets/bulk` - Bulk import

**Total: 34 Endpoints**

---

## 💡 Key Features

✅ **Complete CRUD** - Full Create, Read, Update (full & partial), Delete operations  
✅ **Advanced Search** - Full-text search in titles and descriptions  
✅ **Filtering** - By status, priority, or multiple criteria simultaneously  
✅ **Pagination** - Limit/offset support with sorting  
✅ **Statistics** - Real-time counts and grouping  
✅ **Asset Management** - Full lifecycle management with Snipe-IT integration  
✅ **History Tracking** - Complete audit trail of changes  
✅ **Field-Level Updates** - Update individual fields without touching others  
✅ **Validation** - Comprehensive input and Snipe-IT asset verification  
✅ **Error Handling** - Clear, meaningful error messages  
✅ **Documentation** - Complete with examples for every endpoint  

---

## 📖 Usage Examples

### Create a Ticket
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Server Down",
    "description": "Main server is not responding",
    "status": "Open",
    "priority": "High",
    "items": ["ASSET001"]
  }'
```

### Search Tickets
```bash
curl "http://localhost:3000/api/tickets-search?q=server"
```

### Get Statistics
```bash
curl http://localhost:3000/api/tickets-stats
```

### Manage Assets
```bash
# Add asset
curl -X POST http://localhost:3000/api/tickets/1/assets \
  -H "Content-Type: application/json" \
  -d '{"assetTag": "ASSET002"}'

# Remove asset
curl -X DELETE http://localhost:3000/api/tickets/1/assets/ASSET002
```

---

## 🔍 Testing

### Using cURL
See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for complete testing examples

### Using Postman
1. Import the endpoints into Postman collections
2. Create environment variables for base URL
3. Use the examples provided in [TESTING_GUIDE.md](./TESTING_GUIDE.md)

### Automated Testing
```bash
# Example: Get all statistics
curl http://localhost:3000/api/tickets-stats | jq

# Example: Create and verify
RESPONSE=$(curl -s -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test","status":"Open","priority":"High"}')
echo $RESPONSE | jq
```

---

## 📊 Data Model

### Ticket Structure
```json
{
  "id": 1,
  "num_ticket": 1001,
  "date": "12/06/2026",
  "time": "14:30",
  "title": "Issue Title",
  "description": "Issue Description",
  "status": "Open",
  "priority": "High",
  "items": ["ASSET001", "ASSET002"],
  "status_history": [
    {
      "id": 1,
      "date": "12/06/2026",
      "time": "14:30",
      "status_en": "Open",
      "comment": "Created"
    }
  ]
}
```

### Available Statuses
- New
- Open
- In Progress
- Closed

### Available Priorities
- Low
- Medium
- High
- Critical

---

## ⚠️ Error Handling

All error responses follow this format:

```json
{
  "error": "Description of what went wrong"
}
```

### Status Codes
- **200** - Success (GET, PUT, PATCH, DELETE)
- **201** - Created (POST)
- **400** - Bad Request (invalid parameters)
- **404** - Not Found (resource doesn't exist)
- **422** - Unprocessable Entity (validation failed)
- **500** - Server Error (unexpected error)

---

## 🔧 Configuration

### Environment Variables
None required for basic setup, but can be added to `.env`:

```env
PORT=3000
DB_PATH=./data/database.sqlite
```

### Database
- **Type:** SQLite
- **Location:** `./data/database.sqlite`
- **Tables:** tickets, ticket_statuses, ticket_priorities, ticket_assets, statuses, priorities, languages, kanban_settings, kanban_status_name

---

## 📁 Project Structure

```
backend-resets_and_tickets/
├── src/
│   ├── config/
│   │   ├── db.js           # Database configuration
│   │   └── snipeClient.js  # Snipe-IT integration
│   ├── controllers/
│   │   ├── ticketController.js    # Ticket handlers
│   │   └── resetController.js     # Reset handlers
│   ├── dao/
│   │   └── ticketDao.js    # Database layer
│   ├── routes/
│   │   └── api.js          # API routes
│   └── server.js           # Entry point
├── API_DOCUMENTATION.md    # Complete API docs
├── CRUD_IMPLEMENTATION_SUMMARY.md
├── TESTING_GUIDE.md        # Testing examples
└── package.json
```

---

## 🎯 Next Steps

1. **Test all endpoints** using examples in [TESTING_GUIDE.md](./TESTING_GUIDE.md)
2. **Review API documentation** at [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
3. **Integrate with frontend** using any of the endpoints
4. **Set up Postman collections** for team use
5. **Configure Snipe-IT** for asset verification

---

## 🤝 Integration Points

### Frontend Integration
```javascript
// Example: Fetch all tickets
fetch('http://localhost:3000/api/tickets')
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));

// Example: Create ticket
fetch('http://localhost:3000/api/tickets', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'New Ticket',
    description: 'Description',
    status: 'Open',
    priority: 'High'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

### Snipe-IT Integration
Assets are automatically verified against Snipe-IT when added to tickets. The system checks:
- Asset exists in Snipe-IT
- Asset tag is valid
- Returns meaningful errors if asset not found

---

## 📞 Support

### Common Issues

**Q: Assets not found in Snipe-IT**
- A: Verify asset tags are correct and exist in your Snipe-IT instance
- Solution: Check Snipe-IT configuration in `src/config/snipeClient.js`

**Q: Status not updating**
- A: Verify status name matches exactly (case-sensitive)
- Solution: Use `GET /statuses` to see available statuses

**Q: Search returning no results**
- A: Search is case-insensitive but requires at least partial match
- Solution: Try simpler search terms

---

## 📝 Changelog

### Version 1.0.0 (June 12, 2026)
- ✅ Initial release with 34 endpoints
- ✅ Complete CRUD operations
- ✅ Advanced filtering and search
- ✅ Statistics and reporting
- ✅ Asset management
- ✅ History tracking
- ✅ Comprehensive documentation

---

## 📄 License

[Add your license information here]

---

## 👥 Contributing

[Add contribution guidelines here]

---

**Status:** ✅ Production Ready  
**Last Updated:** June 12, 2026  
**Endpoints:** 34  
**Documentation:** Complete  

For detailed API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
