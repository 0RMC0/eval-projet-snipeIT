# 📚 DOCUMENTATION COMPLÈTE DES ENDPOINTS

**Guide Détaillé:** Données à envoyer pour chaque endpoint avec exemples

---

## Table des Matières
1. [BACKEND TICKETS API](#backend-tickets-api)
2. [SNIPE-IT API](#snipe-it-api)
3. [Formats de Données Communs](#formats-de-données-communs)
4. [Codes d'Erreur](#codes-derreur)

---

# BACKEND TICKETS API

## CRUD - CREATE (POST)

### 📤 POST `/tickets` - Créer un ticket

**Méthode:** `POST`  
**Fonction Service:** `createTicket(data)`

**Headers Requis:**
```json
{
  "Content-Type": "application/json"
}
```

**Corps de la Requête:**
```json
{
  "title": "Problème imprimante",
  "description": "L'imprimante du 3e étage ne fonctionne pas",
  "status": "Ouvert",
  "priority": "Haute",
  "items": ["TAG001", "TAG002"]
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `title` | string | ✅ Oui | Titre du ticket |
| `description` | string | ✅ Oui | Description détaillée |
| `status` | string | ✅ Oui | Statut initial (ex: "Ouvert") |
| `priority` | string | ✅ Oui | Priorité (ex: "Haute", "Basse") |
| `items` | array | ❌ Non | Tags des assets associés |

**Réponse 201 Created:**
```json
{
  "id": 1,
  "num_ticket": 1001,
  "date": "12/06/2026",
  "time": "10:30",
  "title": "Problème imprimante",
  "description": "L'imprimante du 3e étage ne fonctionne pas",
  "status": "Ouvert",
  "priority": "Haute",
  "items": ["TAG001", "TAG002"],
  "message": "Ticket created successfully"
}
```

---

## CRUD - READ (GET)

### 📥 GET `/tickets` - Récupérer tous les tickets

**Méthode:** `GET`  
**Fonction Service:** `getTickets()`

**Paramètres Query:** Aucun

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "num_ticket": 1001,
      "date": "12/06/2026",
      "time": "10:30",
      "title": "Problème imprimante",
      "description": "L'imprimante du 3e étage ne fonctionne pas",
      "status": "Ouvert",
      "priority": "Haute",
      "items": ["TAG001", "TAG002"]
    },
    {
      "id": 2,
      "num_ticket": 1002,
      "date": "12/06/2026",
      "time": "11:15",
      "title": "Écran cassé",
      "description": "L'écran du poste 5 est endommagé",
      "status": "En Cours",
      "priority": "Moyenne",
      "items": ["TAG003"]
    }
  ]
}
```

---

### 📥 GET `/tickets/:id` - Récupérer un ticket spécifique

**Méthode:** `GET`  
**Fonction Service:** `getTicketById(id)`  
**URL:** `/tickets/1`

**Paramètres de Route:**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | integer | ID du ticket |

**Réponse 200 OK:**
```json
{
  "id": 1,
  "num_ticket": 1001,
  "date": "12/06/2026",
  "time": "10:30",
  "title": "Problème imprimante",
  "description": "L'imprimante du 3e étage ne fonctionne pas",
  "status": "Ouvert",
  "priority": "Haute",
  "items": ["TAG001", "TAG002"],
  "status_history": [
    {
      "date": "12/06/2026",
      "time": "10:30",
      "status": "Ouvert",
      "comment": "Ticket créé"
    }
  ]
}
```

**Réponse 404 Not Found:**
```json
{
  "error": "Ticket not found"
}
```

---

## CRUD - UPDATE (PUT/PATCH)

### 🔄 PUT `/tickets/:id` - Mettre à jour complètement un ticket

**Méthode:** `PUT`  
**Fonction Service:** `updateTicket(id, data)`  
**URL:** `/tickets/1`

**Corps de la Requête:**
```json
{
  "title": "Problème imprimante - URGENT",
  "description": "L'imprimante du 3e étage ne fonctionne pas depuis ce matin"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `title` | string | ✅ Oui | Nouveau titre |
| `description` | string | ✅ Oui | Nouvelle description |

**Réponse 200 OK:**
```json
{
  "message": "Ticket updated successfully",
  "ticket": {
    "id": 1,
    "title": "Problème imprimante - URGENT",
    "description": "L'imprimante du 3e étage ne fonctionne pas depuis ce matin"
  }
}
```

---

### 🔧 PATCH `/tickets/:id` - Mise à jour partielle

**Méthode:** `PATCH`  
**Fonction Service:** `partialUpdateTicket(id, data)`  
**URL:** `/tickets/1`

**Corps de la Requête (exemple - seulement certains champs):**
```json
{
  "title": "Problème imprimante - URGENT"
}
```

**Paramètres (tous optionnels):**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `title` | string | Nouveau titre |
| `description` | string | Nouvelle description |
| `status` | string | Nouveau statut |
| `priority` | string | Nouvelle priorité |

**Réponse 200 OK:**
```json
{
  "message": "Ticket updated successfully",
  "ticket": {
    "id": 1,
    "title": "Problème imprimante - URGENT"
  }
}
```

---

## CRUD - DELETE

### 🗑️ DELETE `/tickets/:id` - Supprimer un ticket

**Méthode:** `DELETE`  
**Fonction Service:** `deleteTicket(id)`  
**URL:** `/tickets/1`

**Corps de la Requête:** Aucun

**Réponse 200 OK:**
```json
{
  "message": "Ticket deleted successfully",
  "id": 1
}
```

**Réponse 404 Not Found:**
```json
{
  "error": "Ticket not found"
}
```

---

## FIELD OPERATIONS

### 📝 PUT `/tickets/:id/title` - Mettre à jour le titre

**Méthode:** `PUT`  
**Fonction Service:** `updateTicketTitle(id, title)`  
**URL:** `/tickets/1/title`

**Corps de la Requête:**
```json
{
  "title": "Nouveau titre du ticket"
}
```

**Réponse 200 OK:**
```json
{
  "message": "Title updated successfully",
  "title": "Nouveau titre du ticket"
}
```

---

### 📝 PUT `/tickets/:id/description` - Mettre à jour la description

**Méthode:** `PUT`  
**Fonction Service:** `updateTicketDescription(id, description)`  
**URL:** `/tickets/1/description`

**Corps de la Requête:**
```json
{
  "description": "Nouvelle description détaillée du problème"
}
```

**Réponse 200 OK:**
```json
{
  "message": "Description updated successfully",
  "description": "Nouvelle description détaillée du problème"
}
```

---

### 🎯 PUT `/tickets/:id/status` - Changer le statut

**Méthode:** `PUT`  
**Fonction Service:** `updateTicketStatus(id, status, comment)`  
**URL:** `/tickets/1/status`

**Corps de la Requête:**
```json
{
  "status": "En Cours",
  "comment": "Début du diagnostic - technicien assigné"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `status` | string | ✅ Oui | Nouveau statut |
| `comment` | string | ❌ Non | Commentaire sur le changement |

**Réponse 200 OK:**
```json
{
  "message": "Ticket status updated successfully",
  "status": "En Cours",
  "comment": "Début du diagnostic - technicien assigné"
}
```

---

### 🎯 PUT `/tickets/:id/priority` - Changer la priorité

**Méthode:** `PUT`  
**Fonction Service:** `updateTicketPriority(id, priority)`  
**URL:** `/tickets/1/priority`

**Corps de la Requête:**
```json
{
  "priority": "Critique"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `priority` | string | ✅ Oui | Nouvelle priorité |

**Réponse 200 OK:**
```json
{
  "message": "Priority updated successfully",
  "priority": "Critique"
}
```

---

### 📋 GET `/tickets/:id/history` - Historique du ticket

**Méthode:** `GET`  
**Fonction Service:** `getTicketHistory(id)`  
**URL:** `/tickets/1/history`

**Réponse 200 OK:**
```json
{
  "ticket_id": 1,
  "history": [
    {
      "date": "12/06/2026",
      "time": "10:30",
      "event": "status_change",
      "old_value": "Ouvert",
      "new_value": "En Cours",
      "comment": "Diagnostic en cours"
    },
    {
      "date": "12/06/2026",
      "time": "10:35",
      "event": "priority_change",
      "old_value": "Haute",
      "new_value": "Critique",
      "comment": null
    }
  ]
}
```

---

## SEARCH & FILTERING

### 🔍 GET `/tickets-search` - Rechercher des tickets

**Méthode:** `GET`  
**Fonction Service:** `searchTickets(query)`  
**URL:** `/tickets-search?q=imprimante`

**Paramètres Query:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `q` | string | ✅ Oui | Terme de recherche |

**Réponse 200 OK:**
```json
{
  "query": "imprimante",
  "results": [
    {
      "id": 1,
      "num_ticket": 1001,
      "title": "Problème imprimante",
      "description": "L'imprimante du 3e étage ne fonctionne pas",
      "status": "Ouvert"
    }
  ],
  "count": 1
}
```

---

### 🏷️ GET `/tickets-status/:status` - Tickets par statut

**Méthode:** `GET`  
**Fonction Service:** `getTicketsByStatus(status)`  
**URL:** `/tickets-status/Ouvert`

**Paramètres de Route:**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `status` | string | Statut à filtrer |

**Réponse 200 OK:**
```json
{
  "status": "Ouvert",
  "tickets": [
    {
      "id": 1,
      "num_ticket": 1001,
      "title": "Problème imprimante",
      "status": "Ouvert"
    }
  ],
  "count": 1
}
```

---

### ⚡ GET `/tickets-priority/:priority` - Tickets par priorité

**Méthode:** `GET`  
**Fonction Service:** `getTicketsByPriority(priority)`  
**URL:** `/tickets-priority/Haute`

**Paramètres de Route:**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `priority` | string | Priorité à filtrer |

**Réponse 200 OK:**
```json
{
  "priority": "Haute",
  "tickets": [
    {
      "id": 1,
      "num_ticket": 1001,
      "title": "Problème imprimante",
      "priority": "Haute"
    }
  ],
  "count": 1
}
```

---

### 🔎 GET `/tickets-filter` - Filtrage avancé

**Méthode:** `GET`  
**Fonction Service:** `filterTickets(options)`  
**URL:** `/tickets-filter?status=Ouvert&priority=Haute&search=imprimante&limit=10&offset=0`

**Paramètres Query (tous optionnels):**
| Paramètre | Type | Description | Défaut |
|-----------|------|-------------|--------|
| `status` | string | Filtrer par statut | null |
| `priority` | string | Filtrer par priorité | null |
| `search` | string | Recherche texte | null |
| `limit` | integer | Nombre de résultats | 10 |
| `offset` | integer | Décalage (pagination) | 0 |

**Réponse 200 OK:**
```json
{
  "filters": {
    "status": "Ouvert",
    "priority": "Haute",
    "search": "imprimante"
  },
  "tickets": [
    {
      "id": 1,
      "num_ticket": 1001,
      "title": "Problème imprimante",
      "status": "Ouvert",
      "priority": "Haute"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

---

### 📄 GET `/tickets-paginated` - Tickets avec pagination

**Méthode:** `GET`  
**Fonction Service:** `getTicketsWithPagination(options)`  
**URL:** `/tickets-paginated?limit=20&offset=0&sort=date&order=DESC`

**Paramètres Query:**
| Paramètre | Type | Description | Défaut |
|-----------|------|-------------|--------|
| `limit` | integer | Nombre de résultats | 10 |
| `offset` | integer | Décalage | 0 |
| `sort` | string | Champ de tri | id |
| `order` | string | ASC ou DESC | DESC |

**Réponse 200 OK:**
```json
{
  "tickets": [
    {
      "id": 2,
      "num_ticket": 1002,
      "title": "Écran cassé",
      "date": "12/06/2026",
      "status": "En Cours"
    },
    {
      "id": 1,
      "num_ticket": 1001,
      "title": "Problème imprimante",
      "date": "12/06/2026",
      "status": "Ouvert"
    }
  ],
  "pagination": {
    "total": 2,
    "limit": 20,
    "offset": 0,
    "pages": 1
  }
}
```

---

## STATISTICS

### 📊 GET `/tickets-stats` - Statistiques complètes

**Méthode:** `GET`  
**Fonction Service:** `getTicketsStatistics()`

**Réponse 200 OK:**
```json
{
  "total": 2,
  "by_status": {
    "Ouvert": 1,
    "En Cours": 1,
    "Fermé": 0
  },
  "by_priority": {
    "Basse": 0,
    "Moyenne": 1,
    "Haute": 1,
    "Critique": 0
  },
  "avg_resolution_time": "2.5h",
  "total_assets": 3
}
```

---

### 🔢 GET `/tickets-count` - Nombre total de tickets

**Méthode:** `GET`  
**Fonction Service:** `countTickets()`

**Réponse 200 OK:**
```json
{
  "count": 2
}
```

---

### 🏷️ GET `/tickets-count-status` - Comptage par statut

**Méthode:** `GET`  
**Fonction Service:** `countTicketsByStatus()`

**Réponse 200 OK:**
```json
[
  {
    "status": "Ouvert",
    "count": 1
  },
  {
    "status": "En Cours",
    "count": 1
  },
  {
    "status": "Fermé",
    "count": 0
  }
]
```

---

### ⚡ GET `/tickets-count-priority` - Comptage par priorité

**Méthode:** `GET`  
**Fonction Service:** `countTicketsByPriority()`

**Réponse 200 OK:**
```json
[
  {
    "priority": "Basse",
    "count": 0
  },
  {
    "priority": "Moyenne",
    "count": 1
  },
  {
    "priority": "Haute",
    "count": 1
  },
  {
    "priority": "Critique",
    "count": 0
  }
]
```

---

## ASSETS MANAGEMENT

### 📦 GET `/tickets/:id/assets` - Assets d'un ticket

**Méthode:** `GET`  
**Fonction Service:** `getTicketAssets(id)`  
**URL:** `/tickets/1/assets`

**Réponse 200 OK:**
```json
{
  "ticket_id": 1,
  "assets": ["TAG001", "TAG002"]
}
```

---

### ➕ POST `/tickets/:id/assets` - Ajouter un asset

**Méthode:** `POST`  
**Fonction Service:** `addAssetToTicket(id, assetTag)`  
**URL:** `/tickets/1/assets`

**Corps de la Requête:**
```json
{
  "assetTag": "TAG003"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `assetTag` | string | ✅ Oui | Tag de l'asset |

**Réponse 200 OK:**
```json
{
  "message": "Asset added successfully",
  "ticket_id": 1,
  "assetTag": "TAG003",
  "assets": ["TAG001", "TAG002", "TAG003"]
}
```

---

### ❌ DELETE `/tickets/:id/assets/:assetTag` - Retirer un asset

**Méthode:** `DELETE`  
**Fonction Service:** `removeAssetFromTicket(id, assetTag)`  
**URL:** `/tickets/1/assets/TAG003`

**Paramètres de Route:**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | integer | ID du ticket |
| `assetTag` | string | Tag de l'asset |

**Réponse 200 OK:**
```json
{
  "message": "Asset removed successfully",
  "ticket_id": 1,
  "assetTag": "TAG003",
  "assets": ["TAG001", "TAG002"]
}
```

---

### 🔄 PUT `/tickets/:id/assets` - Remplacer les assets

**Méthode:** `PUT`  
**Fonction Service:** `replaceTicketAssets(id, items)`  
**URL:** `/tickets/1/assets`

**Corps de la Requête:**
```json
{
  "items": ["TAG001", "TAG004", "TAG005"]
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `items` | array | ✅ Oui | Nouvel array de tags |

**Réponse 200 OK:**
```json
{
  "message": "Assets replaced successfully",
  "ticket_id": 1,
  "assets": ["TAG001", "TAG004", "TAG005"]
}
```

---

## REFERENCE DATA

### 📋 GET `/statuses` - Liste des statuts

**Méthode:** `GET`  
**Fonction Service:** `getStatuses()`

**Réponse 200 OK:**
```json
{
  "statuses": [
    {
      "id": 1,
      "name": "Ouvert"
    },
    {
      "id": 2,
      "name": "En Cours"
    },
    {
      "id": 3,
      "name": "Fermé"
    }
  ]
}
```

---

### ⚡ GET `/priorities` - Liste des priorités

**Méthode:** `GET`  
**Fonction Service:** `getPriorities()`

**Réponse 200 OK:**
```json
{
  "priorities": [
    {
      "id": 1,
      "name": "Basse"
    },
    {
      "id": 2,
      "name": "Moyenne"
    },
    {
      "id": 3,
      "name": "Haute"
    },
    {
      "id": 4,
      "name": "Critique"
    }
  ]
}
```

---

## KANBAN & SETTINGS

### ⚙️ GET `/kanban/settings` - Paramètres Kanban

**Méthode:** `GET`  
**Fonction Service:** `getKanbanSettings()`

**Réponse 200 OK:**
```json
{
  "settings": {
    "column_order": ["Ouvert", "En Cours", "Fermé"],
    "card_limit": 20,
    "show_details": true,
    "wip_limits": {
      "Ouvert": null,
      "En Cours": 5,
      "Fermé": null
    }
  }
}
```

---

### ⚙️ PUT `/kanban/settings` - Mettre à jour les paramètres

**Méthode:** `PUT`  
**Fonction Service:** `updateKanbanSettings(settings)`

**Corps de la Requête:**
```json
{
  "column_order": ["Ouvert", "En Cours", "En Attente", "Fermé"],
  "card_limit": 25,
  "show_details": true,
  "wip_limits": {
    "Ouvert": null,
    "En Cours": 8,
    "En Attente": 3,
    "Fermé": null
  }
}
```

**Réponse 200 OK:**
```json
{
  "message": "Settings updated successfully",
  "settings": {
    "column_order": ["Ouvert", "En Cours", "En Attente", "Fermé"],
    "card_limit": 25
  }
}
```

---

### 🌐 GET `/kanban/languages` - Langues disponibles

**Méthode:** `GET`  
**Fonction Service:** `getLanguages()`

**Réponse 200 OK:**
```json
{
  "languages": [
    {
      "id": 1,
      "code": "fr",
      "name": "Français"
    },
    {
      "id": 2,
      "code": "en",
      "name": "English"
    }
  ]
}
```

---

### ➕ POST `/kanban/languages` - Ajouter une langue

**Méthode:** `POST`  
**Fonction Service:** `createLanguage(code, name)`

**Corps de la Requête:**
```json
{
  "code": "es",
  "name": "Español"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `code` | string | ✅ Oui | Code langue (ex: fr, en) |
| `name` | string | ✅ Oui | Nom de la langue |

**Réponse 201 Created:**
```json
{
  "message": "Language created successfully",
  "language": {
    "id": 3,
    "code": "es",
    "name": "Español"
  }
}
```

---

### 📝 GET `/kanban/status-names` - Noms de statuts multilingues

**Méthode:** `GET`  
**Fonction Service:** `getStatusNames()`

**Réponse 200 OK:**
```json
{
  "status_names": [
    {
      "id": 1,
      "status_id": 1,
      "language_code": "fr",
      "name": "Ouvert"
    },
    {
      "id": 2,
      "status_id": 1,
      "language_code": "en",
      "name": "Open"
    }
  ]
}
```

---

### 🔄 PUT `/kanban/status-names` - Ajouter/Mettre à jour un nom de statut

**Méthode:** `PUT`  
**Fonction Service:** `upsertStatusName(statusId, languageCode, name)`

**Corps de la Requête:**
```json
{
  "statusId": 1,
  "languageCode": "es",
  "name": "Abierto"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `statusId` | integer | ✅ Oui | ID du statut |
| `languageCode` | string | ✅ Oui | Code langue |
| `name` | string | ✅ Oui | Nom du statut |

**Réponse 200 OK:**
```json
{
  "message": "Status name upserted successfully",
  "statusName": {
    "id": 3,
    "status_id": 1,
    "language_code": "es",
    "name": "Abierto"
  }
}
```

---

### ❌ DELETE `/kanban/status-names/:id` - Supprimer un nom de statut

**Méthode:** `DELETE`  
**Fonction Service:** `deleteStatusName(id)`  
**URL:** `/kanban/status-names/3`

**Réponse 200 OK:**
```json
{
  "message": "Status name deleted successfully",
  "id": 3
}
```

---

## BULK OPERATIONS

### 📤 POST `/tickets/bulk` - Import en masse

**Méthode:** `POST`  
**Fonction Service:** `bulkImportTickets(tickets)`

**Corps de la Requête:**
```json
{
  "tickets": [
    {
      "num_ticket": 2001,
      "date": "12/06/2026",
      "time": "14:00",
      "title": "Problème réseau",
      "description": "Connexion Internet instable",
      "status": "Ouvert",
      "priority": "Haute",
      "items": ["TAG010"]
    },
    {
      "num_ticket": 2002,
      "date": "12/06/2026",
      "time": "14:15",
      "title": "Clavier cassé",
      "description": "Les touches Z et Q ne fonctionnent pas",
      "status": "Ouvert",
      "priority": "Moyenne",
      "items": []
    }
  ]
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `tickets` | array | ✅ Oui | Array d'objets ticket |

**Réponse 200 OK:**
```json
{
  "message": "Bulk import completed successfully",
  "imported": 2,
  "failed": 0,
  "results": [
    {
      "num_ticket": 2001,
      "success": true,
      "id": 3,
      "message": "Ticket imported"
    },
    {
      "num_ticket": 2002,
      "success": true,
      "id": 4,
      "message": "Ticket imported"
    }
  ]
}
```

---

## SYSTEM

### 🔄 GET `/reset` - Réinitialiser les données

**Méthode:** `GET`  
**Fonction Service:** `resetData()`

**⚠️ ATTENTION:** Cette opération supprime TOUTES les données!

**Réponse 200 OK:**
```json
{
  "message": "Database reset successfully",
  "timestamp": "2026-06-12T14:30:00Z",
  "data_deleted": {
    "tickets": 10,
    "assets": 15,
    "statuses": 3
  }
}
```

---

---

# SNIPE-IT API

## ASSETS - CRUD

### 📥 GET `/api-snipe/hardware` - Tous les assets

**Méthode:** `GET`  
**Fonction Service:** `getAllAssets(options)`

**Paramètres Query (optionnels):**
```
GET /api-snipe/hardware?limit=500&offset=0
```

| Paramètre | Type | Description | Défaut |
|-----------|------|-------------|--------|
| `limit` | integer | Nombre de résultats | 500 |
| `offset` | integer | Décalage | 0 |

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Imprimante HP LaserJet",
      "asset_tag": "TAG001",
      "serial": "SN12345678",
      "status": "Ready to Deploy",
      "category": {
        "id": 1,
        "name": "Printers"
      },
      "manufacturer": {
        "id": 1,
        "name": "HP"
      },
      "location": {
        "id": 1,
        "name": "3e étage"
      },
      "assigned_to": null
    }
  ],
  "total": 1,
  "offset": 0
}
```

---

### 📥 GET `/api-snipe/hardware/:id` - Asset spécifique

**Méthode:** `GET`  
**Fonction Service:** `getAssetById(assetId)`  
**URL:** `/api-snipe/hardware/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "Imprimante HP LaserJet",
  "asset_tag": "TAG001",
  "serial": "SN12345678",
  "status": "Ready to Deploy",
  "category": {
    "id": 1,
    "name": "Printers"
  },
  "manufacturer": {
    "id": 1,
    "name": "HP"
  },
  "location": {
    "id": 1,
    "name": "3e étage"
  },
  "assigned_to": null,
  "created_at": "2026-01-15T10:30:00Z",
  "updated_at": "2026-06-12T14:30:00Z"
}
```

---

### 🔍 GET `/api-snipe/hardware?search=TAG001` - Rechercher un asset

**Méthode:** `GET`  
**Fonction Service:** `searchAssetByTag(assetTag)`  
**URL:** `/api-snipe/hardware?search=TAG001&limit=1`

**Paramètres Query:**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `search` | string | Terme de recherche |
| `limit` | integer | Nombre de résultats |

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "asset_tag": "TAG001",
      "name": "Imprimante HP LaserJet"
    }
  ]
}
```

---

### ➕ POST `/api-snipe/hardware` - Créer un asset

**Méthode:** `POST`  
**Fonction Service:** `createAsset(assetData)`

**Corps de la Requête:**
```json
{
  "name": "Nouvel Ordinateur",
  "asset_tag": "TAG020",
  "serial": "SN99999999",
  "model_id": 5,
  "category_id": 2,
  "manufacturer_id": 3,
  "location_id": 1,
  "status_id": 1
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `name` | string | ✅ Oui | Nom de l'asset |
| `asset_tag` | string | ✅ Oui | Tag unique |
| `serial` | string | ❌ Non | Numéro de série |
| `model_id` | integer | ❌ Non | ID du modèle |
| `category_id` | integer | ❌ Non | ID de la catégorie |
| `manufacturer_id` | integer | ❌ Non | ID du fabricant |
| `location_id` | integer | ❌ Non | ID de la localisation |
| `status_id` | integer | ❌ Non | ID du statut |

**Réponse 201 Created:**
```json
{
  "status": "success",
  "messages": "Asset created successfully",
  "payload": {
    "id": 20,
    "asset_tag": "TAG020",
    "name": "Nouvel Ordinateur"
  }
}
```

---

### 🔄 PUT `/api-snipe/hardware/:id` - Mettre à jour un asset

**Méthode:** `PUT`  
**Fonction Service:** `updateAsset(assetId, updateData)`  
**URL:** `/api-snipe/hardware/1`

**Corps de la Requête (exemple partiel):**
```json
{
  "name": "Imprimante HP LaserJet Pro",
  "location_id": 2,
  "status_id": 2
}
```

**Paramètres (tous optionnels):**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `name` | string | Nouveau nom |
| `asset_tag` | string | Nouveau tag |
| `serial` | string | Nouveau numéro de série |
| `location_id` | integer | Nouvelle localisation |
| `status_id` | integer | Nouveau statut |
| `assigned_to` | integer | Nouvel utilisateur assigné |

**Réponse 200 OK:**
```json
{
  "status": "success",
  "messages": "Asset updated successfully",
  "payload": {
    "id": 1,
    "name": "Imprimante HP LaserJet Pro"
  }
}
```

---

### ❌ DELETE `/api-snipe/hardware/:id` - Supprimer un asset

**Méthode:** `DELETE`  
**Fonction Service:** `deleteAsset(assetId)`  
**URL:** `/api-snipe/hardware/1`

**Réponse 200 OK:**
```json
{
  "status": "success",
  "messages": "Asset deleted successfully"
}
```

---

## FILTRAGE PAR STATUS & CATÉGORIE

### 🏷️ GET `/api-snipe/hardware?status=Ready` - Assets par statut

**Méthode:** `GET`  
**Fonction Service:** `getAssetsByStatus(status)`

**URL Exemple:**
```
/api-snipe/hardware?status=Ready%20to%20Deploy&limit=500
```

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "asset_tag": "TAG001",
      "status": "Ready to Deploy"
    },
    {
      "id": 2,
      "asset_tag": "TAG002",
      "status": "Ready to Deploy"
    }
  ]
}
```

---

### 📦 GET `/api-snipe/hardware?category_id=2` - Assets par catégorie

**Méthode:** `GET`  
**Fonction Service:** `getAssetsByCategory(categoryId)`

**URL Exemple:**
```
/api-snipe/hardware?category_id=2&limit=500
```

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 3,
      "asset_tag": "TAG003",
      "category": {
        "id": 2,
        "name": "Computers"
      }
    }
  ]
}
```

---

## REFERENCES

### 📋 GET `/api-snipe/categories` - Toutes les catégories

**Méthode:** `GET`  
**Fonction Service:** `getCategories()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Printers",
      "category_type": "asset"
    },
    {
      "id": 2,
      "name": "Computers",
      "category_type": "asset"
    }
  ],
  "total": 2
}
```

---

### 📋 GET `/api-snipe/categories/:id` - Catégorie spécifique

**Méthode:** `GET`  
**Fonction Service:** `getCategoryById(categoryId)`  
**URL:** `/api-snipe/categories/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "Printers",
  "category_type": "asset",
  "created_at": "2025-01-01T00:00:00Z"
}
```

---

### 🏭 GET `/api-snipe/manufacturers` - Tous les fabricants

**Méthode:** `GET`  
**Fonction Service:** `getManufacturers()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "HP"
    },
    {
      "id": 2,
      "name": "Dell"
    },
    {
      "id": 3,
      "name": "Lenovo"
    }
  ]
}
```

---

### 🏭 GET `/api-snipe/manufacturers/:id` - Fabricant spécifique

**Méthode:** `GET`  
**Fonction Service:** `getManufacturerById(manufacturerId)`  
**URL:** `/api-snipe/manufacturers/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "HP",
  "url": "https://www.hp.com"
}
```

---

### 📍 GET `/api-snipe/locations` - Toutes les localisations

**Méthode:** `GET`  
**Fonction Service:** `getLocations()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "3e étage",
      "address": "Paris"
    },
    {
      "id": 2,
      "name": "Sous-sol",
      "address": "Paris"
    }
  ]
}
```

---

### 📍 GET `/api-snipe/locations/:id` - Localisation spécifique

**Méthode:** `GET`  
**Fonction Service:** `getLocationById(locationId)`  
**URL:** `/api-snipe/locations/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "3e étage",
  "address": "Paris",
  "city": "Paris",
  "state": "Île-de-France",
  "country": "France"
}
```

---

### 👥 GET `/api-snipe/users` - Tous les utilisateurs

**Méthode:** `GET`  
**Fonction Service:** `getUsers()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Jean Dupont",
      "email": "jean@company.com",
      "username": "jdupont"
    },
    {
      "id": 2,
      "name": "Marie Martin",
      "email": "marie@company.com",
      "username": "mmartin"
    }
  ]
}
```

---

### 👥 GET `/api-snipe/users/:id` - Utilisateur spécifique

**Méthode:** `GET`  
**Fonction Service:** `getUserById(userId)`  
**URL:** `/api-snipe/users/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "Jean Dupont",
  "email": "jean@company.com",
  "username": "jdupont",
  "department": {
    "id": 1,
    "name": "IT"
  },
  "location": {
    "id": 1,
    "name": "3e étage"
  }
}
```

---

### 🏷️ GET `/api-snipe/statuslabels` - Tous les statuts

**Méthode:** `GET`  
**Fonction Service:** `getStatusLabels()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Ready to Deploy",
      "type": "deployable"
    },
    {
      "id": 2,
      "name": "Pending",
      "type": "pending"
    },
    {
      "id": 3,
      "name": "Archived",
      "type": "archived"
    }
  ]
}
```

---

### 🏷️ GET `/api-snipe/statuslabels/:id` - Statut spécifique

**Méthode:** `GET`  
**Fonction Service:** `getStatusLabelById(statusLabelId)`  
**URL:** `/api-snipe/statuslabels/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "Ready to Deploy",
  "type": "deployable"
}
```

---

### 💻 GET `/api-snipe/models` - Tous les modèles

**Méthode:** `GET`  
**Fonction Service:** `getAssetModels()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "LaserJet Pro",
      "manufacturer": {
        "id": 1,
        "name": "HP"
      }
    },
    {
      "id": 2,
      "name": "OptiPlex 7090",
      "manufacturer": {
        "id": 2,
        "name": "Dell"
      }
    }
  ]
}
```

---

### 💻 GET `/api-snipe/models/:id` - Modèle spécifique

**Méthode:** `GET`  
**Fonction Service:** `getAssetModelById(modelId)`  
**URL:** `/api-snipe/models/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "LaserJet Pro",
  "manufacturer": {
    "id": 1,
    "name": "HP"
  },
  "category": {
    "id": 1,
    "name": "Printers"
  }
}
```

---

### 🏢 GET `/api-snipe/departments` - Tous les départements

**Méthode:** `GET`  
**Fonction Service:** `getDepartments()`

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "IT",
      "location": {
        "id": 1,
        "name": "3e étage"
      }
    },
    {
      "id": 2,
      "name": "HR",
      "location": {
        "id": 1,
        "name": "3e étage"
      }
    }
  ]
}
```

---

### 🏢 GET `/api-snipe/departments/:id` - Département spécifique

**Méthode:** `GET`  
**Fonction Service:** `getDepartmentById(departmentId)`  
**URL:** `/api-snipe/departments/1`

**Réponse 200 OK:**
```json
{
  "id": 1,
  "name": "IT",
  "location": {
    "id": 1,
    "name": "3e étage"
  }
}
```

---

## ASSET ASSIGNMENTS

### 🔗 PUT `/api-snipe/hardware/:id` - Assigner un asset

**Méthode:** `PUT`  
**Fonction Service:** `assignAssetToUser(assetId, userId, data)`  
**URL:** `/api-snipe/hardware/1`

**Corps de la Requête:**
```json
{
  "assigned_to": 5,
  "assigned_date": "2026-06-12"
}
```

**Paramètres:**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `assigned_to` | integer | ✅ Oui | ID de l'utilisateur |
| `assigned_date` | string | ❌ Non | Date d'assignation |

**Réponse 200 OK:**
```json
{
  "status": "success",
  "messages": "Asset assigned successfully",
  "payload": {
    "id": 1,
    "assigned_to": 5
  }
}
```

---

### 🔓 PUT `/api-snipe/hardware/:id` - Désassigner un asset

**Méthode:** `PUT`  
**Fonction Service:** `unassignAsset(assetId)`  
**URL:** `/api-snipe/hardware/1`

**Corps de la Requête:**
```json
{
  "assigned_to": null
}
```

**Réponse 200 OK:**
```json
{
  "status": "success",
  "messages": "Asset unassigned successfully",
  "payload": {
    "id": 1,
    "assigned_to": null
  }
}
```

---

### 📦 GET `/api-snipe/hardware?assigned_to=5` - Assets d'un utilisateur

**Méthode:** `GET`  
**Fonction Service:** `getUserAssets(userId)`

**URL Exemple:**
```
/api-snipe/hardware?assigned_to=5&limit=500
```

**Réponse 200 OK:**
```json
{
  "data": [
    {
      "id": 1,
      "asset_tag": "TAG001",
      "name": "Imprimante HP",
      "assigned_to": {
        "id": 5,
        "name": "Jean Dupont"
      }
    }
  ]
}
```

---

---

# FORMATS DE DONNÉES COMMUNS

## Statuts Courants

```json
{
  "ticket_statuses": [
    "Ouvert",
    "En Cours",
    "En Attente",
    "Fermé"
  ]
}
```

---

## Priorités Courantes

```json
{
  "ticket_priorities": [
    "Basse",
    "Moyenne",
    "Haute",
    "Critique"
  ]
}
```

---

## Format de Réponse Standard

### Succès
```json
{
  "message": "Operation completed successfully",
  "data": { }
}
```

### Erreur 400 Bad Request
```json
{
  "error": "Invalid request parameters",
  "details": "Title is required"
}
```

### Erreur 404 Not Found
```json
{
  "error": "Resource not found",
  "id": 999
}
```

### Erreur 422 Unprocessable Entity
```json
{
  "error": "Validation failed",
  "details": "Asset tag already exists"
}
```

### Erreur 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Database connection failed"
}
```

---

# CODES D'ERREUR

| Code | Signification | Description |
|------|---------------|-------------|
| 200 | OK | Opération réussie |
| 201 | Created | Ressource créée |
| 204 | No Content | Succès, pas de contenu |
| 400 | Bad Request | Paramètres invalides |
| 404 | Not Found | Ressource non trouvée |
| 409 | Conflict | Conflit (ex: asset tag dupliqué) |
| 422 | Unprocessable Entity | Validation métier échouée |
| 500 | Internal Server Error | Erreur serveur |

---

## Notes Importantes

✅ Tous les endpoints supportent les requêtes avec `Content-Type: application/json`  
✅ Les dates sont au format `DD/MM/YYYY`  
✅ Les heures sont au format `HH:MM` (24h)  
✅ Les tags assets doivent être uniques  
✅ Les ID sont des entiers positifs  
✅ Les réponses Snipe-IT peuvent avoir une structure `{"data": [...]}` ou directe selon l'endpoint

---

**Dernière mise à jour:** 12 Juin 2026
