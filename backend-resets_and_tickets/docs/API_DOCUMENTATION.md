# API Documentation - Ticket Management System

## Base URL
```
http://localhost:3000/api
```

---

## 📋 TABLE OF CONTENTS
1. [Core CRUD Operations](#core-crud-operations)
2. [Ticket Field Operations](#ticket-field-operations)
3. [Filtering & Search](#filtering--search)
4. [Statistics & Reporting](#statistics--reporting)
5. [Asset Management](#asset-management)
6. [History & Metadata](#history--metadata)
7. [Reference Data](#reference-data)
8. [Kanban & Settings](#kanban--settings)

---

## CORE CRUD OPERATIONS

### 1. GET All Tickets
**Endpoint:** `GET /tickets`

**Description:** Retrieve all tickets with their current status, priority, and assets.

**Query Parameters:**
- None

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "date": "12/06/2026",
    "time": "14:30",
    "title": "Server Down",
    "description": "Main server is not responding",
    "status": "Open",
    "priority": "High",
    "items": ["ASSET001", "ASSET002"]
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 2. GET Single Ticket
**Endpoint:** `GET /tickets/:id`

**Description:** Retrieve a specific ticket by ID or ticket number.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Response:**
```json
{
  "id": 1,
  "num_ticket": 1001,
  "date": "12/06/2026",
  "time": "14:30",
  "title": "Server Down",
  "description": "Main server is not responding",
  "status": "Open",
  "priority": "High",
  "items": ["ASSET001", "ASSET002"],
  "status_history": [
    {
      "id": 1,
      "date": "12/06/2026",
      "time": "14:30",
      "status_en": "Open",
      "comment": "Initial status"
    }
  ]
}
```

**Status Codes:** 200 (Success), 404 (Not Found), 500 (Error)

---

### 3. POST Create Ticket
**Endpoint:** `POST /tickets`

**Description:** Create a new ticket with title, description, status, priority, and optional assets.

**Request Body:**
```json
{
  "title": "Server Down",
  "description": "Main server is not responding",
  "status": "Open",
  "priority": "High",
  "date": "12/06/2026",
  "time": "14:30",
  "items": ["ASSET001", "ASSET002"]
}
```

**Required Fields:**
- `title` (string)
- `description` (string)
- `status` (string)
- `priority` (string)

**Optional Fields:**
- `date` (string) - defaults to current date
- `time` (string) - defaults to current time
- `items` (array of strings) - asset tags

**Response:**
```json
{
  "message": "Ticket created successfully",
  "ticketId": 1,
  "num_ticket": 1001
}
```

**Status Codes:** 201 (Created), 400 (Bad Request), 422 (Unprocessable Entity), 500 (Error)

---

### 4. PUT Update Entire Ticket
**Endpoint:** `PUT /tickets/:id`

**Description:** Update complete ticket information (title and description).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description"
}
```

**Required Fields:**
- `title` (string)
- `description` (string)

**Response:**
```json
{
  "message": "Ticket updated successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Error)

---

### 5. PATCH Partial Update Ticket
**Endpoint:** `PATCH /tickets/:id`

**Description:** Partially update a ticket (update only the fields provided).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "title": "Updated Title"
}
```

**Optional Fields:**
- `title` (string)
- `description` (string)

**Response:**
```json
{
  "message": "Ticket updated successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Error)

---

### 6. DELETE Ticket
**Endpoint:** `DELETE /tickets/:id`

**Description:** Delete a ticket and all its associated data (assets, status history, priority history).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Response:**
```json
{
  "message": "Ticket deleted successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 404 (Not Found), 500 (Error)

---

## TICKET FIELD OPERATIONS

### 7. PUT Update Ticket Title
**Endpoint:** `PUT /tickets/:id/title`

**Description:** Update only the ticket title.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "title": "New Title"
}
```

**Required Fields:**
- `title` (string)

**Response:**
```json
{
  "message": "Ticket title updated successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Error)

---

### 8. PUT Update Ticket Description
**Endpoint:** `PUT /tickets/:id/description`

**Description:** Update only the ticket description.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "description": "New description"
}
```

**Required Fields:**
- `description` (string)

**Response:**
```json
{
  "message": "Ticket description updated successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Error)

---

### 9. PUT Update Ticket Status
**Endpoint:** `PUT /tickets/:id/status`

**Description:** Change ticket status with optional comment (creates history entry).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "status": "Closed",
  "comment": "Issue resolved"
}
```

**Required Fields:**
- `status` (string)

**Optional Fields:**
- `comment` (string)

**Response:**
```json
{
  "message": "Ticket status updated successfully"
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

### 10. PUT Update Ticket Priority
**Endpoint:** `PUT /tickets/:id/priority`

**Description:** Change ticket priority (creates history entry).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "priority": "Critical"
}
```

**Required Fields:**
- `priority` (string)

**Response:**
```json
{
  "message": "Ticket priority updated successfully",
  "ticketId": 1
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 500 (Error)

---

## FILTERING & SEARCH

### 11. GET Search Tickets
**Endpoint:** `GET /tickets-search?q=<query>`

**Description:** Search tickets by title or description (contains search).

**Query Parameters:**
- `q` (string, required): Search query

**Example:**
```
GET /tickets-search?q=server
```

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "title": "Server Down",
    "description": "Main server is not responding",
    "status": "Open",
    "priority": "High",
    "items": []
  }
]
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

### 12. GET Advanced Filter
**Endpoint:** `GET /tickets-filter?status=<status>&priority=<priority>&search=<query>&limit=<n>&offset=<n>`

**Description:** Filter tickets with multiple criteria (status, priority, search) with pagination.

**Query Parameters:**
- `status` (string, optional): Filter by status
- `priority` (string, optional): Filter by priority
- `search` (string, optional): Search in title/description
- `limit` (number, optional): Results per page (default: 10)
- `offset` (number, optional): Pagination offset (default: 0)

**Example:**
```
GET /tickets-filter?status=Open&priority=High&search=server&limit=10&offset=0
```

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "title": "Server Down",
    "status": "Open",
    "priority": "High",
    "items": []
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 13. GET Tickets by Status
**Endpoint:** `GET /tickets-status/:status`

**Description:** Get all tickets with a specific status.

**Path Parameters:**
- `status` (string): Status name (e.g., "Open", "Closed", "In Progress")

**Example:**
```
GET /tickets-status/Open
```

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "title": "Server Down",
    "status": "Open",
    "priority": "High",
    "items": []
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 14. GET Tickets by Priority
**Endpoint:** `GET /tickets-priority/:priority`

**Description:** Get all tickets with a specific priority.

**Path Parameters:**
- `priority` (string): Priority name (e.g., "Low", "Medium", "High", "Critical")

**Example:**
```
GET /tickets-priority/High
```

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "title": "Server Down",
    "status": "Open",
    "priority": "High",
    "items": []
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 15. GET Paginated Tickets
**Endpoint:** `GET /tickets-paginated?limit=<n>&offset=<n>&sort=<field>&order=<ASC|DESC>`

**Description:** Get tickets with pagination and optional sorting.

**Query Parameters:**
- `limit` (number, optional): Results per page (default: 10)
- `offset` (number, optional): Pagination offset (default: 0)
- `sort` (string, optional): Sort field (id, num_ticket, date, time, title, status, priority; default: id)
- `order` (string, optional): Sort order (ASC or DESC; default: DESC)

**Example:**
```
GET /tickets-paginated?limit=20&offset=0&sort=date&order=DESC
```

**Response:**
```json
[
  {
    "id": 1,
    "num_ticket": 1001,
    "title": "Server Down",
    "status": "Open",
    "priority": "High",
    "items": []
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

## STATISTICS & REPORTING

### 16. GET Ticket Statistics
**Endpoint:** `GET /tickets-stats`

**Description:** Get comprehensive ticket statistics including counts by status and priority.

**Response:**
```json
{
  "total": 150,
  "byStatus": [
    {"status": "Open", "count": 45},
    {"status": "In Progress", "count": 30},
    {"status": "Closed", "count": 75}
  ],
  "byPriority": [
    {"priority": "Low", "count": 30},
    {"priority": "Medium", "count": 70},
    {"priority": "High", "count": 40},
    {"priority": "Critical", "count": 10}
  ]
}
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 17. GET Total Ticket Count
**Endpoint:** `GET /tickets-count`

**Description:** Get the total number of tickets.

**Response:**
```json
{
  "count": 150
}
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 18. GET Tickets Count by Status
**Endpoint:** `GET /tickets-count-status`

**Description:** Get count of tickets grouped by status.

**Response:**
```json
[
  {"status": "Open", "count": 45},
  {"status": "In Progress", "count": 30},
  {"status": "Closed", "count": 75}
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 19. GET Tickets Count by Priority
**Endpoint:** `GET /tickets-count-priority`

**Description:** Get count of tickets grouped by priority.

**Response:**
```json
[
  {"priority": "Low", "count": 30},
  {"priority": "Medium", "count": 70},
  {"priority": "High", "count": 40},
  {"priority": "Critical", "count": 10}
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

## ASSET MANAGEMENT

### 20. GET Ticket Assets
**Endpoint:** `GET /tickets/:id/assets`

**Description:** Get all assets associated with a ticket.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Response:**
```json
{
  "assets": ["ASSET001", "ASSET002", "ASSET003"]
}
```

**Status Codes:** 200 (Success), 404 (Not Found), 500 (Error)

---

### 21. POST Add Asset to Ticket
**Endpoint:** `POST /tickets/:id/assets`

**Description:** Add a single asset to a ticket (asset must exist in Snipe-IT).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "assetTag": "ASSET004"
}
```

**Required Fields:**
- `assetTag` (string)

**Response:**
```json
{
  "message": "Asset added successfully",
  "ticketId": 1,
  "assetTag": "ASSET004"
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 422 (Asset not found in Snipe-IT), 500 (Error)

---

### 22. PUT Replace Ticket Assets
**Endpoint:** `PUT /tickets/:id/assets`

**Description:** Replace all assets for a ticket (removes old, adds new).

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Request Body:**
```json
{
  "items": ["ASSET001", "ASSET002", "ASSET005"]
}
```

**Required Fields:**
- `items` (array of strings): New asset tags

**Response:**
```json
{
  "message": "Assets replaced successfully",
  "ticketId": 1,
  "items": ["ASSET001", "ASSET002", "ASSET005"]
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 404 (Not Found), 422 (Some assets not found in Snipe-IT), 500 (Error)

---

### 23. DELETE Remove Asset from Ticket
**Endpoint:** `DELETE /tickets/:id/assets/:assetTag`

**Description:** Remove a specific asset from a ticket.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number
- `assetTag` (string): Asset tag to remove

**Response:**
```json
{
  "message": "Asset removed successfully",
  "ticketId": 1,
  "assetTag": "ASSET004"
}
```

**Status Codes:** 200 (Success), 404 (Not Found), 500 (Error)

---

## HISTORY & METADATA

### 24. GET Ticket Status History
**Endpoint:** `GET /tickets/:id/history`

**Description:** Get the complete status change history for a ticket.

**Path Parameters:**
- `id` (string/number): Ticket ID or ticket number

**Response:**
```json
[
  {
    "id": 1,
    "date": "12/06/2026",
    "time": "14:30",
    "comment": "Initial status",
    "status_en": "Open",
    "status_localized": "Ouvert"
  },
  {
    "id": 2,
    "date": "13/06/2026",
    "time": "10:15",
    "comment": "Being investigated",
    "status_en": "In Progress",
    "status_localized": "En cours"
  }
]
```

**Status Codes:** 200 (Success), 404 (Not Found), 500 (Error)

---

## REFERENCE DATA

### 25. GET All Statuses
**Endpoint:** `GET /statuses`

**Description:** Get all available ticket statuses.

**Response:**
```json
[
  {"id": 1, "name": "New"},
  {"id": 2, "name": "Open"},
  {"id": 3, "name": "In Progress"},
  {"id": 4, "name": "Closed"}
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 26. GET All Priorities
**Endpoint:** `GET /priorities`

**Description:** Get all available ticket priorities.

**Response:**
```json
[
  {"id": 1, "name": "Low"},
  {"id": 2, "name": "Medium"},
  {"id": 3, "name": "High"},
  {"id": 4, "name": "Critical"}
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

## KANBAN & SETTINGS

### 27. GET Kanban Settings
**Endpoint:** `GET /kanban/settings`

**Description:** Get all kanban settings including status colors and localized names.

**Response:**
```json
[
  {
    "status_id": 1,
    "status_en": "New",
    "bg_color": "#CCCCCC",
    "name": "Nouveau",
    "language_code": "fr",
    "language_id": 1
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 28. PUT Update Kanban Settings
**Endpoint:** `PUT /kanban/settings`

**Description:** Update kanban settings (status colors).

**Request Body:**
```json
[
  {"status_id": 1, "bg_color": "#FF0000"},
  {"status_id": 2, "bg_color": "#FFA500"}
]
```

**Required Fields:**
- `status_id` (number)
- `bg_color` (string, hex color)

**Response:**
```json
{
  "message": "Kanban settings updated successfully"
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

### 29. GET All Languages
**Endpoint:** `GET /kanban/languages`

**Description:** Get all available languages for localization.

**Response:**
```json
[
  {"id": 1, "code": "en", "name": "English"},
  {"id": 2, "code": "fr", "name": "Français"}
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 30. POST Create Language
**Endpoint:** `POST /kanban/languages`

**Description:** Create a new language for localization.

**Request Body:**
```json
{
  "code": "es",
  "name": "Español"
}
```

**Required Fields:**
- `code` (string)
- `name` (string)

**Response:**
```json
{
  "message": "Language saved successfully"
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

### 31. GET Status Names (Localized)
**Endpoint:** `GET /kanban/status-names`

**Description:** Get all localized status name translations.

**Response:**
```json
[
  {
    "id": 1,
    "status_id": 1,
    "status_en": "New",
    "localized_name": "Nouveau",
    "language_id": 1,
    "language_code": "fr",
    "language_name": "Français"
  }
]
```

**Status Codes:** 200 (Success), 500 (Error)

---

### 32. PUT Upsert Status Name (Localized)
**Endpoint:** `PUT /kanban/status-names`

**Description:** Create or update a localized status name translation.

**Request Body:**
```json
{
  "statusId": 1,
  "languageCode": "es",
  "name": "Nuevo"
}
```

**Required Fields:**
- `statusId` (number)
- `languageCode` (string)
- `name` (string)

**Response:**
```json
{
  "message": "Status name saved"
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

### 33. DELETE Status Name
**Endpoint:** `DELETE /kanban/status-names/:id`

**Description:** Delete a localized status name translation by ID.

**Path Parameters:**
- `id` (number): Status name ID

**Response:**
```json
{
  "message": "Status name deleted"
}
```

**Status Codes:** 200 (Success), 500 (Error)

---

## BULK OPERATIONS

### 34. POST Bulk Import Tickets
**Endpoint:** `POST /tickets/bulk`

**Description:** Import multiple tickets from a CSV-like array.

**Request Body:**
```json
[
  {
    "num_ticket": 1001,
    "date": "12/06/2026",
    "time": "14:30",
    "title": "Server Down",
    "description": "Main server is not responding",
    "status": "Open",
    "priority": "High",
    "items": ["ASSET001"]
  },
  {
    "num_ticket": 1002,
    "date": "12/06/2026",
    "time": "15:00",
    "title": "Network Issue",
    "description": "Network connectivity problems",
    "status": "In Progress",
    "priority": "Medium",
    "items": ["ASSET002", "ASSET003"]
  }
]
```

**Required Fields (per ticket):**
- `title` (string)
- `description` (string)
- `status` (string)
- `priority` (string)

**Optional Fields:**
- `num_ticket` (number)
- `date` (string)
- `time` (string)
- `items` (array of strings)

**Response:**
```json
{
  "message": "Import terminé",
  "inserted": 1,
  "skipped": 1,
  "skippedDetails": [
    {
      "ticket": "1002",
      "reason": "Aucun équipement trouvé dans Snipe-IT"
    }
  ],
  "warnings": []
}
```

**Status Codes:** 200 (Success), 400 (Bad Request), 500 (Error)

---

## ERROR RESPONSES

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message describing what went wrong"
}
```

**Common Status Codes:**
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (resource doesn't exist)
- `422` - Unprocessable Entity (validation failed, e.g., asset not found in Snipe-IT)
- `500` - Internal Server Error

---

## QUICK REFERENCE TABLE

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /tickets | List all tickets |
| GET | /tickets/:id | Get single ticket |
| POST | /tickets | Create ticket |
| PUT | /tickets/:id | Update entire ticket |
| PATCH | /tickets/:id | Partial update |
| DELETE | /tickets/:id | Delete ticket |
| PUT | /tickets/:id/title | Update title only |
| PUT | /tickets/:id/description | Update description only |
| PUT | /tickets/:id/status | Update status |
| PUT | /tickets/:id/priority | Update priority |
| GET | /tickets-search?q=... | Search tickets |
| GET | /tickets-filter?... | Advanced filter |
| GET | /tickets-status/:status | Filter by status |
| GET | /tickets-priority/:priority | Filter by priority |
| GET | /tickets-paginated?... | Paginated list |
| GET | /tickets-stats | Get statistics |
| GET | /tickets-count | Total count |
| GET | /tickets-count-status | Count by status |
| GET | /tickets-count-priority | Count by priority |
| GET | /tickets/:id/assets | List assets |
| POST | /tickets/:id/assets | Add asset |
| PUT | /tickets/:id/assets | Replace assets |
| DELETE | /tickets/:id/assets/:assetTag | Remove asset |
| GET | /tickets/:id/history | Get history |
| GET | /statuses | List statuses |
| GET | /priorities | List priorities |
| POST | /tickets/bulk | Bulk import |

---

## USAGE EXAMPLES

### Example 1: Create and retrieve a ticket
```bash
# Create ticket
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Server Down",
    "description": "Main server is not responding",
    "status": "Open",
    "priority": "High",
    "items": ["ASSET001"]
  }'

# Retrieve it
curl http://localhost:3000/api/tickets/1
```

### Example 2: Search and filter tickets
```bash
# Search by keyword
curl "http://localhost:3000/api/tickets-search?q=server"

# Filter by status and priority
curl "http://localhost:3000/api/tickets-filter?status=Open&priority=High&limit=20"

# Get high priority tickets
curl "http://localhost:3000/api/tickets-priority/High"
```

### Example 3: Manage ticket assets
```bash
# Get assets
curl http://localhost:3000/api/tickets/1/assets

# Add asset
curl -X POST http://localhost:3000/api/tickets/1/assets \
  -H "Content-Type: application/json" \
  -d '{"assetTag": "ASSET004"}'

# Replace all assets
curl -X PUT http://localhost:3000/api/tickets/1/assets \
  -H "Content-Type: application/json" \
  -d '{"items": ["ASSET001", "ASSET002"]}'
```

### Example 4: Get statistics
```bash
# Get all statistics
curl http://localhost:3000/api/tickets-stats

# Get count by status
curl http://localhost:3000/api/tickets-count-status
```

---

## Notes
- All date/time values are in French format (DD/MM/YYYY and HH:MM)
- Assets must exist in Snipe-IT before being added to tickets
- Status and priority values are case-sensitive
- Pagination uses limit/offset pattern
- All list endpoints return JSON arrays
