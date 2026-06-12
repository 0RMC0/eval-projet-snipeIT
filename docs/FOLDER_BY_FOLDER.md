# 📁 GUIDE DOSSIER PAR DOSSIER

**Guide détaillé | Chaque dossier expliqué avec des exemples**

---

## BACKEND (backend-resets_and_tickets)

---

## 📂 src/config/

### Responsabilité
Configuration de l'application (database, API clients, etc.)

### db.js

**Contient:** Initialisation SQLite et helpers de requête

```javascript
// ✅ Ce fichier contient:
import sqlite3 from 'sqlite3'

// Initialiser la database
const db = new sqlite3.Database('./data/database.sqlite')

// Helpers pour les requêtes
export const sqliteRun = (sql, params) => { }      // INSERT, UPDATE, DELETE
export const sqliteGet = (sql, params) => { }      // SELECT une ligne
export const sqliteAll = (sql, params) => { }      // SELECT plusieurs lignes
```

**Quand l'utiliser:**
```javascript
// Dans un DAO
import { sqliteAll, sqliteGet, sqliteRun } from '../config/db.js'

const tickets = await sqliteAll('SELECT * FROM tickets')
const ticket = await sqliteGet('SELECT * FROM tickets WHERE id = ?', [1])
await sqliteRun('INSERT INTO tickets (...) VALUES (...)', [...])
```

### snipeClient.js

**Contient:** Client HTTP pour l'API Snipe-IT

```javascript
// ✅ Ce fichier contient:
import axios from 'axios'

// Client HTTP Snipe-IT
export const snipeApi = axios.create({
  baseURL: 'https://snipe-it.example.com/api',
  headers: {
    'Authorization': `Bearer ${SNIPEIT_TOKEN}`
  }
})

// Fonctions d'aide
export const findAssetByTag = async (tag) => { }
export const getAssetDetails = async (assetId) => { }
```

**Quand l'utiliser:**
```javascript
// Dans un controller
import { findAssetByTag } from '../config/snipeClient.js'

const asset = await findAssetByTag('TAG001')
```

---

## 🎯 src/controllers/

### Responsabilité
Recevant les requêtes HTTP et retourner les réponses

**Important:** La logique métier reste simple ici. La majorité de la logique va dans le DAO.

### ticketController.js

**Contient:** 35+ fonctions handler

```javascript
// ✅ STRUCTURE: 1 fonction = 1 endpoint
export const getTicketsHandler = async (req, res) => { }
export const getTicketByIdHandler = async (req, res) => { }
export const createTicketHandler = async (req, res) => { }
export const updateTicketHandler = async (req, res) => { }
export const changeTicketStatus = async (req, res) => { }
export const searchTicketsHandler = async (req, res) => { }
// ... et 29+ autres
```

**Anatomie d'un handler:**
```javascript
export const myHandler = async (req, res) => {
  // 1. Récupérer les données
  const { id } = req.params
  const { search } = req.query
  const { title } = req.body

  // 2. Valider
  if (!title) {
    return res.status(400).json({ error: 'Title required' })
  }

  // 3. Appeler le DAO
  try {
    const result = await ticketDao.myFunction(id, title)
    
    // 4. Répondre
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
```

**Groupes de fonctions dans ce fichier:**
- CRUD: getTickets, getTicketById, createTicket, updateTicket, deleteTicket
- Fields: updateTicketTitle, updateTicketDescription, updateTicketStatus, updateTicketPriority
- Search: searchTicketsHandler, filterTicketsHandler
- Stats: getTicketsStatsHandler, countTicketsHandler
- Assets: getTicketAssetsHandler, addAssetToTicketHandler

### resetController.js

**Contient:** Fonction pour réinitialiser les données

```javascript
export const resetData = async (req, res) => {
  // Appelle le DAO pour vider toutes les tables
}
```

---

## 📦 src/dao/

### Responsabilité
Accès à la base de données (UNIQUEMENT SQL, pas de logique métier)

### ticketDao.js

**Contient:** 36+ fonctions pour accéder aux données

```javascript
// ✅ STRUCTURE: 1 fonction = 1 opération SQL

// SELECT
export const getAllTickets = async () => { }
export const getTicketByIdOrNum = async (id) => { }
export const getTicketsByStatus = async (status) => { }
export const searchTickets = async (query) => { }
export const getTicketsWithPagination = async (limit, offset) => { }

// INSERT
export const insertTicket = async (num, date, time, title, desc, ...) => { }
export const insertLanguage = async (code, name) => { }

// UPDATE
export const updateTicket = async (id, title, desc) => { }
export const updateTicketStatus = async (ticketId, status, comment, ...) => { }
export const updateTicketTitle = async (ticketId, title) => { }

// DELETE
export const deleteTicket = async (id) => { }

// STATS
export const countTickets = async () => { }
export const countTicketsByStatus = async () => { }
export const getTicketsStatistics = async () => { }
```

**Règles d'Or:**

✅ **BON - Seulement SQL**
```javascript
export const getTickets = async () => {
  const sql = 'SELECT * FROM tickets'
  return sqliteAll(sql)
}
```

❌ **MAUVAIS - Logique métier**
```javascript
export const getTickets = async () => {
  const sql = 'SELECT * FROM tickets'
  let tickets = sqliteAll(sql)
  // ❌ Pas de logique ici!
  tickets = tickets.filter(t => t.status === 'Open')
  return tickets
}
```

---

## 🔗 src/routes/

### Responsabilité
Définir les endpoints et associer les handlers

### api.js

**Contient:** 34 endpoints organisés en sections

```javascript
import express from 'express'
import * as handlers from '../controllers/ticketController.js'

const router = express.Router()

// ========================
// CRUD OPERATIONS (6)
// ========================
router.get('/tickets', handlers.getTicketsHandler)
router.post('/tickets', handlers.createTicketHandler)
router.put('/tickets/:id', handlers.updateTicketHandler)
router.patch('/tickets/:id', handlers.partialUpdateTicketHandler)
router.delete('/tickets/:id', handlers.deleteTicketHandler)
router.get('/tickets/:id', handlers.getTicketByIdHandler)

// ========================
// FIELD OPERATIONS (5)
// ========================
router.put('/tickets/:id/title', handlers.updateTicketTitle)
router.put('/tickets/:id/description', handlers.updateTicketDescription)
router.put('/tickets/:id/status', handlers.changeTicketStatus)
router.put('/tickets/:id/priority', handlers.updateTicketPriorityHandler)
router.get('/tickets/:id/history', handlers.getTicketHistoryHandler)

// ========================
// SEARCH & FILTERING (5)
// ========================
router.get('/tickets-search', handlers.searchTicketsHandler)
router.get('/tickets-status/:status', handlers.getTicketsByStatusHandler)
router.get('/tickets-priority/:priority', handlers.getTicketsByPriorityHandler)
router.get('/tickets-filter', handlers.filterTicketsHandler)
router.get('/tickets-paginated', handlers.getTicketsWithPaginationHandler)

// ========================
// STATISTICS (4)
// ========================
router.get('/tickets-stats', handlers.getTicketsStatsHandler)
router.get('/tickets-count', handlers.countTicketsHandler)
router.get('/tickets-count-status', handlers.countTicketsByStatusHandler)
router.get('/tickets-count-priority', handlers.countTicketsByPriorityHandler)

// ========================
// ASSETS MANAGEMENT (4)
// ========================
router.get('/tickets/:id/assets', handlers.getTicketAssetsHandler)
router.post('/tickets/:id/assets', handlers.addAssetToTicketHandler)
router.delete('/tickets/:id/assets/:assetTag', handlers.removeAssetFromTicketHandler)
router.put('/tickets/:id/assets', handlers.replaceTicketAssetsHandler)

// ========================
// REFERENCE DATA (2)
// ========================
router.get('/statuses', handlers.getStatusesListHandler)
router.get('/priorities', handlers.getPrioritiesListHandler)

// ========================
// KANBAN & SETTINGS (7)
// ========================
router.get('/kanban/settings', handlers.getSettings)
router.put('/kanban/settings', handlers.updateSettings)
router.get('/kanban/languages', handlers.getLanguagesHandler)
router.post('/kanban/languages', handlers.createLanguageHandler)
router.get('/kanban/status-names', handlers.getStatusNamesHandler)
router.put('/kanban/status-names', handlers.upsertStatusNameHandler)
router.delete('/kanban/status-names/:id', handlers.deleteStatusNameHandler)

// ========================
// BULK & SYSTEM (2)
// ========================
router.post('/tickets/bulk', handlers.bulkImportTickets)
router.get('/reset', handlers.resetData)

export default router
```

**Pattern d'organisation:**
1. Routes spécifiques en premier (ex: `/:id/status`)
2. Routes générales après (ex: `/`)
3. Groupées par domaine fonctionnel

---

## 💾 data/

### Responsabilité
Stocker la base de données

### database.sqlite

**Contient:** Base de données SQLite avec:
- Tickets
- Statuts
- Priorités
- Historique des tickets
- Assets associés
- Paramètres Kanban

**Comment vérifier les données:**
```bash
# Ouvrir SQLite dans le terminal
sqlite3 data/database.sqlite

# Voir les tables
.tables

# Voir la structure d'une table
.schema tickets

# Requêtes
SELECT * FROM tickets;
SELECT COUNT(*) FROM tickets;
```

---

## 📄 src/server.js

### Responsabilité
Point d'entrée de l'application backend

```javascript
// ✅ Ce fichier:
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

// Start server
app.listen(5000, () => {
  console.log('Server running on port 5000')
})
```

---

---

# FRONTEND (NewApp)

---

## 📂 src/components/

### Responsabilité
Composants réutilisables et layouts

### BackofficeLayout.jsx

**Contient:** Layout pour les pages admin

```javascript
export default function BackofficeLayout() {
  return (
    <div className="layout">
      <nav className="navbar">
        {/* Menu admin */}
      </nav>
      <main>
        <Outlet />  {/* Les pages s'affichent ici */}
      </main>
    </div>
  )
}
```

**Utilisation:**
```javascript
// Dans App.jsx
<Route element={<BackofficeLayout />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/tickets" element={<TicketList />} />
</Route>
```

### FrontofficeLayout.jsx

**Contient:** Layout pour les pages client

```javascript
export default function FrontofficeLayout() {
  return (
    <div className="layout">
      <nav className="navbar">
        {/* Menu client */}
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
```

### ProtectedRoute.jsx

**Contient:** Composant pour protéger les routes

```javascript
export default function ProtectedRoute({ children }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" />
  }

  return children
}
```

**Utilisation:**
```javascript
<Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
  <Route path="/admin" element={<AdminPage />} />
</Route>
```

---

## 📄 src/pages/

### Responsabilité
Pages complètes (une page = une route)

### Structure

```
pages/
├── Backoffice/     ← Pages admin
│   ├── Dashboard.jsx       ← Page d'accueil admin
│   ├── Login.jsx           ← Authentification
│   ├── TicketList.jsx      ← Liste des tickets
│   ├── TicketDetail.jsx    ← Détail d'un ticket
│   ├── Reset.jsx           ← Reset données
│   ├── Import.jsx          ← Import CSV
│   └── KanbanSettings.jsx  ← Paramètres Kanban
│
└── Frontoffice/    ← Pages client
    ├── CreateTicket.jsx    ← Créer un ticket
    ├── ElementList.jsx     ← Éléments/Assets
    └── KanbanBoard.jsx     ← Board Kanban
```

### Exemple: TicketList.jsx

```javascript
import { useState, useEffect } from 'react'
import { getTickets, deleteTicket } from '@/services/ticketService.js'

export default function TicketList() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadTickets()
  }, [])

  const loadTickets = async () => {
    try {
      setLoading(true)
      const data = await getTickets()
      setTickets(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer?')) {
      try {
        await deleteTicket(id)
        setTickets(tickets.filter(t => t.id !== id))
      } catch (err) {
        setError(err.message)
      }
    }
  }

  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>

  return (
    <div>
      <h1>Tickets</h1>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Titre</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(ticket => (
            <tr key={ticket.id}>
              <td>{ticket.id}</td>
              <td>{ticket.title}</td>
              <td>{ticket.status}</td>
              <td>
                <button>Éditer</button>
                <button onClick={() => handleDelete(ticket.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

---

## 🔌 src/services/

### Responsabilité
Appels API et logique métier frontend

### ticketService.js

**Contient:** 45 fonctions pour les opérations tickets

```javascript
import { backendApi } from '../api/client.js'

// CRUD
export const getTickets = async () => {
  const res = await backendApi.get('/tickets')
  return res.data
}

export const getTicketById = async (id) => {
  const res = await backendApi.get(`/tickets/${id}`)
  return res.data
}

export const createTicket = async (data) => {
  const res = await backendApi.post('/tickets', data)
  return res.data
}

export const updateTicket = async (id, data) => {
  const res = await backendApi.put(`/tickets/${id}`, data)
  return res.data
}

export const deleteTicket = async (id) => {
  const res = await backendApi.delete(`/tickets/${id}`)
  return res.data
}

// ... et 40+ autres fonctions
```

**Groupes de fonctions:**
- CRUD: 6 fonctions
- Field ops: 5 fonctions
- Search: 5 fonctions
- Stats: 4 fonctions
- Assets: 4 fonctions
- Kanban: 7 fonctions
- Bulk: 2 fonctions

### snipeItService.js

**Contient:** 35+ fonctions pour les assets Snipe-IT

```javascript
import { snipeApi } from '../api/client.js'

export const getAllAssets = async (options = {}) => {
  const res = await snipeApi.get('/hardware', { params: options })
  return res.data?.data || []
}

export const getAssetById = async (assetId) => {
  const res = await snipeApi.get(`/hardware/${assetId}`)
  return res.data
}

// ... et 30+ autres fonctions
```

### importService.js

**Contient:** Logique d'import

```javascript
export const parseCSV = (file) => {
  // Parser un fichier CSV
}

export const importTickets = async (tickets) => {
  // Importer les tickets
}
```

### index.js

**Contient:** Re-exports de tous les services

```javascript
export * from './ticketService.js'
export * from './snipeItService.js'
export * from './importService.js'
export * from './kanbanService.js'
export * from './elementService.js'
```

**Utilisation:**
```javascript
import * as services from '@/services'
const tickets = await services.getTickets()
```

---

## 📡 src/api/

### Responsabilité
Configuration des clients HTTP (Axios)

### client.js

```javascript
import axios from 'axios'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
const SNIPEIT_TOKEN = import.meta.env.VITE_SNIPEIT_API_TOKEN

// Client pour le backend
export const backendApi = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 10000
})

// Client pour Snipe-IT
export const snipeApi = axios.create({
  baseURL: '/api-snipe',
  headers: {
    'Authorization': `Bearer ${SNIPEIT_TOKEN}`
  }
})

// Intercepteurs
backendApi.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)
```

**Utilisation:**
```javascript
import { backendApi } from '@/api/client.js'

const res = await backendApi.get('/tickets')
const res = await backendApi.post('/tickets', data)
```

---

## 🌍 src/context/

### Responsabilité
État global de l'application

### AuthContext.jsx

```javascript
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
```

**Utilisation:**
```javascript
function MyComponent() {
  const { user, logout } = useAuth()
  return <div>{user?.name}</div>
}
```

---

## 🔧 src/utils/

### Responsabilité
Fonctions utilitaires réutilisables

### csvHelper.js

```javascript
export const downloadCSV = (data, filename) => {
  // Télécharger un CSV
}

export const generateCSV = (tickets) => {
  // Générer le contenu CSV
}
```

### csvParser.js

```javascript
export const parseCSV = (csvContent) => {
  // Parser le contenu CSV et retourner les données
}

export const validateCSVData = (data) => {
  // Valider les données CSV
}
```

### formatters.js

```javascript
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('fr-FR')
}

export const formatTime = (time) => {
  return new Date(time).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const formatStatus = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
```

**Utilisation:**
```javascript
import { formatDate, formatStatus } from '@/utils/formatters.js'

<div>{formatDate(ticket.date)}</div>
<span>{formatStatus(ticket.status)}</span>
```

---

## 📄 src/App.jsx

### Responsabilité
Configuration du routeur et de l'application

```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import BackofficeLayout from './components/BackofficeLayout'
import FrontofficeLayout from './components/FrontofficeLayout'
import Login from './pages/Backoffice/Login'
import Dashboard from './pages/Backoffice/Dashboard'
import TicketList from './pages/Backoffice/TicketList'
import CreateTicket from './pages/Frontoffice/CreateTicket'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Backoffice Routes */}
          <Route element={<BackofficeLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets" element={<TicketList />} />
          </Route>

          {/* Frontoffice Routes */}
          <Route element={<FrontofficeLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<CreateTicket />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
```

---

## 🎨 src/index.css

### Responsabilité
Styles globaux de l'application

```css
/* Variables CSS */
:root {
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  --danger-color: #dc3545;
  --success-color: #28a745;
  --warning-color: #ffc107;
}

/* Styles de base */
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto';
  margin: 0;
  padding: 0;
  background-color: #f5f5f5;
}

/* Layouts */
.layout {
  display: flex;
  min-height: 100vh;
}

.navbar {
  background-color: var(--primary-color);
  color: white;
  padding: 1rem;
}

.content {
  flex: 1;
  padding: 2rem;
}

/* Composants */
.card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
}

.btn-danger {
  background-color: var(--danger-color);
  color: white;
}

/* Utilités */
.alert {
  padding: 1rem;
  border-radius: 4px;
  margin: 1rem 0;
}

.alert-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.alert-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}
```

---

## 📋 src/main.jsx

### Responsabilité
Point d'entrée React

```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

## 📄 index.html

### Responsabilité
HTML racine

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Ticket Management System</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

## ⚙️ Configuration Files

### vite.config.js

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api-snipe': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
```

### package.json

```json
{
  "name": "newapp",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .js,.jsx"
  },
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "react-router-dom": "^6.x",
    "axios": "^1.x"
  },
  "devDependencies": {
    "vite": "^4.x",
    "@vitejs/plugin-react": "^4.x",
    "eslint": "^8.x"
  }
}
```

---

## 📚 Résumé des Responsabilités

| Dossier | Responsabilité |
|---------|----------------|
| `config/` | Configuration (DB, clients API) |
| `controllers/` | Handlers HTTP pour les requêtes |
| `dao/` | Accès à la base de données (SQL pur) |
| `routes/` | Définition des endpoints |
| `pages/` | Pages complètes (routes) |
| `components/` | Composants réutilisables |
| `services/` | Appels API et logique métier |
| `api/` | Configuration des clients HTTP |
| `context/` | État global |
| `utils/` | Fonctions utilitaires |

---

**Besoin de plus d'infos? Voir [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) ou [BACKEND_GUIDE.md](BACKEND_GUIDE.md)** 📖
