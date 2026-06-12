# 🎨 GUIDE FRONTEND COMPLET - React + Vite

**Pour novices en React | Comment créer des pages et composants**

---

## 📋 Table des matières

1. [Architecture React](#architecture-react)
2. [Structure des Dossiers](#structure-des-dossiers)
3. [Composants](#composants)
4. [Pages](#pages)
5. [Services & Requêtes API](#services--requêtes-api)
6. [State Management](#state-management)
7. [Routing](#routing)
8. [Créer une Nouvelle Feature](#créer-une-nouvelle-feature)

---

## 🏗️ Architecture React

### Concept Fondamental

```
React Component = Fonction JavaScript qui retourne JSX

function MonComposant() {
  return <div>Bonjour!</div>
}
```

### Structure Minimale

```javascript
import { useState, useEffect } from 'react'

export default function MonComposant() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Code à exécuter une fois au montage
    loadData()
  }, [])

  const loadData = async () => {
    // Récupérer les données
  }

  return (
    <div>
      {loading ? <p>Chargement...</p> : <div>Contenu</div>}
    </div>
  )
}
```

---

## 📁 Structure des Dossiers

### NewApp/src/

```
src/
├── components/
│   ├── BackofficeLayout.jsx    ← Navbar pour admin
│   ├── FrontofficeLayout.jsx   ← Navbar pour client
│   └── ProtectedRoute.jsx      ← Route protégée
│
├── pages/
│   ├── Backoffice/
│   │   ├── Dashboard.jsx       ← Page dashboard admin
│   │   ├── Login.jsx           ← Page login
│   │   ├── TicketList.jsx      ← Liste tickets
│   │   ├── TicketDetail.jsx    ← Détail ticket
│   │   ├── Reset.jsx           ← Reset données
│   │   ├── Import.jsx          ← Import CSV
│   │   └── KanbanSettings.jsx  ← Paramètres Kanban
│   │
│   └── Frontoffice/
│       ├── CreateTicket.jsx    ← Créer ticket
│       ├── ElementList.jsx     ← Liste d'éléments
│       └── KanbanBoard.jsx     ← Tableau Kanban
│
├── services/
│   ├── ticketService.js        ← Appels API tickets (45 fonctions)
│   ├── snipeItService.js       ← Appels API Snipe-IT (35+ fonctions)
│   ├── importService.js        ← Logique import
│   ├── elementService.js       ← Éléments
│   ├── kanbanService.js        ← Kanban
│   └── index.js                ← Re-exports
│
├── api/
│   └── client.js               ← Axios clients
│
├── context/
│   └── AuthContext.jsx         ← Auth globale
│
├── utils/
│   ├── csvHelper.js
│   ├── csvParser.js
│   └── formatters.js
│
├── App.jsx                      ← Routeur principal
├── main.jsx                     ← Entrée app
└── index.css                    ← Styles globaux
```

---

## 🧩 Composants

### Qu'est-ce qu'un composant?

**Un composant = Une partie réutilisable de l'interface**

```javascript
// src/components/Button.jsx
export default function Button({ text, onClick, className }) {
  return (
    <button onClick={onClick} className={className}>
      {text}
    </button>
  )
}

// Utilisation:
<Button text="Cliquer" onClick={handleClick} className="btn-primary" />
```

### Types de Composants

#### 1. Layout Components

```javascript
// src/components/BackofficeLayout.jsx
import { Outlet } from 'react-router-dom'

export default function BackofficeLayout() {
  return (
    <div className="layout">
      <nav className="navbar">
        <h1>Admin</h1>
        {/* Menu navigation */}
      </nav>
      <main className="content">
        <Outlet />  {/* Les pages s'affichent ici */}
      </main>
    </div>
  )
}
```

**Utilisation:**
```javascript
// App.jsx
<Route element={<BackofficeLayout />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/tickets" element={<TicketList />} />
</Route>
```

#### 2. Page Components

```javascript
// src/pages/Backoffice/TicketList.jsx
import { useState, useEffect } from 'react'
import { getTickets } from '@/services/ticketService.js'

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

  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>

  return (
    <div>
      <h1>Liste des Tickets</h1>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Titre</th>
            <th>Statut</th>
            <th>Priorité</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(ticket => (
            <tr key={ticket.id}>
              <td>{ticket.id}</td>
              <td>{ticket.title}</td>
              <td>{ticket.status}</td>
              <td>{ticket.priority}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

#### 3. Composants Réutilisables

```javascript
// src/components/TicketCard.jsx
export default function TicketCard({ ticket, onDelete, onEdit }) {
  return (
    <div className="card">
      <h3>{ticket.title}</h3>
      <p>{ticket.description}</p>
      <span className={`status-${ticket.status}`}>{ticket.status}</span>
      <div className="actions">
        <button onClick={() => onEdit(ticket.id)}>Éditer</button>
        <button onClick={() => onDelete(ticket.id)}>Supprimer</button>
      </div>
    </div>
  )
}

// Utilisation dans une page:
{tickets.map(ticket => (
  <TicketCard
    key={ticket.id}
    ticket={ticket}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
))}
```

---

## 📄 Pages

### Anatomie d'une Page

```javascript
// src/pages/Backoffice/MyPage.jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMyData, updateMyData } from '@/services/myService.js'

export default function MyPage() {
  // 1. HOOKS - État local
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 2. NAVIGATION - React Router
  const { id } = useParams()          // Récupérer les params
  const navigate = useNavigate()      // Navigation

  // 3. EFFECTS - Effets de bord
  useEffect(() => {
    loadData()
  }, [id])

  // 4. HANDLERS - Fonctions métier
  const loadData = async () => {
    try {
      setLoading(true)
      const result = await getMyData(id)
      setData(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (newData) => {
    try {
      await updateMyData(id, newData)
      navigate('/success')
    } catch (err) {
      setError(err.message)
    }
  }

  // 5. RENDER - Affichage
  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>
  if (!data) return <div>Non trouvé</div>

  return (
    <div className="page">
      <h1>{data.title}</h1>
      <p>{data.description}</p>
      <button onClick={() => handleSave(data)}>Sauvegarder</button>
    </div>
  )
}
```

### Exemple Real: Page de Création de Ticket

```javascript
// src/pages/Frontoffice/CreateTicket.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createTicket } from '@/services/ticketService.js'

export default function CreateTicket() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Moyenne'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const result = await createTicket(formData)
      navigate(`/ticket/${result.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Créer un Ticket</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label>Titre *</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Priorité</label>
        <select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
        >
          <option>Basse</option>
          <option>Moyenne</option>
          <option>Haute</option>
          <option>Critique</option>
        </select>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Création...' : 'Créer'}
      </button>
    </form>
  )
}
```

---

## 🔌 Services & Requêtes API

### Structure d'un Service

```javascript
// src/services/myService.js
import { backendApi } from '../api/client.js'

// 1. LIRE
export const getMyData = async (id) => {
  try {
    const res = await backendApi.get(`/my-endpoint/${id}`)
    return res.data
  } catch (error) {
    console.error('Error fetching data:', error)
    throw error
  }
}

// 2. CRÉER
export const createMyData = async (data) => {
  try {
    const res = await backendApi.post('/my-endpoint', data)
    return res.data
  } catch (error) {
    console.error('Error creating data:', error)
    throw error
  }
}

// 3. METTRE À JOUR
export const updateMyData = async (id, data) => {
  try {
    const res = await backendApi.put(`/my-endpoint/${id}`, data)
    return res.data
  } catch (error) {
    console.error('Error updating data:', error)
    throw error
  }
}

// 4. SUPPRIMER
export const deleteMyData = async (id) => {
  try {
    const res = await backendApi.delete(`/my-endpoint/${id}`)
    return res.data
  } catch (error) {
    console.error('Error deleting data:', error)
    throw error
  }
}
```

### Axios Client Centralisé

```javascript
// src/api/client.js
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

// Intercepteur pour debug
backendApi.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)
```

### Patterns d'Utilisation

#### Pattern 1: useEffect simple

```javascript
useEffect(() => {
  loadData()
}, []) // [] = une seule fois au montage
```

#### Pattern 2: Dépendances

```javascript
const [id, setId] = useState(1)

useEffect(() => {
  loadDataForId(id)
}, [id]) // Se re-exécute quand id change
```

#### Pattern 3: Cleanup

```javascript
useEffect(() => {
  const timer = setTimeout(() => {
    loadData()
  }, 500)

  return () => clearTimeout(timer) // Cleanup
}, [])
```

---

## 🌍 State Management

### Contexte Global

```javascript
// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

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

// Hook personnalisé
export function useAuth() {
  return useContext(AuthContext)
}
```

### Utilisation du Contexte

```javascript
// Dans un composant
import { useAuth } from '@/context/AuthContext.jsx'

export default function MyComponent() {
  const { user, logout } = useAuth()

  return (
    <div>
      <p>Bienvenue {user?.name}</p>
      <button onClick={logout}>Déconnexion</button>
    </div>
  )
}
```

### Props vs Contexte

**Props: Pour passer des données entre parent/enfant**
```javascript
<ParentComponent>
  <ChildComponent data={myData} />
</ParentComponent>
```

**Contexte: Pour l'état global accessible partout**
```javascript
const { globalData } = useGlobalContext()
```

---

## 🔗 Routing

### Configuration Principale

```javascript
// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import BackofficeLayout from './components/BackofficeLayout'
import FrontofficeLayout from './components/FrontofficeLayout'
import Login from './pages/Backoffice/Login'
import Dashboard from './pages/Backoffice/Dashboard'
import TicketList from './pages/Backoffice/TicketList'
import CreateTicket from './pages/Frontoffice/CreateTicket'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Backoffice */}
        <Route element={<BackofficeLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<TicketList />} />
        </Route>

        {/* Frontoffice */}
        <Route element={<FrontofficeLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateTicket />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
```

### Navigation Programmée

```javascript
const navigate = useNavigate()

// Aller à une page
navigate('/tickets')

// Avec paramètres
navigate(`/ticket/${id}`)

// Précédent
navigate(-1)
```

---

## 🎨 Créer une Nouvelle Feature (Complète)

### Étape 1: Créer le Service

```javascript
// src/services/articleService.js
import { backendApi } from '../api/client.js'

export const getArticles = async () => {
  const res = await backendApi.get('/articles')
  return res.data
}

export const getArticleById = async (id) => {
  const res = await backendApi.get(`/articles/${id}`)
  return res.data
}

export const createArticle = async (data) => {
  const res = await backendApi.post('/articles', data)
  return res.data
}

export const updateArticle = async (id, data) => {
  const res = await backendApi.put(`/articles/${id}`, data)
  return res.data
}

export const deleteArticle = async (id) => {
  const res = await backendApi.delete(`/articles/${id}`)
  return res.data
}
```

### Étape 2: Créer la Page List

```javascript
// src/pages/Backoffice/ArticleList.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getArticles, deleteArticle } from '@/services/articleService.js'

export default function ArticleList() {
  const navigate = useNavigate()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadArticles()
  }, [])

  const loadArticles = async () => {
    try {
      setLoading(true)
      const data = await getArticles()
      setArticles(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer?')) {
      try {
        await deleteArticle(id)
        setArticles(articles.filter(a => a.id !== id))
      } catch (err) {
        setError(err.message)
      }
    }
  }

  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>

  return (
    <div className="page">
      <h1>Articles</h1>
      <button onClick={() => navigate('/articles/new')}>Créer</button>

      {articles.length === 0 ? (
        <p>Aucun article</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Titre</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map(article => (
              <tr key={article.id}>
                <td>{article.id}</td>
                <td>{article.title}</td>
                <td>
                  <button onClick={() => navigate(`/articles/${article.id}`)}>
                    Éditer
                  </button>
                  <button onClick={() => handleDelete(article.id)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
```

### Étape 3: Créer la Page Form

```javascript
// src/pages/Backoffice/ArticleForm.jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getArticleById, createArticle, updateArticle } from '@/services/articleService.js'

export default function ArticleForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [formData, setFormData] = useState({ title: '', content: '' })
  const [loading, setLoading] = useState(!!id)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id) loadArticle()
  }, [id])

  const loadArticle = async () => {
    try {
      const data = await getArticleById(id)
      setFormData(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      if (id) {
        await updateArticle(id, formData)
      } else {
        const result = await createArticle(formData)
        id = result.id
      }
      navigate('/articles')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Chargement...</div>

  return (
    <form onSubmit={handleSubmit}>
      <h1>{id ? 'Éditer' : 'Créer'} Article</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <div>
        <label>Titre</label>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Contenu</label>
        <textarea
          name="content"
          value={formData.content}
          onChange={handleChange}
        />
      </div>

      <button type="submit">Sauvegarder</button>
      <button type="button" onClick={() => navigate('/articles')}>
        Annuler
      </button>
    </form>
  )
}
```

### Étape 4: Ajouter les Routes

```javascript
// src/App.jsx
import ArticleList from './pages/Backoffice/ArticleList'
import ArticleForm from './pages/Backoffice/ArticleForm'

function App() {
  return (
    <Routes>
      <Route element={<BackofficeLayout />}>
        <Route path="/articles" element={<ArticleList />} />
        <Route path="/articles/new" element={<ArticleForm />} />
        <Route path="/articles/:id" element={<ArticleForm />} />
      </Route>
    </Routes>
  )
}
```

---

## 🎯 Bonnes Pratiques

### 1. Nommer les Fichiers

```
✅ BON
- src/pages/Backoffice/TicketList.jsx
- src/services/ticketService.js
- src/components/TicketCard.jsx

❌ MAUVAIS
- src/pages/ticket-list.jsx
- src/services/ticket_service.js
- src/components/card.jsx
```

### 2. Organisations du Composant

```javascript
// 1. Imports
import { useState, useEffect } from 'react'

// 2. Composant
export default function MyComponent() {
  // 3. Hooks
  const [data, setData] = useState(null)

  // 4. Effects
  useEffect(() => {}, [])

  // 5. Handlers
  const handleSomething = () => {}

  // 6. Render
  return <div>Content</div>
}
```

### 3. Gestion des Erreurs

```javascript
// ✅ BON
try {
  const data = await myService.getData()
  setData(data)
} catch (error) {
  setError(error.message)
  console.error('Détails:', error)
}

// ❌ MAUVAIS
const data = await myService.getData() // Peut crasher
```

### 4. Éviter l'Infini

```javascript
// ❌ MAUVAIS - Boucle infinie!
useEffect(() => {
  setData(newData) // Déclenche re-render → re-exécute l'effet
})

// ✅ BON
useEffect(() => {
  setData(newData)
}, []) // Dépendances vides = une seule fois
```

---

## 📚 Ressources Utiles

### React Hooks Essentiels

| Hook | Utilité |
|------|---------|
| `useState` | Gérer l'état local |
| `useEffect` | Exécuter du code à certains moments |
| `useContext` | Accéder au contexte global |
| `useNavigate` | Naviguer programmatiquement |
| `useParams` | Récupérer les params de la route |

### Snippets Utiles

**Charger des données:**
```javascript
useEffect(() => {
  loadData()
}, [])

const loadData = async () => {
  try {
    setLoading(true)
    const result = await service.getData()
    setData(result)
  } catch (error) {
    setError(error.message)
  } finally {
    setLoading(false)
  }
}
```

**Formulaire simple:**
```javascript
const [form, setForm] = useState({ name: '', email: '' })

const handleChange = (e) => {
  setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
}

const handleSubmit = (e) => {
  e.preventDefault()
  // Soumettre form
}
```

---

**Besoin d'aide? Voir [STRUCTURE_AND_SETUP.md](STRUCTURE_AND_SETUP.md)** 📖
