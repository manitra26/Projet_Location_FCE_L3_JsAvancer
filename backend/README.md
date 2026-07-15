# Backend - Gestion Location FCE

## 🎯 Vue d'ensemble

Ce backend implémente une API RESTful complète pour la gestion des locations, bailleurs, preneurs et factures de la Fianarantsoa Côte-Est (FCE).

## 📁 Structure des Dossiers

```
backend/
├── types/                    # Définitions TypeScript
│   └── index.ts             # Interfaces pour tous les types
│
├── routes/                   # Logique métier (CRUD)
│   ├── bailleurs.ts         # Gestion des propriétaires/structures
│   ├── preneurs.ts          # Gestion des locataires/organisations
│   ├── locations.ts         # Gestion des contrats de location
│   └── factures.ts          # Gestion des factures/invoices
│
└── utils/                    # Utilitaires partagés
    ├── database.ts          # Connexion MySQL et requêtes
    └── helpers.ts           # Validation, formatage, etc.
```

## 🔌 API Endpoints

### Bailleurs (Propriétaires/Structures)
```
GET    /api/bailleurs                    # Récupère tous les bailleurs
GET    /api/bailleurs?search=...         # Recherche par nom
GET    /api/bailleurs?id=BAIL_...        # Récupère un bailleur spécifique
POST   /api/bailleurs                    # Crée un nouveau bailleur
PUT    /api/bailleurs                    # Met à jour un bailleur
DELETE /api/bailleurs                    # Supprime un bailleur
```

**Corps POST/PUT:**
```json
{
  "nom_struct": "Nom de la structure",
  "representant": "Nom du représentant"
}
```

### Preneurs (Locataires/Organisations)
```
GET    /api/preneurs                     # Récupère tous les preneurs
GET    /api/preneurs?search=...          # Recherche par nom/email/adresse
GET    /api/preneurs?id=PRE_...          # Récupère un preneur spécifique
POST   /api/preneurs                     # Crée un nouveau preneur
PUT    /api/preneurs                     # Met à jour un preneur
DELETE /api/preneurs                     # Supprime un preneur
```

**Corps POST/PUT:**
```json
{
  "nom_org": "Nom de l'organisation",
  "representant": "Nom du représentant",
  "adresse": "Adresse complète"
}
```

### Locations (Contrats de Location)
```
GET    /api/locations                    # Récupère toutes les locations
GET    /api/locations?search=...         # Recherche par objet/lieu/preneur
GET    /api/locations?bailleur_id=...    # Filtre par bailleur
GET    /api/locations?id=LOC_...         # Récupère une location spécifique
POST   /api/locations                    # Crée une nouvelle location
PUT    /api/locations                    # Met à jour une location
DELETE /api/locations                    # Supprime une location
```

**Corps POST/PUT:**
```json
{
  "type": "Type de location (ex: Parking)",
  "objet": "Objet loué",
  "place": "Lieu",
  "date_deb": "2026-01-01",
  "date_fin": "2026-12-31",
  "montant": 50000,
  "statut": "Actif",
  "id_bail": "BAIL_68930",
  "id_pre": "PRE_688a24"
}
```

### Factures (Invoices)
```
GET    /api/factures                     # Récupère toutes les factures
GET    /api/factures?search=...          # Recherche
GET    /api/factures?location_id=...     # Filtre par location
GET    /api/factures?status=...          # Filtre par statut
GET    /api/factures?id=FACT_...         # Récupère une facture spécifique
POST   /api/factures                     # Crée une nouvelle facture
PUT    /api/factures                     # Met à jour une facture
DELETE /api/factures                     # Supprime une facture
```

**Corps POST/PUT:**
```json
{
  "id_loc": "100-015/PARK/2025",
  "montant_avance": 5000,
  "montant_reste": 45000,
  "date_emission": "2026-01-15",
  "date_echeance": "2026-02-15",
  "statut_paiement": "En attente"
}
```

## 🛡️ Validation et Sécurité

### Validations Automatiques
- ✅ Chaînes de caractères: longueur min/max
- ✅ Dates: format YYYY-MM-DD
- ✅ Nombres: positifs ou zéro
- ✅ IDs: vérification d'existence

### Protection
- ✅ Prepared statements (prévention SQL injection)
- ✅ Check dépendances avant suppression
- ✅ Gestion d'erreurs appropriée

## 💾 Types TypeScript

### Bailleur
```typescript
interface Bailleur {
  Id_bail: string;
  Nom_struct: string;
  Representant?: string;
}
```

### Preneur
```typescript
interface Preneur {
  Id_pre: string;
  Nom_org: string;
  Representant?: string;
  Adresse?: string;
}
```

### Location
```typescript
interface Location {
  Id_loc: string;
  Type?: string;
  Objet?: string;
  Place?: string;
  Date_deb?: Date;
  Date_fin?: Date;
  Montant?: number;
  Statut?: string;
  Id_pre: string;
  Id_bail: string;
  Nom_org?: string;        // JOIN data
  Nom_struct?: string;     // JOIN data
}
```

### Facture
```typescript
interface Facture {
  Id_fact: string;
  Id_loc: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Date_emission?: Date;
  Date_echeance?: Date;
  Statut_paiement?: string;
  [key: string]: any;      // Autres colonnes dynamiques
}
```

## 🧪 Exemples d'Utilisation

### Créer un bailleur
```bash
curl -X POST http://localhost:3000/api/bailleurs \
  -H "Content-Type: application/json" \
  -d '{
    "nom_struct": "Nouvelle Structure",
    "representant": "Jean Dupont"
  }'
```

### Chercher les bailleurs
```bash
curl "http://localhost:3000/api/bailleurs?search=FCE"
```

### Mettre à jour un bailleur
```bash
curl -X PUT http://localhost:3000/api/bailleurs \
  -H "Content-Type: application/json" \
  -d '{
    "id": "BAIL_68930",
    "nom_struct": "FCE Modifié",
    "representant": "Nouveau Représentant"
  }'
```

### Supprimer un bailleur
```bash
curl -X DELETE http://localhost:3000/api/bailleurs \
  -H "Content-Type: application/json" \
  -d '{"id": "BAIL_68930"}'
```

## 📊 Réponses JSON

### Succès (200/201)
```json
{
  "success": true,
  "data": { /* objet créé/modifié */ },
  "message": "Bailleur créé avec succès"
}
```

### Erreur (400/404/500)
```json
{
  "success": false,
  "error": "Message d'erreur descriptif"
}
```

### Recherche (GET liste)
```json
[
  { /* bailleur 1 */ },
  { /* bailleur 2 */ }
]
```

## 🔧 Configuration

### Variables d'Environnement (`.env.local`)
```
DB_HOST=127.0.0.1
DB_USER=Manuel
DB_PASSWORD=votre_mot_de_passe
DB_NAME=location_fce
DB_PORT=3306
```

## 📈 Statistiques Actuelles

- **Bailleurs**: 2 (FCE + Maison Moderne)
- **Preneurs**: 4 organisations
- **Locations**: 4 contrats
- **Factures**: 2 factures
- **Conditions**: Termes généraux des locations
- **Corbeille**: Enregistrements supprimés

## 🚀 Démarrage

```bash
# Démarrer le serveur dev
npm run dev

# Le serveur démarre sur http://localhost:3000
# Les APIs sont accessibles via http://localhost:3000/api/*
```

## 📚 Fichiers Importants

| Fichier | Rôle |
|---------|------|
| `backend/types/index.ts` | Toutes les interfaces TypeScript |
| `backend/utils/database.ts` | Gestion de la BD |
| `backend/utils/helpers.ts` | Validation et formatage |
| `backend/routes/bailleurs.ts` | Logique Bailleurs |
| `backend/routes/preneurs.ts` | Logique Preneurs |
| `backend/routes/locations.ts` | Logique Locations |
| `backend/routes/factures.ts` | Logique Factures |

## 🎓 Architecture

```
Frontend (React)
    ↓
Next.js API Route (/api/{entity}/route.ts)
    ↓
Backend Route (/backend/routes/{entity}.ts)
    ↓
Utilities (/backend/utils/database.ts)
    ↓
MySQL Database
    ↓
JSON Response ← Validation & Error Handling
```

## ⚡ Optimisations

- ✅ Connection pooling pour MySQL
- ✅ Prepared statements (performance + sécurité)
- ✅ Fonctions réutilisables
- ✅ Centralisation de la logique

## 📞 Support

Pour les questions sur l'implémentation:
1. Consulter les commentaires dans le code
2. Vérifier les types dans `backend/types/index.ts`
3. Voir les exemples dans les routes

## ✨ Status

**PRODUCTION READY** ✅

Toutes les APIs sont testées et fonctionnelles!
