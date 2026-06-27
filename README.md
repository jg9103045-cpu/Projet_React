# MediFlow — Application de Gestion de Clinique

Application web développée en **React.js** (Vite) permettant au personnel
administratif d'une clinique de gérer les patients, les médecins, les
rendez-vous, avec un tableau de bord statistique.

## Fonctionnalités

### Obligatoires
- **Patients** : ajout, affichage, modification, suppression.
- **Médecins** : ajout, affichage, modification, suppression.
- **Rendez-vous** : planification, affichage, modification, annulation, suppression.
- **Tableau de bord** : nombre total de patients, médecins, rendez-vous et
  rendez-vous du jour, avec aperçu des rendez-vous du jour.

### Bonus implémentés
- 🔍 **Recherche** en temps réel sur chaque liste (patients, médecins, rendez-vous).
- 🧰 **Filtres** : par sexe (patients), par spécialité (médecins), par statut
  et par date (rendez-vous).
- 🔐 **Authentification** : page de connexion, session persistée.
- 👥 **Rôles** : `admin` (accès complet, y compris suppression) et
  `secrétariat` (sans suppression).
- 📄 **Export PDF** de la liste des rendez-vous (jsPDF).
- 🔔 **Notifications** (toasts) après chaque action (ajout, modification, suppression, annulation).
- 🌙 **Mode sombre** persistant, activable depuis la barre supérieure.

## Comptes de démonstration

| Identifiant   | Mot de passe | Rôle         |
|---------------|--------------|--------------|
| `admin`       | `admin123`   | Administrateur (accès complet) |
| `secretaire`  | `secret123`  | Secrétariat (lecture/écriture, sans suppression) |

## Stack technique

- **React 18** + **React Router 6** (navigation par routes protégées)
- **Vite** (bundler / serveur de développement)
- **jsPDF** + **jspdf-autotable** (export PDF)
- **Context API** (`AuthContext`, `DataContext`, `ThemeContext`, `ToastContext`)
  — pas de Redux, l'état global reste simple et lisible.
- **localStorage** comme persistance des données (pas de backend requis pour
  ce projet académique ; les données survivent au rafraîchissement de la page).
- CSS natif avec variables CSS pour le thème clair/sombre (pas de framework CSS).

## Structure du projet

```
clinic-app/
├── src/
│   ├── components/      # Layout, Modal, ConfirmDialog, ProtectedRoute
│   ├── context/          # AuthContext, DataContext, ThemeContext, ToastContext
│   ├── hooks/             # useLocalStorage
│   ├── pages/             # Login, Dashboard, Patients, Doctors, Appointments
│   ├── utils/             # exportPdf.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

## Installation et lancement

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev
# → ouvre http://localhost:5173

# 3. (optionnel) Build de production
npm run build
npm run preview
```

## Modèle de données

**Patient** : `id, nom, prenom, sexe, dateNaissance, telephone, email, adresse`

**Médecin** : `id, nom, prenom, specialite, telephone, email`

**Rendez-vous** : `id, patientId, doctorId, date, heure, motif, statut`
(`statut` ∈ `planifié | terminé | annulé`)

La suppression d'un patient ou d'un médecin supprime automatiquement ses
rendez-vous associés (intégrité référentielle gérée côté client).

## Captures d'écran

Voir le dossier `screenshots/` : page de connexion, tableau de bord, gestion
des patients (liste + formulaire), gestion des médecins, gestion des
rendez-vous, et mode sombre.

## Pistes d'amélioration

- Brancher un vrai backend (API REST + base de données) à la place de
  `localStorage`.
- Gestion fine des créneaux (éviter les doubles réservations d'un médecin).
- Notifications par email/SMS avant un rendez-vous.
