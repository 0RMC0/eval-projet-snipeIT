# 🚀 GUIDE COMPLET DU PROJET - Structure & Setup

**Pour novices en React | Guide de démarrage complet**

---

## 📁 Vue d'ensemble du projet

```
NewProject/
├── backend-resets_and_tickets/   ← API Backend (Node.js + Express)
├── NewApp/                        ← Frontend (React + Vite)
├── docs/                          ← Documentation
└── package.json
```

---

## ⚡ Démarrage Rapide

### 1️⃣ Installation des dépendances

```bash
# Backend
cd backend-resets_and_tickets
npm install

# Frontend
cd ../NewApp
npm install
```

### 2️⃣ Lancer les serveurs

**Terminal 1 - Backend:**
```bash
cd backend-resets_and_tickets
npm run dev
# ou: npm start
# Serveur sur http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd NewApp
npm run dev
# Vite sur http://localhost:5173
```

### 3️⃣ Variables d'environnement Frontend

Créer `.env.local` dans `NewApp/`:
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_SNIPEIT_API_TOKEN=votre_token_snipe_it
```

---

## 📚 Documentation Complète

### Pour Débutants en React:
1. **[FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** ← COMMENCER ICI
   - Structure React, composants, hooks
   - Patterns du projet
   - Créer une nouvelle page en 5 minutes

2. **[BACKEND_GUIDE.md](BACKEND_GUIDE.md)**
   - Endpoints, controllers, services
   - Database, migrations
   - Créer une nouvelle API

3. **[FOLDER_BY_FOLDER.md](FOLDER_BY_FOLDER.md)**
   - Guide détaillé de chaque dossier
   - Fichiers d'exemple
   - Responsabilités

4. **[PATTERNS_AND_CONVENTIONS.md](PATTERNS_AND_CONVENTIONS.md)**
   - Patterns utilisés
   - Naming conventions
   - Best practices du projet

### Pour Références:
5. **[ENDPOINTS_DATA_EXAMPLES.md](ENDPOINTS_DATA_EXAMPLES.md)**
   - Tous les endpoints avec exemples

6. **[SERVICES_DOCUMENTATION.md](SERVICES_DOCUMENTATION.md)**
   - Docs des services frontend

7. **[SERVICES_INDEX.md](SERVICES_INDEX.md)**
   - Index des services

---

## 🎯 Commandes Utiles

### Backend
```bash
npm run dev          # Mode développement
npm run build        # Build production
npm test            # Tests unitaires
```

### Frontend (Vite)
```bash
npm run dev          # Mode développement (hot reload)
npm run build        # Build production
npm run preview      # Prévisualiser le build
npm run lint        # Vérifier le code
```

---

## 🔗 Flux Données Simplifié

```
React Component
    ↓
Service Function (e.g., ticketService.getTickets())
    ↓
Axios (API Client)
    ↓
Backend API Endpoint (e.g., GET /tickets)
    ↓
Controller (Handler)
    ↓
DAO/Service (Database Logic)
    ↓
Database (SQLite)
```

---

## 📦 Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite** - Database
- **Axios** - HTTP client pour Snipe-IT

### Frontend
- **React 18** - UI Framework
- **Vite** - Build tool (très rapide!)
- **Axios** - HTTP requests
- **React Router** - Navigation
- **Context API** - State management

---

## ✨ Points Clés à Comprendre

### 1. Service Layer Pattern
Toute communication API passe par des **services**:
```javascript
// ❌ MAUVAIS - Dans un composant
fetch('/api/tickets')

// ✅ BON - Utiliser le service
import { getTickets } from '@/services/ticketService.js'
const tickets = await getTickets()
```

### 2. Axios Client Centralisé
Un seul client HTTP pour toute l'app:
```javascript
// src/api/client.js
export const backendApi = axios.create({
  baseURL: `${VITE_BACKEND_URL}/api`
})

// Utilisé partout:
backendApi.get('/tickets')
backendApi.post('/tickets', data)
```

### 3. Context pour Auth
L'authentification est gérée globalement:
```javascript
import { useAuth } from '@/context/AuthContext.jsx'

function MyComponent() {
  const { user, logout } = useAuth()
  // ...
}
```

### 4. Layout Components
Deux layouts principaux:
- **FrontofficeLayout** - Pages publiques (client)
- **BackofficeLayout** - Pages admin (personnel)

---

## 🎨 Structure Dossiers Frontend (NewApp)

```
src/
├── components/          ← Composants réutilisables
│   ├── BackofficeLayout.jsx    (Navbar admin)
│   ├── FrontofficeLayout.jsx   (Navbar client)
│   └── ProtectedRoute.jsx      (Contrôle accès)
│
├── pages/              ← Pages complètes
│   ├── Backoffice/     (Admin: Dashboard, Tickets, etc.)
│   └── Frontoffice/    (Client: Créer ticket, Board)
│
├── services/           ← Logique métier
│   ├── ticketService.js       (Opérations tickets)
│   ├── snipeItService.js      (Assets)
│   └── importService.js       (Imports CSV)
│
├── api/               ← HTTP clients
│   └── client.js      (Axios instances)
│
├── context/           ← State global
│   └── AuthContext.jsx
│
└── utils/            ← Fonctions utilitaires
    ├── csvHelper.js
    ├── formatters.js
    └── csvParser.js
```

---

## 🗄️ Structure Dossiers Backend

```
backend-resets_and_tickets/
├── src/
│   ├── config/              ← Configuration
│   │   ├── db.js           (Database setup)
│   │   └── snipeClient.js  (Snipe-IT client)
│   │
│   ├── controllers/         ← Handlers HTTP
│   │   ├── ticketController.js  (35+ handlers)
│   │   └── resetController.js
│   │
│   ├── dao/                ← Database access
│   │   └── ticketDao.js    (36+ fonctions)
│   │
│   ├── routes/             ← Endpoints
│   │   └── api.js          (34 routes)
│   │
│   └── server.js           ← Entrée app
│
├── data/               ← Database
│   └── database.sqlite
│
└── package.json
```

---

## 🚀 Premiers Pas: Créer une Nouvelle Feature

### Étape 1: Backend - Créer l'endpoint

```javascript
// src/routes/api.js
router.get('/mon-endpoint', monHandler)

// src/controllers/ticketController.js
export const monHandler = async (req, res) => {
  try {
    const result = await ticketDao.monFunction()
    res.json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// src/dao/ticketDao.js
export const monFunction = async () => {
  const sql = 'SELECT * FROM ...'
  return sqliteAll(sql)
}
```

### Étape 2: Frontend - Créer le service

```javascript
// src/services/myNewService.js
import { backendApi } from '../api/client.js'

export const getMyData = async () => {
  const res = await backendApi.get('/mon-endpoint')
  return res.data
}
```

### Étape 3: Frontend - Créer la page

```javascript
// src/pages/Backoffice/MyNewPage.jsx
import { useState, useEffect } from 'react'
import { getMyData } from '@/services/myNewService.js'

export default function MyNewPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const result = await getMyData()
      setData(result)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Chargement...</div>

  return (
    <div>
      <h1>Ma Nouvelle Page</h1>
      {data.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  )
}
```

### Étape 4: Ajouter la route

```javascript
// src/App.jsx
import MyNewPage from './pages/Backoffice/MyNewPage'

function App() {
  return (
    <Routes>
      <Route path="/my-new-page" element={<MyNewPage />} />
    </Routes>
  )
}
```

---

## 🛠️ Debugging

### Backend
```bash
# Vérifier les logs
npm run dev    # Affiche les erreurs

# Vérifier la database
sqlite3 data/database.sqlite
sqlite> SELECT * FROM tickets;
```

### Frontend
```bash
# Dev tools
F12 ou Ctrl+Shift+I

# React DevTools
# Chrome/Firefox: Extension React DevTools

# Vérifier les requêtes
Onglet "Network" dans DevTools
```

---

## 📖 Ressources

### React (Débutant)
- [React Official Docs](https://react.dev)
- [React Hooks Guide](https://react.dev/reference/react)
- [useState, useEffect](https://react.dev/reference/react/useState)

### Vite
- [Vite Docs](https://vitejs.dev)
- [Vite Setup Guide](https://vitejs.dev/guide/)

### JavaScript
- [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [Async/Await](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises)

### Express.js
- [Express Docs](https://expressjs.com)
- [REST API Best Practices](https://restfulapi.net)

---

## ❓ FAQ

**Q: Par où commencer pour un novice?**  
A: Lire [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md), puis créer une simple page.

**Q: Comment ajouter un nouvel endpoint API?**  
A: Voir [BACKEND_GUIDE.md](BACKEND_GUIDE.md) - Créer un endpoint

**Q: Comment faire une requête API depuis React?**  
A: Voir [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) - Services et Requêtes

**Q: Où sont les composants réutilisables?**  
A: Voir `src/components/` et [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)

**Q: Comment fonctionne la navigation?**  
A: React Router est configuré dans `src/App.jsx`

**Q: Où sont les styles CSS?**  
A: Voir `src/index.css` et `src/pages/` (styles inline ou fichiers)

---

## ✅ Checklist Installation

- [ ] Node.js installé (`node -v`)
- [ ] Dépendances backend: `npm install` dans backend/
- [ ] Dépendances frontend: `npm install` dans NewApp/
- [ ] `.env.local` créé dans NewApp/
- [ ] Backend démarre: `npm run dev` (port 5000)
- [ ] Frontend démarre: `npm run dev` (port 5173)
- [ ] Onglet Network en dev tools vérifie les requêtes API

---

## 🎓 Chemin d'Apprentissage Recommandé

**Semaine 1: Comprendre la structure**
1. Lire ce fichier et FRONTEND_GUIDE.md
2. Lancer les serveurs
3. Explorer les fichiers existants

**Semaine 2: Créer une simple page**
1. Créer une page React simple
2. Appeler un endpoint existant
3. Afficher les données

**Semaine 3: Créer un endpoint complet**
1. Backend: créer l'API
2. Frontend: créer le service
3. Frontend: créer la page

**Semaine 4: Maîtriser les patterns**
1. Ajouter des validations
2. Gérer les erreurs
3. Ajouter des tests

---

**Prêt à commencer? → Ouvrir [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** 🚀
