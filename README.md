# Projet de Gestion des Incidents & Kanban (NewProject)

Ce projet est une solution complète de gestion de tickets d'incidents intégrant un tableau Kanban interactif et multilingue. Il est connecté à une base locale SQLite pour les tickets et à l'API de Snipe-IT pour la validation et l'association des équipements informatiques.

---

## 📂 Architecture Globale

Le projet se compose de deux répertoires principaux :
1. **`NewApp/`** : L'interface utilisateur cliente (Frontend) développée en React avec Vite.
2. **`backend-resets_and_tickets/`** : L'API de service (Backend) développée en Node.js/Express, connectée à SQLite et Snipe-IT.

```text
NewProject/
├── NewApp/                      # Interface Utilisateur React
│   ├── src/
│   │   ├── api/                 # Client Axios de base
│   │   ├── context/             # État d'authentification par code PIN
│   │   ├── services/            # Logique d'appel aux services API
│   │   ├── utils/               # Parseurs CSV, Helpers de normalisation
│   │   ├── components/          # Gardien de routes, Layouts, Modales
│   │   └── pages/               # Pages Frontoffice & Backoffice
│   └── package.json
│
├── backend-resets_and_tickets/  # API Backend Node.js
│   ├── src/
│   │   ├── config/              # db.js (SQLite), client Snipe-IT
│   │   ├── dao/                 # Requêtes SQL directes (ticketDao.js)
│   │   ├── controllers/         # Contrôleurs de route express
│   │   └── server.js            # Point d'entrée
│   └── package.json
│
└── package.json                 # Gestionnaire de démarrage concurrent
```

---

## 🚀 Démarrage Rapide

Vous pouvez démarrer l'ensemble de l'application (Frontend + Backend) avec **une seule commande** exécutée depuis la racine du projet `./NewProject` :

### Prérequis
Assurez-vous que le serveur MySQL/Snipe-IT tourne de son côté (port 3306 / port 80).

### Lancement
1. Ouvrez un terminal dans le dossier `NewProject`.
2. Lancez la commande suivante :
   ```bash
   npm run dev
   ```
*Cette commande utilise `concurrently` pour démarrer simultanément le serveur de développement React (Vite) sur http://localhost:5173 et le serveur Node.js sur http://localhost:5000.*

---

## 💾 Schéma de Base de Données (SQLite)

La base de données locale SQLite (`backend-resets_and_tickets/data/database.sqlite`) est configurée pour conserver l'historique complet des statuts et priorités et pour supporter un affichage multilingue dynamique :

* **`tickets`** : Stocke les informations de base des incidents (`id`, `num_ticket`, `date`, `time`, `title`, `description`).
* **`ticket_statuses`** : Table d'historique des statuts (`id`, `ticket_id`, `status_id`, `date`, `time`, `comment`).
* **`ticket_priorities`** : Table d'historique des priorités (`id`, `ticket_id`, `priority_id`, `date`, `time`).
* **`statuses`** & **`priorities`** : Tables de nomenclature (ex : *New, In Progress, Closed* / *Low, Medium, High*).
* **`ticket_assets`** : Relation pivot N-N entre les tickets et les étiquettes d'équipements (`ticket_id`, `asset_tag`).
* **`languages`** : Registre des langues supportées (`id`, `code`, `name`).
* **`kanban_settings`** : Configurations des couleurs des colonnes par statut (`status_id`, `color_hex`).
* **`kanban_status_name`** : Traductions localisées des noms de statuts par langue (`status_id`, `name`, `language_id`).

---

## 🔒 Règles de Validation & Sécurité

1. **Champs requis obligatoires** : Lors de la création unitaire ou de l'import CSV en masse, les champs `title`, `description`, `status` et `priority` sont obligatoires. Toute ligne incomplète est rejetée.
2. **Équipements requis** : Il est obligatoire d'associer au moins un équipement pour créer un ticket.
3. **Vérification Snipe-IT** : Le backend valide l'existence réelle de chaque `asset_tag` auprès de Snipe-IT avant de valider l'import ou la création du ticket.
4. **Verrouillage Admin** : La déconnexion est automatique dès que l'administrateur retourne sur le Frontoffice (nettoyage de session).
