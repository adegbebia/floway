# SMART PÉAGE - Frontend Web

Plateforme web de gestion des péages avec React 18+, Material UI, Redux Toolkit et TypeScript.

## Fonctionnalités

### Rôles utilisateurs
- **Usager (Particulier/Entreprise)**: Dashboard, véhicules, portefeuille, historique, notifications
- **Gestionnaire de péage**: Supervision temps réel, validation manuelle LPR, gestion des litiges
- **Administrateur**: Configuration tarifs, sites, utilisateurs, exports, logs, dashboard global

### Gestion des statuts métier
- Vert: Passage réussi / Autorisé / OK
- Jaune: Solde faible / Crédit de confiance utilisé / Action requise
- Rouge: Blocage / Solde négatif / Échec / Validation manuelle

## Installation

```bash
npm install
```

## Configuration

Créer un fichier `.env` à la racine du projet:

```env
VITE_API_URL=http://localhost:8000
VITE_ACCESS_TOKEN_EXPIRY=15
VITE_REFRESH_TOKEN_EXPIRY=10080
```

## Commandes

```bash
# Développement
npm run dev

# Build production
npm run build

# Linting
npm run lint

# Prévisualisation build
npm run preview
```

## Architecture

```
src/
├── components/       # Composants réutilisables
│   ├── common/       # Loading, EmptyState, Snackbar
│   ├── layout/       # MainLayout, ProtectedRoute
│   └── ui/           # StatusBadge, StatCard, StatusAlert
├── config/           # Configuration (theme, routes, constants)
├── hooks/            # Hooks personnalisés
├── pages/            # Pages par rôle
│   ├── auth/         # Login, Register
│   ├── user/         # Dashboard, Vehicles, Wallet, Passages, Notifications, Profile
│   ├── manager/      # ManagerDashboard, Validations
│   └── admin/        # AdminDashboard, Tariffs, Sites, Users
├── services/         # Services API par domaine
├── store/            # Redux store et slices
│   └── slices/       # auth, account, vehicles, passages, notifications, admin
├── types/            # Types TypeScript
└── utils/            # Utilitaires
```

## API Endpoints

### Auth
- POST `/api/v1/auth/login`
- POST `/api/v1/auth/register`
- POST `/api/v1/auth/refresh`
- POST `/api/v1/auth/logout`
- GET `/api/v1/auth/profile`

### Véhicules
- GET `/api/v1/vehicles`
- POST `/api/v1/vehicles`
- PUT `/api/v1/vehicles/{id}`
- DELETE `/api/v1/vehicles/{id}`

### Compte
- GET `/api/v1/account/balance`
- POST `/api/v1/account/recharge`
- GET `/api/v1/account/transactions`

### Passages
- GET `/api/v1/passages`
- GET `/api/v1/passages/{id}`

### Notifications
- GET `/api/v1/notifications`
- PUT `/api/v1/notifications/{id}/read`

### Admin
- GET `/api/v1/admin/statistics`
- PUT `/api/v1/admin/tariffs`
- GET `/api/v1/admin/sites`
- GET `/api/v1/admin/users`
- GET `/api/v1/admin/logs`
- GET `/api/v1/admin/exports/{type}`

### Manager
- GET `/api/v1/manager/validations`
- POST `/api/v1/manager/validations/{id}`
- GET `/api/v1/manager/realtime`

## Sécurité

- Authentification JWT avec access token (15min) et refresh token (7 jours)
- Protection des routes par rôle (RBAC)
- Intercepteurs axios pour gestion automatique des tokens
- Validation côté frontend des formulaires

## Design System

### Palette de couleurs
- **Succès**: `#2E7D32` (Vert)
- **Warning**: `#F9A825` (Jaune)
- **Erreur**: `#C62828` (Rouge)
- **Info**: `#1565C0` (Bleu)

### Typographie
- Police: Inter
- Hiérarchie: H1-H6, Body1-2, Caption

## Scénarios métier gérés

1. **Solde négatif avec crédit de confiance**: Bandeau jaune + notification
2. **Blocage après crédits épuisés**: Bandeau rouge
3. **Échec LPR**: Statut "Validation manuelle" + interface dédiée
4. **Validation manuelle**: Interface avec image de preuve + justification obligatoire
