# 🚀 Git & GitHub — Guide des commandes essentielles

Ce guide couvre toutes les étapes : initialiser un projet, l'envoyer sur GitHub, travailler sur une branche, faire un pull request, et nettoyer les branches.

---

## 📁 Étape 1 — Initialiser et envoyer le projet sur GitHub

> À faire **une seule fois** au début du projet.

```bash
# 1. Initialise Git dans le dossier du projet
git init

# 2. Ajoute tous les fichiers au suivi Git
git add .

# 3. Crée le premier commit
git commit -m "Initial commit"

# 4. Lie le dépôt local au dépôt GitHub (remplace l'URL par la tienne)
git remote add origin https://github.com/0RMC0/eval-projet-snipeIT

# 5. Envoie le projet sur GitHub et lie la branche locale à origin/main
git push -u origin main
```

> 💡 Le flag `-u` (upstream) fait en sorte que les prochains `git push` n'aient plus besoin de préciser `origin main`.

---

## 🌿 Étape 2 — Créer une nouvelle branche

> À faire à chaque fois que tu commences une nouvelle fonctionnalité ou un correctif.

```bash
# Crée la branche et se positionne dessus en une seule commande
git checkout -b alea
```

**Exemples de noms de branche :**
```
feature/ajout-login
fix/bug-affichage
hotfix/correction-api
```

---

## 💾 Étape 3 — Envoyer les modifications sur la branche

> À répéter autant de fois que nécessaire pendant le développement.

```bash
# 1. Vérifie l'état des fichiers modifiés
git status

# 2. Ajoute les fichiers modifiés (tous les fichiers)
git add .

# Ou ajoute un fichier spécifique
git add nom-du-fichier.ext

# 3. Crée un commit avec un message descriptif
git commit -m "feat: description de la modification"

# 4. Envoie la branche sur GitHub
git push origin nom-de-la-branche
```

> 💡 **Convention de messages de commit :**
> - `feat:` — nouvelle fonctionnalité
> - `fix:` — correction de bug
> - `docs:` — modification de documentation
> - `refactor:` — refactorisation du code

---

## 🔀 Étape 4 — Faire un Pull Request (sur GitHub)

> Une fois tes modifications poussées, ouvre une PR sur GitHub.

1. Va sur ton dépôt GitHub dans le navigateur
2. Clique sur **"Compare & pull request"** (apparaît automatiquement)
3. Remplis le **titre** et la **description** de ta PR
4. Clique sur **"Create pull request"**
5. Après validation/review, clique sur **"Merge pull request"**
6. Confirme avec **"Confirm merge"**

---

## 🗑️ Étape 5 — Supprimer la branche

> Après le merge, supprime la branche pour garder le dépôt propre.

```bash
# 1. Supprime la branche sur GitHub (distante)
git push origin --delete nom-de-la-branche

# 2. Reviens sur la branche principale
git checkout main

# 3. Récupère les dernières modifications (après le merge)
git pull origin main

# 4. Supprime la branche en local
git branch -d nom-de-la-branche
```

> ⚠️ Si la branche n'a **pas encore été mergée** et que tu veux quand même la supprimer, utilise `-D` (majuscule) :
> ```bash
> git branch -D nom-de-la-branche
> ```

---

## 🔄 Récapitulatif — Flux de travail complet

```
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/ton-user/ton-repo.git
git push -u origin main

git checkout -b nom-de-la-branche

# ... modifications ...

git add .
git commit -m "feat: description"
git push origin nom-de-la-branche

# → Pull Request sur GitHub → Merge

git push origin --delete nom-de-la-branche
git checkout main
git pull origin main
git branch -d nom-de-la-branche
```

---

## 🛠️ Commandes utiles en bonus

```bash
# Voir toutes les branches (locales et distantes)
git branch -a

# Voir l'historique des commits
git log --oneline

# Annuler les modifications non committées d'un fichier
git checkout -- nom-du-fichier.ext

# Voir la différence entre les fichiers modifiés
git diff
```
