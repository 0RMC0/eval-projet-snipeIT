# 📋 Endpoint Reference - Quick Lookup

All endpoints are prefixed with: `http://localhost:3000/api`

---

## 🔵 CORE CRUD OPERATIONS

| # | Method | Endpoint | Description | Required Fields |
|---|--------|----------|-------------|-----------------|
| 1 | GET | `/tickets` | List all tickets | - |
| 2 | GET | `/tickets/:id` | Get single ticket | - |
| 3 | POST | `/tickets` | Create ticket | title, description, status, priority |
| 4 | PUT | `/tickets/:id` | Update entire ticket | title, description |
| 5 | PATCH | `/tickets/:id` | Partial update | (title OR description) |
| 6 | DELETE | `/tickets/:id` | Delete ticket | - |

---

## 🟡 TICKET FIELD OPERATIONS

| # | Method | Endpoint | Description | Required Fields |
|---|--------|----------|-------------|-----------------|
| 7 | PUT | `/tickets/:id/title` | Update title | title |
| 8 | PUT | `/tickets/:id/description` | Update description | description |
| 9 | PUT | `/tickets/:id/status` | Update status | status |
| 10 | PUT | `/tickets/:id/priority` | Update priority | priority |
| 11 | GET | `/tickets/:id/history` | Get status history | - |

---

## 🟢 FILTERING & SEARCH

| # | Method | Endpoint | Description | Query Parameters |
|---|--------|----------|-------------|-----------------|
| 12 | GET | `/tickets-search` | Full-text search | q (required) |
| 13 | GET | `/tickets-filter` | Advanced filter | status, priority, search, limit, offset |
| 14 | GET | `/tickets-status/:status` | Filter by status | - |
| 15 | GET | `/tickets-priority/:priority` | Filter by priority | - |
| 16 | GET | `/tickets-paginated` | Paginated results | limit, offset, sort, order |

---

## 🔴 STATISTICS & REPORTING

| # | Method | Endpoint | Description | Returns |
|---|--------|----------|-------------|---------|
| 17 | GET | `/tickets-stats` | Complete statistics | total, byStatus, byPriority |
| 18 | GET | `/tickets-count` | Total ticket count | count |
| 19 | GET | `/tickets-count-status` | Count by status | array of {status, count} |
| 20 | GET | `/tickets-count-priority` | Count by priority | array of {priority, count} |

---

## 🟣 ASSET MANAGEMENT

| # | Method | Endpoint | Description | Required Fields |
|---|--------|----------|-------------|-----------------|
| 21 | GET | `/tickets/:id/assets` | List ticket assets | - |
| 22 | POST | `/tickets/:id/assets` | Add single asset | assetTag |
| 23 | PUT | `/tickets/:id/assets` | Replace all assets | items (array) |
| 24 | DELETE | `/tickets/:id/assets/:assetTag` | Remove asset | - |

---

## 🔶 REFERENCE DATA

| # | Method | Endpoint | Description | Returns |
|---|--------|----------|-------------|---------|
| 25 | GET | `/statuses` | List all statuses | array of {id, name} |
| 26 | GET | `/priorities` | List all priorities | array of {id, name} |

---

## 🟠 KANBAN & SETTINGS

| # | Method | Endpoint | Description | Required Fields |
|---|--------|----------|-------------|-----------------|
| 27 | GET | `/kanban/settings` | Get kanban settings | - |
| 28 | PUT | `/kanban/settings` | Update settings | status_id, bg_color |
| 29 | GET | `/kanban/languages` | List languages | - |
| 30 | POST | `/kanban/languages` | Create language | code, name |
| 31 | GET | `/kanban/status-names` | Get status names | - |
| 32 | PUT | `/kanban/status-names` | Upsert status name | statusId, languageCode, name |
| 33 | DELETE | `/kanban/status-names/:id` | Delete status name | - |

---

## 🔷 BULK OPERATIONS

| # | Method | Endpoint | Description | Required Fields |
|---|--------|----------|-------------|-----------------|
| 34 | POST | `/tickets/bulk` | Bulk import tickets | array of tickets with: title, description, status, priority |

---

## 📊 STATUS CODES

| Code | Meaning | When Returned |
|------|---------|---------------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (creation) |
| 400 | Bad Request | Missing/invalid required fields |
| 404 | Not Found | Resource (ticket) doesn't exist |
| 422 | Unprocessable Entity | Validation failed (e.g., asset not in Snipe-IT) |
| 500 | Server Error | Unexpected server error |

---

## 🎯 COMMON OPERATIONS

### Create, Read, Update, Delete (Standard)
```
CREATE:  POST   /tickets
READ:    GET    /tickets/:id
UPDATE:  PUT    /tickets/:id
DELETE:  DELETE /tickets/:id
```

### Search Operations
```
Search:           GET /tickets-search?q=keyword
Filter Status:    GET /tickets-status/Open
Filter Priority:  GET /tickets-priority/High
Advanced Filter:  GET /tickets-filter?status=Open&priority=High&search=keyword
```

### Asset Operations
```
List:    GET    /tickets/:id/assets
Add:     POST   /tickets/:id/assets
Replace: PUT    /tickets/:id/assets
Remove:  DELETE /tickets/:id/assets/:assetTag
```

### Statistics Operations
```
All Stats:        GET /tickets-stats
Total Count:      GET /tickets-count
By Status:        GET /tickets-count-status
By Priority:      GET /tickets-count-priority
```

---

## 🔄 REQUEST/RESPONSE PATTERNS

### Pattern 1: Simple GET
```
Request:  GET /api/tickets/1
Response: {ticket object}
Status:   200
```

### Pattern 2: Create (POST)
```
Request:  POST /api/tickets
Body:     {title, description, status, priority, ...}
Response: {message, ticketId, num_ticket}
Status:   201
```

### Pattern 3: Update (PUT/PATCH)
```
Request:  PUT /api/tickets/:id
Body:     {field1: value1, field2: value2, ...}
Response: {message, ticketId}
Status:   200
```

### Pattern 4: Delete
```
Request:  DELETE /api/tickets/:id
Response: {message, ticketId}
Status:   200
```

### Pattern 5: List/Filter (GET with query params)
```
Request:  GET /api/tickets-filter?status=Open&priority=High&limit=10
Response: [array of tickets]
Status:   200
```

### Pattern 6: Statistics
```
Request:  GET /api/tickets-stats
Response: {total, byStatus: [...], byPriority: [...]}
Status:   200
```

---

## ⚡ QUICK COPY-PASTE COMMANDS

### Create Ticket
```bash
curl -X POST http://localhost:3000/api/tickets -H "Content-Type: application/json" -d '{"title":"Title","description":"Desc","status":"Open","priority":"High"}'
```

### Get All Tickets
```bash
curl http://localhost:3000/api/tickets
```

### Search
```bash
curl "http://localhost:3000/api/tickets-search?q=server"
```

### Filter
```bash
curl "http://localhost:3000/api/tickets-filter?status=Open&priority=High"
```

### Get Stats
```bash
curl http://localhost:3000/api/tickets-stats
```

### Add Asset
```bash
curl -X POST http://localhost:3000/api/tickets/1/assets -H "Content-Type: application/json" -d '{"assetTag":"ASSET001"}'
```

### Delete Ticket
```bash
curl -X DELETE http://localhost:3000/api/tickets/1
```

---

## 📚 PARAMETER REFERENCE

### Ticket Status Values
- `New`
- `Open`
- `In Progress`
- `Closed`

### Priority Values
- `Low`
- `Medium`
- `High`
- `Critical`

### Sort Fields
- `id` (default)
- `num_ticket`
- `date`
- `time`
- `title`
- `status`
- `priority`

### Sort Order
- `ASC` - Ascending
- `DESC` - Descending (default)

### Date/Time Format
- **Date:** DD/MM/YYYY (e.g., 12/06/2026)
- **Time:** HH:MM (e.g., 14:30)

---

## ✅ Endpoint by Category

### 📝 Creation & Reading (6 endpoints)
- POST /tickets
- GET /tickets
- GET /tickets/:id
- PUT /tickets/:id
- PATCH /tickets/:id
- DELETE /tickets/:id

### 🔍 Searching & Filtering (5 endpoints)
- GET /tickets-search
- GET /tickets-filter
- GET /tickets-status/:status
- GET /tickets-priority/:priority
- GET /tickets-paginated

### 📊 Reporting (4 endpoints)
- GET /tickets-stats
- GET /tickets-count
- GET /tickets-count-status
- GET /tickets-count-priority

### 🏷️ Field Updates (5 endpoints)
- PUT /tickets/:id/title
- PUT /tickets/:id/description
- PUT /tickets/:id/status
- PUT /tickets/:id/priority
- GET /tickets/:id/history

### 📦 Assets (4 endpoints)
- GET /tickets/:id/assets
- POST /tickets/:id/assets
- PUT /tickets/:id/assets
- DELETE /tickets/:id/assets/:assetTag

### 📋 Settings (9 endpoints)
- GET /statuses
- GET /priorities
- GET /kanban/settings
- PUT /kanban/settings
- GET /kanban/languages
- POST /kanban/languages
- GET /kanban/status-names
- PUT /kanban/status-names
- DELETE /kanban/status-names/:id

### 📥 Bulk (1 endpoint)
- POST /tickets/bulk

---

## 🎓 Learning Path

### Beginner (Basic CRUD)
1. Create: `POST /tickets`
2. Read: `GET /tickets` + `GET /tickets/:id`
3. Update: `PUT /tickets/:id`
4. Delete: `DELETE /tickets/:id`

### Intermediate (Filtering)
5. Search: `GET /tickets-search?q=...`
6. Filter by Status: `GET /tickets-status/:status`
7. Filter by Priority: `GET /tickets-priority/:priority`
8. Paginated: `GET /tickets-paginated?...`

### Advanced (Management)
9. Field Updates: `PUT /tickets/:id/title`, etc.
10. Assets: `GET`, `POST`, `PUT`, `DELETE /tickets/:id/assets`
11. History: `GET /tickets/:id/history`
12. Statistics: `GET /tickets-stats`

### Expert (Administration)
13. Settings: Kanban configuration
14. Languages: Localization
15. Bulk Import: `POST /tickets/bulk`

---

**Total Endpoints:** 34  
**Categories:** 8  
**Last Updated:** June 12, 2026  
**Status:** ✅ Complete
