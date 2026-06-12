# 🧪 Quick Testing Guide - Ticket CRUD API

## 📋 Quick Start

All endpoints are available at: `http://localhost:3000/api`

---

## 1️⃣ BASIC CRUD OPERATIONS

### Create a Ticket
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Database Connection Error",
    "description": "Unable to connect to production database",
    "status": "Open",
    "priority": "Critical",
    "date": "12/06/2026",
    "time": "14:30",
    "items": ["ASSET001"]
  }'
```

**Expected Response:**
```json
{
  "message": "Ticket created successfully",
  "ticketId": 1,
  "num_ticket": 1001
}
```

---

### List All Tickets
```bash
curl http://localhost:3000/api/tickets
```

---

### Get Single Ticket
```bash
curl http://localhost:3000/api/tickets/1
```

---

### Update Entire Ticket
```bash
curl -X PUT http://localhost:3000/api/tickets/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Database Connection Fixed",
    "description": "Issue resolved after server restart"
  }'
```

---

### Partial Update (PATCH)
```bash
curl -X PATCH http://localhost:3000/api/tickets/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Title Only"
  }'
```

---

### Delete Ticket
```bash
curl -X DELETE http://localhost:3000/api/tickets/1
```

---

## 2️⃣ FIELD-SPECIFIC OPERATIONS

### Update Title Only
```bash
curl -X PUT http://localhost:3000/api/tickets/1/title \
  -H "Content-Type: application/json" \
  -d '{"title": "New Title"}'
```

---

### Update Description Only
```bash
curl -X PUT http://localhost:3000/api/tickets/1/description \
  -H "Content-Type: application/json" \
  -d '{"description": "New description"}'
```

---

### Update Status
```bash
curl -X PUT http://localhost:3000/api/tickets/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Closed",
    "comment": "Issue resolved successfully"
  }'
```

---

### Update Priority
```bash
curl -X PUT http://localhost:3000/api/tickets/1/priority \
  -H "Content-Type: application/json" \
  -d '{"priority": "High"}'
```

---

## 3️⃣ SEARCHING & FILTERING

### Simple Search (Title/Description)
```bash
curl "http://localhost:3000/api/tickets-search?q=database"
```

---

### Filter by Status
```bash
curl "http://localhost:3000/api/tickets-status/Open"
```

---

### Filter by Priority
```bash
curl "http://localhost:3000/api/tickets-priority/High"
```

---

### Advanced Multi-Criteria Filter
```bash
curl "http://localhost:3000/api/tickets-filter?status=Open&priority=High&search=database&limit=10&offset=0"
```

---

### Paginated Results with Sorting
```bash
# Get 20 tickets, sorted by date descending, starting from offset 0
curl "http://localhost:3000/api/tickets-paginated?limit=20&offset=0&sort=date&order=DESC"

# Valid sort fields: id, num_ticket, date, time, title, status, priority
```

---

## 4️⃣ STATISTICS

### Get All Statistics
```bash
curl http://localhost:3000/api/tickets-stats
```

**Example Response:**
```json
{
  "total": 25,
  "byStatus": [
    {"status": "Open", "count": 10},
    {"status": "In Progress", "count": 8},
    {"status": "Closed", "count": 7}
  ],
  "byPriority": [
    {"priority": "Low", "count": 5},
    {"priority": "Medium", "count": 10},
    {"priority": "High", "count": 7},
    {"priority": "Critical", "count": 3}
  ]
}
```

---

### Get Total Count
```bash
curl http://localhost:3000/api/tickets-count
```

---

### Count by Status
```bash
curl http://localhost:3000/api/tickets-count-status
```

---

### Count by Priority
```bash
curl http://localhost:3000/api/tickets-count-priority
```

---

## 5️⃣ ASSET MANAGEMENT

### List Ticket Assets
```bash
curl http://localhost:3000/api/tickets/1/assets
```

---

### Add Asset to Ticket
```bash
curl -X POST http://localhost:3000/api/tickets/1/assets \
  -H "Content-Type: application/json" \
  -d '{"assetTag": "ASSET004"}'
```

---

### Replace All Assets
```bash
curl -X PUT http://localhost:3000/api/tickets/1/assets \
  -H "Content-Type: application/json" \
  -d '{
    "items": ["ASSET001", "ASSET002", "ASSET005"]
  }'
```

---

### Remove Asset from Ticket
```bash
curl -X DELETE http://localhost:3000/api/tickets/1/assets/ASSET004
```

---

## 6️⃣ HISTORY & METADATA

### Get Ticket Status History
```bash
curl http://localhost:3000/api/tickets/1/history
```

---

### List All Available Statuses
```bash
curl http://localhost:3000/api/statuses
```

---

### List All Available Priorities
```bash
curl http://localhost:3000/api/priorities
```

---

## 7️⃣ BULK OPERATIONS

### Bulk Import Tickets
```bash
curl -X POST http://localhost:3000/api/tickets/bulk \
  -H "Content-Type: application/json" \
  -d '[
    {
      "title": "Ticket 1",
      "description": "Description 1",
      "status": "Open",
      "priority": "High",
      "items": ["ASSET001"]
    },
    {
      "title": "Ticket 2",
      "description": "Description 2",
      "status": "In Progress",
      "priority": "Medium",
      "items": ["ASSET002"]
    }
  ]'
```

---

## 🔍 TESTING CHECKLIST

### ✓ Core CRUD
- [ ] Create ticket
- [ ] List all tickets
- [ ] Get single ticket
- [ ] Update entire ticket
- [ ] Partial update (PATCH)
- [ ] Delete ticket

### ✓ Field Operations
- [ ] Update title
- [ ] Update description
- [ ] Update status
- [ ] Update priority
- [ ] Get status history

### ✓ Filtering
- [ ] Search by title/description
- [ ] Filter by status
- [ ] Filter by priority
- [ ] Advanced multi-criteria filter
- [ ] Paginated results
- [ ] Sorting by different fields

### ✓ Statistics
- [ ] Get all statistics
- [ ] Count total tickets
- [ ] Count by status
- [ ] Count by priority

### ✓ Assets
- [ ] List ticket assets
- [ ] Add asset
- [ ] Replace all assets
- [ ] Remove asset

### ✓ Bulk Operations
- [ ] Bulk import multiple tickets
- [ ] Verify imported tickets

---

## 📊 POSTMAN COLLECTION

### Setup Collections in Postman

Create the following collections for organized testing:

#### 1. **CRUD Operations**
- POST /tickets - Create
- GET /tickets - List All
- GET /tickets/:id - Get One
- PUT /tickets/:id - Update
- PATCH /tickets/:id - Partial Update
- DELETE /tickets/:id - Delete

#### 2. **Field Operations**
- PUT /tickets/:id/title
- PUT /tickets/:id/description
- PUT /tickets/:id/status
- PUT /tickets/:id/priority
- GET /tickets/:id/history

#### 3. **Search & Filter**
- GET /tickets-search?q={{query}}
- GET /tickets-status/{{status}}
- GET /tickets-priority/{{priority}}
- GET /tickets-filter?...
- GET /tickets-paginated?...

#### 4. **Statistics**
- GET /tickets-stats
- GET /tickets-count
- GET /tickets-count-status
- GET /tickets-count-priority

#### 5. **Assets**
- GET /tickets/:id/assets
- POST /tickets/:id/assets
- PUT /tickets/:id/assets
- DELETE /tickets/:id/assets/:assetTag

#### 6. **Reference Data**
- GET /statuses
- GET /priorities
- GET /kanban/languages
- GET /kanban/status-names

---

## 💡 TIPS FOR TESTING

1. **Use Postman or similar tools** for easier testing with collections
2. **Save responses** as examples in Postman
3. **Test error cases**:
   - Missing required fields
   - Invalid status/priority names
   - Non-existent ticket IDs
   - Assets not in Snipe-IT
4. **Test edge cases**:
   - Empty search results
   - Large pagination limits
   - Special characters in titles
5. **Test sequences**:
   - Create → Update → Delete
   - Create → Add Assets → Replace Assets → Remove Assets
   - Create → Update Status → Get History

---

## 🔧 COMMON QUERIES

### Get all Open tickets
```bash
curl "http://localhost:3000/api/tickets-status/Open"
```

### Get all Critical tickets
```bash
curl "http://localhost:3000/api/tickets-priority/Critical"
```

### Search for "server" in all tickets
```bash
curl "http://localhost:3000/api/tickets-search?q=server"
```

### Get High priority Open tickets
```bash
curl "http://localhost:3000/api/tickets-filter?status=Open&priority=High"
```

### Get recent tickets (paginated, 10 per page)
```bash
curl "http://localhost:3000/api/tickets-paginated?limit=10&offset=0&sort=date&order=DESC"
```

### Get next page
```bash
curl "http://localhost:3000/api/tickets-paginated?limit=10&offset=10&sort=date&order=DESC"
```

---

## ⚠️ ERROR CODES TO EXPECT

- **400** - Bad Request (missing required fields)
- **404** - Not Found (ticket doesn't exist)
- **422** - Unprocessable Entity (asset not in Snipe-IT)
- **500** - Server Error

---

## 🎯 TESTING FLOW EXAMPLE

```bash
# 1. Create a ticket
TICKET_ID=$(curl -s -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Ticket",
    "description": "Testing CRUD operations",
    "status": "Open",
    "priority": "High"
  }' | jq -r '.ticketId')

echo "Created ticket: $TICKET_ID"

# 2. Get the ticket
curl "http://localhost:3000/api/tickets/$TICKET_ID" | jq

# 3. Update title
curl -X PUT "http://localhost:3000/api/tickets/$TICKET_ID/title" \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title"}'

# 4. Update status
curl -X PUT "http://localhost:3000/api/tickets/$TICKET_ID/status" \
  -H "Content-Type: application/json" \
  -d '{"status": "In Progress", "comment": "Started investigation"}'

# 5. Get history
curl "http://localhost:3000/api/tickets/$TICKET_ID/history" | jq

# 6. Delete
curl -X DELETE "http://localhost:3000/api/tickets/$TICKET_ID"
```

---

## 📚 DOCUMENTATION

For complete endpoint documentation including all parameters, response examples, and error handling:

👉 See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

---

**Last Updated:** June 12, 2026
**Status:** ✅ Ready for Testing
