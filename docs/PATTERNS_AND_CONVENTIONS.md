# 🎯 PATTERNS & CONVENTIONS DU PROJET

**Patterns réutilisables et conventions de codage du projet**

---

## Table des Matières

1. [Patterns Frontend](#patterns-frontend)
2. [Patterns Backend](#patterns-backend)
3. [Naming Conventions](#naming-conventions)
4. [Code Organization](#code-organization)
5. [Error Handling](#error-handling)
6. [API Conventions](#api-conventions)

---

## 🎨 Patterns Frontend

### 1. Chargement de Données (Data Fetching Pattern)

```javascript
// ✅ PATTERN STANDARD - À réutiliser partout!

import { useState, useEffect } from 'react'
import { getMyData } from '@/services/myService.js'

export default function MyPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, []) // Dépendances: spécifier ce qui trigger le rechargement

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await getMyData()
      setData(result)
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>
  if (data.length === 0) return <div>Aucune donnée</div>

  return (
    <div>
      {data.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  )
}
```

**Utilisation:**
```javascript
// Pattern 1: Charger une fois au montage
useEffect(() => {
  loadData()
}, [])

// Pattern 2: Recharger quand une dépendance change
const [id, setId] = useState(1)

useEffect(() => {
  loadDataById(id)
}, [id]) // Recharge quand id change

// Pattern 3: Avec délai (debouncing)
useEffect(() => {
  const timer = setTimeout(() => {
    loadData()
  }, 500)

  return () => clearTimeout(timer) // Cleanup
}, [searchTerm])
```

---

### 2. Gestion de Formulaires

```javascript
// ✅ PATTERN STANDARD

const [formData, setFormData] = useState({
  title: '',
  description: '',
  priority: 'Moyenne'
})
const [errors, setErrors] = useState({})

const handleChange = (e) => {
  const { name, value } = e.target
  setFormData(prev => ({
    ...prev,
    [name]: value
  }))
  // Effacer l'erreur du champ
  if (errors[name]) {
    setErrors(prev => ({ ...prev, [name]: null }))
  }
}

const validateForm = () => {
  const newErrors = {}
  if (!formData.title.trim()) {
    newErrors.title = 'Title is required'
  }
  if (!formData.description.trim()) {
    newErrors.description = 'Description is required'
  }
  return newErrors
}

const handleSubmit = async (e) => {
  e.preventDefault()
  
  const newErrors = validateForm()
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors)
    return
  }

  try {
    await createItem(formData)
    // Success: navigate ou clear form
  } catch (err) {
    setErrors({ submit: err.message })
  }
}

return (
  <form onSubmit={handleSubmit}>
    <input
      name="title"
      value={formData.title}
      onChange={handleChange}
      className={errors.title ? 'error' : ''}
    />
    {errors.title && <span className="error-msg">{errors.title}</span>}

    <button type="submit">Submit</button>
  </form>
)
```

---

### 3. Affichage Conditionnel (Conditional Rendering)

```javascript
// ✅ PATTERNS

// 1. Opérateur ternaire (simple)
{isLoading ? <div>Loading...</div> : <div>Content</div>}

// 2. Opérateur && (si c'est vrai)
{isAdmin && <AdminPanel />}

// 3. Opérateur || (fallback)
<div>{user?.name || 'Anonymous'}</div>

// 4. if statements (pour la logique complexe)
if (loading) return <LoadingSpinner />
if (error) return <ErrorAlert message={error} />
if (data.length === 0) return <EmptyState />
return <DataDisplay data={data} />
```

---

### 4. Liste avec Actions (CRUD Pattern)

```javascript
// ✅ PATTERN STANDARD

export default function ItemList() {
  const [items, setItems] = useState([])

  const handleDelete = async (id) => {
    // 1. Confirmer
    if (!window.confirm('Confirm delete?')) return

    try {
      // 2. Appeler le service
      await deleteItem(id)
      
      // 3. Mettre à jour l'état
      setItems(items.filter(item => item.id !== id))
    } catch (error) {
      console.error('Delete error:', error)
      // Afficher une erreur à l'utilisateur
    }
  }

  const handleEdit = (item) => {
    navigate(`/edit/${item.id}`)
  }

  return (
    <div>
      <button onClick={() => navigate('/create')}>Add New</button>

      <table>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>
                <button onClick={() => handleEdit(item)}>Edit</button>
                <button onClick={() => handleDelete(item.id)}>Delete</button>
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

### 5. Navigation avec React Router

```javascript
// ✅ PATTERNS

import { useNavigate, useParams } from 'react-router-dom'

function MyComponent() {
  const navigate = useNavigate()
  const { id } = useParams()

  // Aller à une page
  const goToDashboard = () => navigate('/dashboard')

  // Aller avec paramètres
  const goToEdit = (id) => navigate(`/edit/${id}`)

  // Retour précédent
  const goBack = () => navigate(-1)

  // Avec state (passer des données)
  const goToTicket = (ticket) => {
    navigate(`/ticket/${ticket.id}`, { state: { ticket } })
  }
}
```

---

### 6. Composants Réutilisables

```javascript
// ❌ MAUVAIS - Chaque page crée son propre bouton
function Page1() {
  return <button className="btn btn-primary">Click</button>
}

function Page2() {
  return <button className="btn btn-primary">Click</button>
}

// ✅ BON - Composant réutilisable
function Button({ children, variant = 'primary', onClick }) {
  return (
    <button className={`btn btn-${variant}`} onClick={onClick}>
      {children}
    </button>
  )
}

function Page1() {
  return <Button onClick={handleClick}>Click</Button>
}

function Page2() {
  return <Button onClick={handleClick}>Click</Button>
}
```

---

## 🔧 Patterns Backend

### 1. Controller Handler Pattern

```javascript
// ✅ PATTERN STANDARD

export const myHandler = async (req, res) => {
  // 1. Récupérer les données
  const { id } = req.params
  const { search } = req.query
  const { title } = req.body

  // 2. Valider immédiatement
  if (!title) {
    return res.status(400).json({
      error: 'Validation error',
      field: 'title'
    })
  }

  // 3. Try/catch pour la logique
  try {
    // 4. Appeler le DAO
    const result = await myDao.doSomething(id, title)

    // 5. Répondre avec le bon status
    res.status(200).json({
      message: 'Success',
      data: result
    })
  } catch (error) {
    // 6. Gestion d'erreur appropriée
    if (error.message.includes('not found')) {
      return res.status(404).json({ error: 'Resource not found' })
    }
    
    res.status(500).json({
      error: 'Internal server error',
      details: error.message
    })
  }
}
```

---

### 2. DAO Pattern (Données Pures)

```javascript
// ✅ PATTERN STANDARD - Seulement du SQL!

export const getAllItems = async () => {
  const sql = 'SELECT * FROM items ORDER BY id DESC'
  return sqliteAll(sql)
}

export const getItemById = async (id) => {
  const sql = 'SELECT * FROM items WHERE id = ?'
  return sqliteGet(sql, [id])
}

export const createItem = async (name, description) => {
  const sql = 'INSERT INTO items (name, description) VALUES (?, ?)'
  return sqliteRun(sql, [name, description])
}

export const updateItem = async (id, name, description) => {
  const sql = 'UPDATE items SET name = ?, description = ? WHERE id = ?'
  return sqliteRun(sql, [name, description, id])
}

export const deleteItem = async (id) => {
  const sql = 'DELETE FROM items WHERE id = ?'
  return sqliteRun(sql, [id])
}

// ❌ JAMAIS de logique métier ici!
// ❌ JAMAIS de conditions complexes!
// ✅ Seulement: SELECT, INSERT, UPDATE, DELETE
```

---

### 3. Route Grouping Pattern

```javascript
// ✅ PATTERN STANDARD - Grouper par domaine

const router = express.Router()

// ========================
// GROUP 1: CRUD BASIC
// ========================
router.get('/items', getAllItemsHandler)
router.post('/items', createItemHandler)
router.put('/items/:id', updateItemHandler)
router.delete('/items/:id', deleteItemHandler)

// ========================
// GROUP 2: SPECIFIC OPERATIONS
// ========================
router.put('/items/:id/status', updateStatusHandler)
router.put('/items/:id/owner', changeOwnerHandler)

// ========================
// GROUP 3: SEARCH & FILTER
// ========================
router.get('/items-search', searchItemsHandler)
router.get('/items-filter', filterItemsHandler)

// ========================
// GROUP 4: STATS
// ========================
router.get('/items-count', countItemsHandler)
router.get('/items-stats', getStatsHandler)

export default router
```

---

## 📝 Naming Conventions

### Frontend Files & Components

```javascript
// ✅ Pages (PascalCase)
src/pages/Backoffice/TicketList.jsx
src/pages/Frontoffice/CreateTicket.jsx

// ✅ Components (PascalCase)
src/components/BackofficeLayout.jsx
src/components/TicketCard.jsx

// ✅ Services (camelCase)
src/services/ticketService.js
src/services/snipeItService.js

// ✅ Utils (camelCase)
src/utils/csvHelper.js
src/utils/formatters.js

// ✅ Hooks (camelCase, avec "use" prefix)
hooks/useAuth.js
hooks/useFetch.js
hooks/useForm.js

// ✅ Variables & Functions (camelCase)
const userData = { }
const handleClick = () => { }
const getTickets = async () => { }
```

### Backend Files & Functions

```javascript
// ✅ Controllers (camelCase with Handler suffix)
export const getTicketsHandler = async (req, res) => { }
export const createTicketHandler = async (req, res) => { }
export const deleteTicketHandler = async (req, res) => { }

// ✅ DAO Functions (camelCase)
export const getAllTickets = async () => { }
export const getTicketById = async (id) => { }
export const insertTicket = async (...) => { }
export const updateTicket = async (id, ...) => { }
export const deleteTicket = async (id) => { }

// ✅ Routes (kebab-case in URLs)
GET /api/tickets
GET /api/tickets/:id
POST /api/tickets
PUT /api/tickets/:id
DELETE /api/tickets/:id
GET /api/tickets-search?q=query
GET /api/tickets-filter?status=Ouvert

// ❌ MAUVAIS
GET /api/get-all-tickets           // Redondant
POST /api/create-ticket            // Redondant
GET /api/getTickets                // camelCase en URL
```

### Variables & Constants

```javascript
// ✅ BON
const ticketId = 1
const isLoading = true
const userData = { }
const MAX_ITEMS = 100
const API_TIMEOUT = 5000

// ❌ MAUVAIS
const ticket_id = 1                // Inconsistent
const Isloading = true             // Wrong casing
const userdata = { }               // Hard to read
const maxItems = 100               // Constants en UPPERCASE
```

---

## 🗂️ Code Organization

### Frontend Component Structure

```javascript
// ✅ ORDRE STANDARD

import { useState, useEffect } from 'react'         // React imports
import { useNavigate, useParams } from 'react-router-dom'
import { getTickets } from '@/services/...'         // Service imports
import MyComponent from '@/components/...'          // Component imports
import { formatDate } from '@/utils/...'            // Util imports
import './MyPage.css'                               // Styles

// ✅ COMPONENT
export default function MyPage() {
  // 1. HOOKS - État
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  
  // 2. NAVIGATION
  const navigate = useNavigate()
  const { id } = useParams()

  // 3. EFFECTS - Effets de bord
  useEffect(() => {
    loadData()
  }, [id])

  // 4. HANDLERS - Fonctions métier
  const loadData = async () => { }
  const handleDelete = async (id) => { }
  const handleNavigate = () => { }

  // 5. RENDER - Affichage
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error</div>

  return (
    <div>
      {/* JSX */}
    </div>
  )
}
```

### Backend File Structure

```javascript
// ✅ ORDRE STANDARD

import express from 'express'                       // npm imports
import axios from 'axios'

import { sqliteAll, sqliteGet } from '../config/db.js'  // Config
import * as ticketDao from '../dao/ticketDao.js'        // DAO

const router = express.Router()

// ✅ ROUTES - Groupées par domaine
// GROUP 1: CRUD
router.get('/tickets', getAllTicketsHandler)
// ...

// GROUP 2: SPECIFIC
router.put('/tickets/:id/status', updateStatusHandler)
// ...

// ✅ HANDLERS - Ordonnés comme les routes
export const getAllTicketsHandler = async (req, res) => { }
export const updateStatusHandler = async (req, res) => { }

// ✅ EXPORT
export default router
```

---

## 🚨 Error Handling

### Frontend Error Handling

```javascript
// ✅ PATTERN STANDARD

try {
  setLoading(true)
  setError(null)
  
  const result = await myService.getData()
  setData(result)
} catch (error) {
  // 1. Log pour debug
  console.error('Error fetching data:', error)
  
  // 2. Différencier les erreurs
  if (error.response?.status === 404) {
    setError('Resource not found')
  } else if (error.response?.status === 403) {
    setError('Access denied')
  } else if (error.message === 'Network Error') {
    setError('Network problem, please check your connection')
  } else {
    setError(error.message || 'An error occurred')
  }
} finally {
  setLoading(false)
}
```

### Backend Error Handling

```javascript
// ✅ PATTERN STANDARD

export const myHandler = async (req, res) => {
  try {
    // Validation d'abord
    if (!req.body.title) {
      return res.status(400).json({
        error: 'Validation failed',
        field: 'title',
        message: 'Title is required'
      })
    }

    // Ensuite la logique
    const result = await myDao.doSomething()

    // Répondre avec le bon status
    res.status(200).json({
      message: 'Success',
      data: result
    })
  } catch (error) {
    console.error('Error in myHandler:', error)

    // Erreurs prévisibles
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'This item already exists'
      })
    }

    // Erreur générique
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    })
  }
}
```

---

## 🔗 API Conventions

### Response Format

```javascript
// ✅ SUCCÈS
{
  "message": "Operation successful",
  "data": { /* data */ }
}

// ✅ ERREUR
{
  "error": "Error message",
  "code": 400,
  "details": "Additional information"
}

// ✅ LISTE
{
  "data": [ /* items */ ],
  "count": 10,
  "total": 100
}
```

### HTTP Methods

```javascript
// ✅ CONVENTIONS

GET /api/items              // Récupérer tous
GET /api/items/:id          // Récupérer un
GET /api/items?limit=10     // Avec query params
POST /api/items             // Créer
PUT /api/items/:id          // Remplacer complètement
PATCH /api/items/:id        // Mettre à jour partiellement
DELETE /api/items/:id       // Supprimer
```

### Status Codes

```javascript
// ✅ STANDARDS
200 OK                      // Success
201 Created                 // Created successfully
204 No Content              // Success, no content
400 Bad Request             // Invalid parameters
401 Unauthorized            // Not authenticated
403 Forbidden               // Authenticated but no access
404 Not Found               // Resource not found
409 Conflict                // Conflict (duplicate, etc)
422 Unprocessable Entity    // Validation failed
500 Internal Server Error   // Server error
```

---

## 📚 Patterns Avancés

### Pagination Pattern

```javascript
// Frontend
const [limit] = useState(10)
const [offset, setOffset] = useState(0)

const loadMore = () => {
  setOffset(offset + limit)
}

// Backend
export const getItemsWithPaginationHandler = async (req, res) => {
  const limit = parseInt(req.query.limit) || 10
  const offset = parseInt(req.query.offset) || 0

  const items = await itemDao.getPaginated(limit, offset)
  const total = await itemDao.countAll()

  res.json({
    data: items,
    limit,
    offset,
    total,
    pages: Math.ceil(total / limit)
  })
}
```

### Search Pattern

```javascript
// Frontend
const [searchTerm, setSearchTerm] = useState('')

useEffect(() => {
  const timer = setTimeout(() => {
    if (searchTerm.trim()) {
      search(searchTerm)
    }
  }, 300) // Debounce

  return () => clearTimeout(timer)
}, [searchTerm])

// Backend
export const searchItemsHandler = async (req, res) => {
  const { q } = req.query

  if (!q) {
    return res.status(400).json({ error: 'Search query required' })
  }

  const results = await itemDao.search(q)
  res.json({ query: q, results, count: results.length })
}
```

### Filter Pattern

```javascript
// Frontend
const [filters, setFilters] = useState({
  status: null,
  priority: null,
  search: ''
})

const applyFilters = () => {
  getFilteredItems(filters)
}

// Backend
export const filterItemsHandler = async (req, res) => {
  const { status, priority, search, limit, offset } = req.query

  const items = await itemDao.filter({
    status,
    priority,
    search,
    limit,
    offset
  })

  res.json(items)
}
```

---

## ✅ Checklist de Code Quality

- [ ] Noms clairs et cohérents
- [ ] Pas de code dupliqué (DRY)
- [ ] Fonctions ont une responsabilité unique (SOLID)
- [ ] Gestion d'erreurs complète
- [ ] Validations appropriées
- [ ] Pas de `console.log` en production
- [ ] Pas de magic numbers (utiliser des constantes)
- [ ] Code commenté si nécessaire
- [ ] Pas de performance issues évidentes
- [ ] Tests (si applicable)

---

**Voir aussi:**
- [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) - Détails frontend
- [BACKEND_GUIDE.md](BACKEND_GUIDE.md) - Détails backend
- [FOLDER_BY_FOLDER.md](FOLDER_BY_FOLDER.md) - Structure dossiers
