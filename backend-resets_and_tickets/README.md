# Service API Backend - backend-resets_and_tickets

Ce service fournit l'API REST HTTP pour la gestion des tickets et des paramètres Kanban en s'appuyant sur SQLite. Il valide également les informations d'équipements en communiquant avec Snipe-IT.

---

## 📂 Organisation du Code (Architecture MVC & DAO)

* **`src/config/db.js`** :
  - Connexion asynchrone à SQLite (`async/await`).
  - Détection automatique et exécution de scripts de migration en cas de schéma obsolète (comme les anciennes tables `status_name` ou les colonnes obsolètes dans `kanban_settings`).
  - Initialisation de la connexion avec MySQL pour Snipe-IT.
* **`src/config/snipeClient.js`** : Service d'interrogation de l'API REST de Snipe-IT. Contient la fonction `findAssetByTag` pour valider l'existence des équipements.
* **`src/dao/ticketDao.js`** : Objet d'accès aux données (DAO) isolant les requêtes SQLite :
  - Lecture des tickets avec agrégation des historiques de statuts et de priorités (`MAX(id)`).
  - Insertion de nouveaux tickets et historisation.
  - Résolution dynamique de statut via `resolveStatusId` (recherche insensible à la casse dans la table de statuts et dans le dictionnaire des traductions localisées).
  - Gestion des langues, paramètres de couleurs et traductions.
* **`src/controllers/`** :
  - `ticketController.js` : Implémente la validation des champs obligatoires (Titre, Description, Statut, Priorité), la validation d'existence des équipements sur Snipe-IT et les traitements d'importation.
  - `resetController.js` : Coordonne la purge complète des données locales et distantes.
* **`src/routes/api.js`** : Enregistrement de tous les points d'accès HTTP de l'API.

---

## 📡 Liste des Points d'Accès de l'API (Endpoints)

### Tickets
* `GET /api/tickets` : Récupère tous les tickets (avec statut et priorité résolus à leur dernière valeur historique).
* `GET /api/tickets/:id` : Récupère un ticket par ID ou numéro de ticket (inclut son historique complet de changement de statuts).
* `POST /api/tickets` : Crée un nouveau ticket (champs titre, description, statut, priorité requis ; valide les équipements sur Snipe-IT).
* `POST /api/tickets/bulk` : Importation CSV en masse (vérifie et ignore les lignes incomplètes ou associées à des équipements inconnus).
* `PUT /api/tickets/:id/status` : Modifie le statut d'un ticket avec un commentaire explicatif historisé.

### Kanban & Paramètres
* `GET /api/kanban/settings` : Récupère les configurations du Kanban (statuts, couleurs, noms traduits et codes langues).
* `PUT /api/kanban/settings` : Enregistre uniquement les couleurs associées à chaque colonne de statut.
* `GET /api/kanban/statuses` : Liste des statuts de base.
* `GET /api/kanban/languages` : Liste de toutes les langues enregistrées.
* `POST /api/kanban/languages` : Enregistre une nouvelle langue.
* `GET /api/kanban/status-names` : Liste de toutes les traductions de statuts.
* `PUT /api/kanban/status-names` : Ajoute ou met à jour une traduction localisée pour un statut.
* `DELETE /api/kanban/status-names/:id` : Supprime une traduction de statut.

### Système
* `POST /api/reset` : Purge les données locales SQLite et réinitialise Snipe-IT.

---

## 🛠️ Démarrage individuel

Si vous préférez lancer le backend de manière isolée :

1. Ouvrez un terminal dans le répertoire `./backend-resets_and_tickets`.
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Démarrez le serveur :
   ```bash
   npm start
   ```
*Le serveur démarrera par défaut sur http://localhost:5000.*
