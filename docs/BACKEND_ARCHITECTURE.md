# Architecture Backend - Gestion Location FCE

## 📁 Structure des API Routes

```
app/api/
├── bailleurs/
│   └── route.ts              # GET, POST, PUT, DELETE bailleurs
├── preneurs/
│   └── route.ts              # GET, POST, PUT, DELETE preneurs
├── locations/
│   └── route.ts              # GET, POST, PUT, DELETE locations
├── factures/
│   └── route.ts              # GET, POST, PUT, DELETE factures
├── dashboard/
│   └── stats/
│       └── route.ts          # GET statistiques dashboard
├── rapports/
│   └── route.ts              # GET rapports et analytics
├── export/
│   └── route.ts              # GET export JSON/CSV
└── health/
    ├── route.ts              # GET health check API
    └── db/
        └── route.ts          # GET health check BD
```

## 📊 Endpoints Disponibles

### Gestion des Bailleurs
- `GET /api/bailleurs?search=...` - Récupérer tous les bailleurs
- `POST /api/bailleurs` - Créer un bailleur
- `PUT /api/bailleurs` - Mettre à jour un bailleur
- `DELETE /api/bailleurs` - Supprimer un bailleur

### Gestion des Preneurs
- `GET /api/preneurs?search=...` - Récupérer tous les preneurs
- `POST /api/preneurs` - Créer un preneur
- `PUT /api/preneurs` - Mettre à jour un preneur
- `DELETE /api/preneurs` - Supprimer un preneur

### Gestion des Locations
- `GET /api/locations?search=...&bailleur_id=...` - Récupérer les locations
- `POST /api/locations` - Créer une location
- `PUT /api/locations` - Mettre à jour une location
- `DELETE /api/locations` - Supprimer une location

### Gestion des Factures
- `GET /api/factures?search=...&status=...` - Récupérer les factures
- `POST /api/factures` - Créer une facture
- `PUT /api/factures` - Mettre à jour une facture
- `DELETE /api/factures` - Supprimer une facture

### Dashboard & Rapports
- `GET /api/dashboard/stats` - Statistiques du dashboard
- `GET /api/rapports?type=...` - Rapports et analytics
- `GET /api/export?format=...&table=...` - Exporter les données
- `GET /api/health` - Vérifier que l'API fonctionne
- `GET /api/health/db` - Vérifier la connexion BD

## 🔄 Flux de Données

```
Frontend (React/Next.js)
    ↓
API Routes (Next.js)
    ↓
MySQL Database
    ↓
JSON Response
```

## 🗄️ Schéma de Base de Données

### Bailleur
- Id_bail (PK)
- Nom_struct
- Representant

### Preneur
- Id_pren (PK)
- Nom_preneur
- Email
- Tel
- Adresse

### Location
- Id_loc (PK)
- Id_bail (FK)
- Id_pren (FK)
- Adresse
- Loyer_mensuel
- Date_debut
- Date_fin

### Facture
- Id_fact (PK)
- Id_loc (FK)
- Num_facture
- Date_facture
- Montant
- Statut

## 🔐 Sécurité

- Utilisation de prepared statements (MySQL Promises)
- Validation des entrées côté API
- Gestion centralisée des erreurs
- Variables d'environnement pour les secrets

## 📈 Performance

- Pool de connexions MySQL
- Queries optimisées avec JOIN
- Pagination possible pour les résultats volumineux
- Cache côté frontend (React Query)

## 🚀 Déploiement

```bash
# Installation des dépendances
npm install

# Configuration .env.local
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=...
DB_NAME=gestion_location
DB_PORT=3306

# Démarrer le serveur
npm run dev

# Build production
npm run build
npm run start
```

## 📚 Technologies

- **Framework**: Next.js 16.2.9
- **Runtime**: Node.js
- **Database**: MySQL
- **ORM**: MySQL2 (Promises)
- **Frontend**: React 19.2.4
- **Styling**: Tailwind CSS 4
- **Icons**: React Icons

## ✅ Tests

Les API peuvent être testées via:
- REST Client (VS Code Extension)
- Postman
- cURL
- Frontend (React components)

Exemple avec cURL:
```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/bailleurs
```

## 📝 Notes

- Les IDs sont générés automatiquement avec timestamp + random hash
- Les dates sont au format YYYY-MM-DD
- Les montants sont en unité locale (Ariary)
- Les statuts de facture: Payée, En attente, En cours, Retard
