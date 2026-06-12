# Interface Frontend - NewApp

Cette application web monopage (SPA) construite avec **React**, **Vite** et du **CSS pur (Vanilla CSS)** fournit l'interface utilisateur pour la gestion des incidents.

---

## 📂 Architecture des Dossiers

* **`src/api/client.js`** : Instance Axios configurée pour dialoguer avec l'API backend locale.
* **`src/context/AuthContext.jsx`** : Fournit le statut d'authentification pour accéder aux fonctionnalités d'administration à l'aide d'un code PIN sécurisé stocké dans la session.
* **`src/services/`** :
  - `ticketService.js` : Logique d'interaction avec les API CRUD des tickets.
  - `elementService.js` : Chargement et filtrage des éléments Snipe-IT.
  - `importService.js` : Logique d'importation CSV.
  - `kanbanService.js` : Appels API pour configurer le Kanban, les couleurs, langues et traductions.
* **`src/utils/`** :
  - `csvParser.js` : Parseur de fichiers CSV basé sur **Papa Parse**. Il effectue une détection intelligente des délimiteurs et nettoie les données à la volée.
  - `csvHelper.js` : Fonctions utilitaires de normalisation des dates, nombres, champs vides et extraction des tableaux d'équipements.
* **`src/pages/`** :
  - **Frontoffice** :
    - `SearchTicket.jsx` : Outil de recherche multi-critères (numéro de ticket, titre, priorité, statut, équipement lié) avec affichage clair.
    - `CreateTicket.jsx` : Formulaire de création de ticket d'incident avec sélection obligatoire d'au moins un équipement de Snipe-IT (contenant des cases à cocher personnalisées animées en SVG).
    - `KanbanBoard.jsx` : Tableau Kanban interactif avec drag & drop natif, modale de transition avec historique de commentaires commentés, affichage détaillé d'un ticket avec sa timeline historique, et sélecteur de langue active pour les noms de colonne.
  - **Backoffice** :
    - `Login.jsx` : Écran de connexion par code PIN (champ prérempli avec la valeur par défaut).
    - `Dashboard.jsx` : Graphiques statistiques des incidents par statut et priorité.
    - `TicketList.jsx` : Vue en liste tabulaire de tous les incidents avec accès aux fiches détaillées.
    - `Import.jsx` : Interface premium d'importation de fichiers CSV (séparation nette entre Éléments Snipe-IT et Tickets SQLite, avec annulation de fichier et compte rendu détaillé d'import).
    - `KanbanSettings.jsx` : Configuration d'affichage des couleurs de colonnes du Kanban par statut, d'enregistrement de nouvelles langues dans le système, et d'administration des traductions de statuts via une grille complète de suppression/mise à jour.
    - `Reset.jsx` : Outil de nettoyage global des bases de données locales SQLite et de l'instance distante Snipe-IT.

---

## 🛠️ Démarrage individuel

Si vous préférez lancer le frontend de manière isolée :

1. Ouvrez un terminal dans le répertoire `./NewApp`.
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Démarrez le serveur de développement :
   ```bash
   npm run dev
   ```
*L'application sera accessible par défaut sur http://localhost:5173.*
