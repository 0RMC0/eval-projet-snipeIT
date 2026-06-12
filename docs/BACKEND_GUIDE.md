# 🔧 GUIDE BACKEND COMPLET - Node.js + Express

**Pour novices | Comment créer des endpoints et gérer la base de données**

---

## 📋 Table des matières

1. [Architecture Backend](#architecture-backend)
2. [Structure des Dossiers](#structure-des-dossiers)
3. [Database (SQLite)](#database-sqlite)
4. [Controllers (Handlers)](#controllers-handlers)
5. [DAO (Data Access)](#dao-data-access)
6. [Routes (Endpoints)](#routes-endpoints)
7. [Créer un Nouvel Endpoint](#créer-un-nouvel-endpoint)
8. [Erreurs Courantes](#erreurs-courantes)

---

## 🏗️ Architecture Backend

### Flux Requête-Réponse

```
Client (Frontend)
    ↓
HTTP Request
    ↓
Express Route → api.js
    ↓
Controller Handler → ticketController.js
    ↓
DAO Function → ticketDao.js
    ↓
SQLite Database
    ↓
Response JSON
    ↓
Client
```

### Exemple Complet

```javascript
// 1. CLIENT envoie: GET /api/tickets

// 2. ROUTE (src/routes/api.js)
router.get('/tickets', getTicketsHandler)

// 3. CONTROLLER (src/controllers/ticketController.js)
export const getTicketsHandler = async (req, res) => {
  try {
    const tickets = await ticketDao.getAllTickets()
    res.json(tickets)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// 4. DAO (src/dao/ticketDao.js)
export const getAllTickets = async () => {
  const sql = 'SELECT * FROM tickets'
  return sqliteAll(sql)
}

// 5. DATABASE retourne les tickets
```

---

## 📁 Structure des Dossiers

```
backend-resets_and_tickets/
│
├── src/
│   │
│   ├── config/
│   │   ├── db.js                ← Database setup & helpers
│   │   └── snipeClient.js       ← Snipe-IT API client
│   │
│   ├── controllers/
│   │   ├── ticketController.js  ← 35+ request handlers
│   │   └── resetController.js   ← Reset data handler
│   │
│   ├── dao/
│   │   └── ticketDao.js         ← 36+ database queries
│   │
│   ├── routes/
│   │   └── api.js               ← 34 endpoint definitions
│   │
│   └── server.js                ← App entry point
│
├── data/
│   └── database.sqlite          ← Base de données
│
├── package.json
└── .env (optional)
```

---

## 🗄️ Database (SQLite)

### Setup Database

```javascript
// src/config/db.js
import sqlite3 from 'sqlite3'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'data', 'database.sqlite')
const db = new sqlite3.Database(DB_PATH)

// Helper: run query without returning data
export const sqliteRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err)
      resolve({ id: this.lastID, changes: this.changes })
    })
  })
}

// Helper: get single row
export const sqliteGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err)
      resolve(row)
    })
  })
}

// Helper: get multiple rows
export const sqliteAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err)
      resolve(rows || [])
    })
  })
}
```

### Tables Principales

```sql
-- Tickets
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  num_ticket INTEGER UNIQUE,
  date TEXT,
  time TEXT,
  title TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)

-- Statuts
CREATE TABLE statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL
)

-- Historique des statuts
CREATE TABLE ticket_statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER,
  status_id INTEGER,
  date TEXT,
  time TEXT,
  comment TEXT,
  FOREIGN KEY(ticket_id) REFERENCES tickets(id),
  FOREIGN KEY(status_id) REFERENCES statuses(id)
)

-- Assets associés aux tickets
CREATE TABLE ticket_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER,
  asset_tag TEXT,
  FOREIGN KEY(ticket_id) REFERENCES tickets(id)
)
```

### Requêtes SQL Courantes

```javascript
// SELECT - Tous les records
const sql = 'SELECT * FROM tickets'
const tickets = await sqliteAll(sql)

// SELECT - Un seul record
const sql = 'SELECT * FROM tickets WHERE id = ?'
const ticket = await sqliteGet(sql, [1])

// INSERT
const sql = 'INSERT INTO tickets (title, description) VALUES (?, ?)'
const result = await sqliteRun(sql, ['Mon ticket', 'Description'])
console.log(result.id) // ID du nouvel enregistrement

// UPDATE
const sql = 'UPDATE tickets SET title = ? WHERE id = ?'
await sqliteRun(sql, ['Nouveau titre', 1])

// DELETE
const sql = 'DELETE FROM tickets WHERE id = ?'
await sqliteRun(sql, [1])

// COUNT
const sql = 'SELECT COUNT(*) as count FROM tickets'
const result = await sqliteGet(sql)
console.log(result.count)

// WITH JOINS
const sql = `
  SELECT t.*, s.name as status
  FROM tickets t
  LEFT JOIN statuses s ON t.status_id = s.id
`
const tickets = await sqliteAll(sql)
```

---

## 🎯 Controllers (Handlers)

### Qu'est-ce qu'un Controller?

**Un controller = Une fonction qui reçoit une requête et retourne une réponse**

```javascript
// Signature basique
export const monHandler = async (req, res) => {
  // req = requête du client (params, body, query, headers)
  // res = réponse à envoyer au client
}
```

### Structure d'un Handler

```javascript
export const createTicketHandler = async (req, res) => {
  // 1. RÉCUPÉRER LES DONNÉES
  const { title, description, priority } = req.body
  const { id } = req.params
  const { search } = req.query

  // 2. VALIDER
  if (!title) {
    return res.status(400).json({ error: 'Title is required' })
  }

  // 3. TRAITER
  try {
    const result = await ticketDao.insertTicket(title, description, priority)
    
    // 4. RÉPONDRE (succès)
    res.status(201).json({
      message: 'Ticket created successfully',
      id: result.id
    })
  } catch (error) {
    // 4. RÉPONDRE (erreur)
    res.status(500).json({
      error: 'Database error',
      details: error.message
    })
  }
}
```

### Types de Requêtes

```javascript
// 1. GET - Récupérer des données
// URL: GET /api/tickets/1
export const getTicketHandler = async (req, res) => {
  const { id } = req.params // Depuis l'URL
  const ticket = await ticketDao.getTicketByIdOrNum(id)
  res.json(ticket)
}

// 2. POST - Créer des données
// URL: POST /api/tickets
// Body: { title: 'Mon ticket', description: '...' }
export const createTicketHandler = async (req, res) => {
  const { title, description } = req.body // Depuis le body
  const result = await ticketDao.insertTicket(title, description)
  res.status(201).json(result)
}

// 3. PUT - Remplacer complètement
// URL: PUT /api/tickets/1
// Body: { title: 'Nouveau', description: 'Nouveau' }
export const updateTicketHandler = async (req, res) => {
  const { id } = req.params
  const { title, description } = req.body
  await ticketDao.updateTicket(id, title, description)
  res.json({ message: 'Updated' })
}

// 4. PATCH - Mettre à jour partiellement
// URL: PATCH /api/tickets/1
// Body: { title: 'Nouveau' } // Seulement title
export const patchTicketHandler = async (req, res) => {
  const { id } = req.params
  const updates = req.body // Peut contenir n'importe quels champs
  await ticketDao.updateTicket(id, updates)
  res.json({ message: 'Updated' })
}

// 5. DELETE - Supprimer
// URL: DELETE /api/tickets/1
export const deleteTicketHandler = async (req, res) => {
  const { id } = req.params
  await ticketDao.deleteTicket(id)
  res.json({ message: 'Deleted' })
}
```

### Récupérer les Données de la Requête

```javascript
// params - Dans l'URL: /tickets/:id/:status
const { id, status } = req.params

// query - Après le ?: /tickets?limit=10&offset=0
const { limit, offset } = req.query

// body - Dans le corps POST/PUT
const { title, description } = req.body

// headers - En-têtes HTTP
const token = req.headers['authorization']
```

### Status Codes HTTP

```javascript
res.status(200).json(data)         // ✅ OK - Succès
res.status(201).json(data)         // ✅ Created - Créé
res.status(204).json()             // ✅ No Content - Pas de contenu
res.status(400).json({error: ''})  // ❌ Bad Request - Mauvaise requête
res.status(401).json({error: ''})  // ❌ Unauthorized - Non authentifié
res.status(403).json({error: ''})  // ❌ Forbidden - Pas de droits
res.status(404).json({error: ''})  // ❌ Not Found - Non trouvé
res.status(422).json({error: ''})  // ❌ Unprocessable - Validation échouée
res.status(500).json({error: ''})  // ❌ Server Error - Erreur serveur
```

### Exemples Réels

#### Exemple 1: Obtenir tous les tickets

```javascript
export const getTicketsHandler = async (req, res) => {
  try {
    const tickets = await ticketDao.getAllTickets()
    res.json({
      data: tickets,
      count: tickets.length
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

#### Exemple 2: Créer un ticket

```javascript
export const createTicketHandler = async (req, res) => {
  const { title, description, status, priority, items } = req.body

  // Validation
  if (!title || !description) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['title', 'description']
    })
  }

  try {
    // Récupérer le prochain numéro
    const nextNum = await ticketDao.getNextTicketNum()
    
    // Récupérer la date/heure
    const date = new Date().toLocaleDateString('fr-FR')
    const time = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })

    // Insérer
    const result = await ticketDao.insertTicket(
      nextNum,
      date,
      time,
      title,
      description,
      status || 'Ouvert',
      priority || 'Moyenne',
      items || []
    )

    res.status(201).json({
      message: 'Ticket created successfully',
      ticket: result
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

#### Exemple 3: Chercher des tickets

```javascript
export const searchTicketsHandler = async (req, res) => {
  const { q } = req.query  // ?q=imprimante

  if (!q) {
    return res.status(400).json({
      error: 'Search query required',
      usage: 'GET /tickets-search?q=your_query'
    })
  }

  try {
    const results = await ticketDao.searchTickets(q)
    res.json({
      query: q,
      results,
      count: results.length
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

---

## 📦 DAO (Data Access)

### Qu'est-ce qu'un DAO?

**DAO = Data Access Object = Couche d'accès à la base de données**

Les DAOs contiennent **UNIQUEMENT** la logique SQL, pas de logique métier.

### Structure d'une Fonction DAO

```javascript
// ❌ MAUVAIS - Logique métier dans le DAO
export const insertTicket = async (data) => {
  const validation = validateTicket(data) // ❌ Pas ici!
  // ...
}

// ✅ BON - Seulement SQL
export const insertTicket = async (numTicket, date, time, title, desc) => {
  const sql = 'INSERT INTO tickets (...) VALUES (...)'
  return sqliteRun(sql, [numTicket, date, time, title, desc])
}
```

### Exemples de DAO

#### Lire (SELECT)

```javascript
// Un seul record
export const getTicketByIdOrNum = async (id) => {
  const sql = 'SELECT * FROM tickets WHERE id = ? OR num_ticket = ?'
  return sqliteGet(sql, [id, id])
}

// Tous les records
export const getAllTickets = async () => {
  const sql = 'SELECT * FROM tickets ORDER BY id DESC'
  return sqliteAll(sql)
}

// Avec condition
export const getTicketsByStatus = async (statusName) => {
  const sql = `
    SELECT t.*, s.name as status
    FROM tickets t
    LEFT JOIN statuses s ON t.status_id = s.id
    WHERE s.name = ?
  `
  return sqliteAll(sql, [statusName])
}

// Avec pagination
export const getTicketsWithPagination = async (limit = 10, offset = 0) => {
  const sql = 'SELECT * FROM tickets LIMIT ? OFFSET ?'
  return sqliteAll(sql, [limit, offset])
}
```

#### Créer (INSERT)

```javascript
// Simple
export const insertTicket = async (numTicket, date, time, title, desc) => {
  const sql = `
    INSERT INTO tickets (num_ticket, date, time, title, description)
    VALUES (?, ?, ?, ?, ?)
  `
  return sqliteRun(sql, [numTicket, date, time, title, desc])
}

// Avec relations
export const insertTicket = async (numTicket, date, time, title, desc, status, priority, items) => {
  // 1. Insérer le ticket
  const ticketResult = await sqliteRun(
    'INSERT INTO tickets (...) VALUES (...)',
    [...]
  )
  
  // 2. Insérer le statut
  const statusId = await resolveStatusId(status)
  await sqliteRun(
    'INSERT INTO ticket_statuses (...) VALUES (...)',
    [ticketResult.id, statusId, date, time, null]
  )
  
  // 3. Insérer les assets
  for (const tag of items) {
    await sqliteRun(
      'INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)',
      [ticketResult.id, tag]
    )
  }
  
  return ticketResult
}
```

#### Mettre à Jour (UPDATE)

```javascript
export const updateTicket = async (ticketId, title, description) => {
  const sql = 'UPDATE tickets SET title = ?, description = ? WHERE id = ?'
  return sqliteRun(sql, [title, description, ticketId])
}

export const updateTicketStatus = async (ticketId, statusName, comment, date, time) => {
  // Récupérer le status ID
  const status = await sqliteGet('SELECT id FROM statuses WHERE name = ?', [statusName])
  if (!status) throw new Error('Status not found')
  
  // Insérer dans l'historique
  await sqliteRun(
    'INSERT INTO ticket_statuses (ticket_id, status_id, date, time, comment) VALUES (?, ?, ?, ?, ?)',
    [ticketId, status.id, date, time, comment]
  )
}
```

#### Supprimer (DELETE)

```javascript
export const deleteTicket = async (ticketId) => {
  // Supprimer les assets associés
  await sqliteRun('DELETE FROM ticket_assets WHERE ticket_id = ?', [ticketId])
  
  // Supprimer l'historique
  await sqliteRun('DELETE FROM ticket_statuses WHERE ticket_id = ?', [ticketId])
  
  // Supprimer le ticket
  return sqliteRun('DELETE FROM tickets WHERE id = ?', [ticketId])
}
```

---

## 🔗 Routes (Endpoints)

### Structure des Routes

```javascript
// src/routes/api.js
import express from 'express'
import { getTickets, createTicket, updateTicket, deleteTicket } from '../controllers/ticketController.js'

const router = express.Router()

// CRUD basique
router.get('/tickets', getTickets)              // GET
router.post('/tickets', createTicket)           // POST
router.put('/tickets/:id', updateTicket)        // PUT
router.delete('/tickets/:id', deleteTicket)     // DELETE

// Opérations spécifiques
router.put('/tickets/:id/status', changeTicketStatus)
router.put('/tickets/:id/title', updateTicketTitle)

// Recherche & Filtrage
router.get('/tickets-search', searchTickets)
router.get('/tickets-filter', filterTickets)

export default router
```

### Enregistrer les Routes dans le Server

```javascript
// src/server.js
import express from 'express'
import apiRoutes from './routes/api.js'

const app = express()

// Middleware
app.use(express.json())
app.use(express.static('public'))

// Routes
app.use('/api', apiRoutes)

// Error handling
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

// Start
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
```

---

## 🚀 Créer un Nouvel Endpoint (Complet)

### Étape 1: Ajouter la fonction DAO

```javascript
// src/dao/ticketDao.js
export const getArticles = async () => {
  const sql = 'SELECT * FROM articles ORDER BY id DESC'
  return sqliteAll(sql)
}

export const getArticleById = async (id) => {
  const sql = 'SELECT * FROM articles WHERE id = ?'
  return sqliteGet(sql, [id])
}

export const insertArticle = async (title, content) => {
  const sql = 'INSERT INTO articles (title, content) VALUES (?, ?)'
  return sqliteRun(sql, [title, content])
}

export const updateArticle = async (id, title, content) => {
  const sql = 'UPDATE articles SET title = ?, content = ? WHERE id = ?'
  return sqliteRun(sql, [title, content, id])
}

export const deleteArticle = async (id) => {
  const sql = 'DELETE FROM articles WHERE id = ?'
  return sqliteRun(sql, [id])
}
```

### Étape 2: Ajouter les Handlers Controller

```javascript
// src/controllers/ticketController.js
import { 
  getArticles, 
  getArticleById, 
  insertArticle, 
  updateArticle, 
  deleteArticle 
} from '../dao/ticketDao.js'

// GET /api/articles
export const getArticlesHandler = async (req, res) => {
  try {
    const articles = await getArticles()
    res.json(articles)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// GET /api/articles/:id
export const getArticleByIdHandler = async (req, res) => {
  const { id } = req.params
  try {
    const article = await getArticleById(id)
    if (!article) {
      return res.status(404).json({ error: 'Article not found' })
    }
    res.json(article)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// POST /api/articles
export const createArticleHandler = async (req, res) => {
  const { title, content } = req.body
  
  if (!title || !content) {
    return res.status(400).json({
      error: 'Missing required fields: title, content'
    })
  }
  
  try {
    const result = await insertArticle(title, content)
    res.status(201).json({
      message: 'Article created',
      id: result.id
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// PUT /api/articles/:id
export const updateArticleHandler = async (req, res) => {
  const { id } = req.params
  const { title, content } = req.body
  
  if (!title || !content) {
    return res.status(400).json({
      error: 'Missing required fields: title, content'
    })
  }
  
  try {
    await updateArticle(id, title, content)
    res.json({ message: 'Article updated' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// DELETE /api/articles/:id
export const deleteArticleHandler = async (req, res) => {
  const { id } = req.params
  
  try {
    const result = await deleteArticle(id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Article not found' })
    }
    res.json({ message: 'Article deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

### Étape 3: Ajouter les Routes

```javascript
// src/routes/api.js
import { 
  getArticlesHandler, 
  getArticleByIdHandler, 
  createArticleHandler, 
  updateArticleHandler, 
  deleteArticleHandler 
} from '../controllers/ticketController.js'

// Ajouter les routes
router.get('/articles', getArticlesHandler)
router.get('/articles/:id', getArticleByIdHandler)
router.post('/articles', createArticleHandler)
router.put('/articles/:id', updateArticleHandler)
router.delete('/articles/:id', deleteArticleHandler)
```

### Étape 4: Tester

```bash
# GET - Tous les articles
curl http://localhost:5000/api/articles

# GET - Un article
curl http://localhost:5000/api/articles/1

# POST - Créer
curl -X POST http://localhost:5000/api/articles \
  -H "Content-Type: application/json" \
  -d '{"title": "Mon article", "content": "Contenu"}'

# PUT - Mettre à jour
curl -X PUT http://localhost:5000/api/articles/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Nouveau titre", "content": "Nouveau contenu"}'

# DELETE - Supprimer
curl -X DELETE http://localhost:5000/api/articles/1
```

---

## ⚠️ Erreurs Courantes

### 1. Oublier `await`

```javascript
// ❌ MAUVAIS
const tickets = ticketDao.getAllTickets() // Retourne une Promise!

// ✅ BON
const tickets = await ticketDao.getAllTickets()
```

### 2. Requête sans try/catch

```javascript
// ❌ MAUVAIS - Peut crasher
export const myHandler = async (req, res) => {
  const data = await someDao.getData() // Erreur non gérée!
  res.json(data)
}

// ✅ BON
export const myHandler = async (req, res) => {
  try {
    const data = await someDao.getData()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

### 3. Mélanger logique et DAO

```javascript
// ❌ MAUVAIS - Logique dans le DAO
export const getTicketsSorted = async (sortBy) => {
  if (sortBy === 'date') {
    // logique complexe ici ❌
  }
}

// ✅ BON - Logique dans le controller
export const getTicketsSortedHandler = async (req, res) => {
  const { sortBy } = req.query
  let tickets = await ticketDao.getAllTickets()
  
  if (sortBy === 'date') {
    tickets = tickets.sort((a, b) => new Date(a.date) - new Date(b.date))
  }
  
  res.json(tickets)
}
```

### 4. Paramètres non validés

```javascript
// ❌ MAUVAIS
export const deleteTicketHandler = async (req, res) => {
  const { id } = req.params
  await ticketDao.deleteTicket(id) // Et si id est vide?
  res.json({ message: 'Deleted' })
}

// ✅ BON
export const deleteTicketHandler = async (req, res) => {
  const { id } = req.params
  
  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Valid ID required' })
  }
  
  try {
    const result = await ticketDao.deleteTicket(id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Not found' })
    }
    res.json({ message: 'Deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

### 5. Routes mal organisées

```javascript
// ❌ MAUVAIS - Pas ordonné
router.get('/tickets/:id', ...)
router.get('/tickets', ...)          // Ne s'exécutera jamais!

// ✅ BON - Routes spécifiques en premier
router.get('/tickets/:id', ...)      // Plus spécifique
router.get('/tickets', ...)          // Moins spécifique
```

---

## 🎯 Bonnes Pratiques

### 1. Nommer les Handlers

```javascript
// ✅ BON - Noms explicites
export const getTicketsHandler
export const createTicketHandler
export const updateTicketHandler
export const deleteTicketHandler
export const searchTicketsHandler

// ❌ MAUVAIS - Trop vagues
export const handleTickets
export const getHandler
export const handle
```

### 2. Organiser les Imports

```javascript
// ✅ BON - Groupés par source
import express from 'express'
import { getAllTickets, insertTicket } from '../dao/ticketDao.js'
import { getStatusId } from '../utils/statusHelper.js'
```

### 3. Toujours Valider

```javascript
// ✅ BON
if (!title || title.trim() === '') {
  return res.status(400).json({ error: 'Title is required' })
}

// ✅ BON - Valider le type
if (typeof id !== 'string' || !id.match(/^\d+$/)) {
  return res.status(400).json({ error: 'Invalid ID format' })
}
```

### 4. Réponses Cohérentes

```javascript
// ✅ BON - Structure cohérente
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}

// ✅ BON - Erreurs cohérentes
{
  "success": false,
  "error": "Error message",
  "code": 400
}
```

---

## 📚 Ressources

### Express.js
- [Express Docs](https://expressjs.com)
- [Routing](https://expressjs.com/en/guide/routing.html)
- [Middleware](https://expressjs.com/en/guide/using-middleware.html)

### SQLite
- [SQLite Docs](https://www.sqlite.org/docs.html)
- [SQL Tutorial](https://www.w3schools.com/sql/)

### RESTful API
- [REST Best Practices](https://restfulapi.net)
- [HTTP Status Codes](https://httpwg.org/specs/rfc7231.html#status.codes)

---

**Besoin d'aide? Voir [STRUCTURE_AND_SETUP.md](STRUCTURE_AND_SETUP.md)** 📖
