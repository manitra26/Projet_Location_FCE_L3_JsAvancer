# Backend - Gestion Location FCE

## 📋 Structure Complète

Nous avons réorganisé le projet pour séparer le backend du frontend:

```
backend/
├── types/
│   └── index.ts              # Types et interfaces TypeScript
├── routes/
│   ├── bailleurs.ts          # Logique CRUD Bailleurs
│   ├── preneurs.ts           # Logique CRUD Preneurs
│   ├── locations.ts          # Logique CRUD Locations
│   └── factures.ts           # Logique CRUD Factures
└── utils/
    ├── database.ts           # Gestion BD centralisée
    └── helpers.ts            # Fonctions utilitaires

app/api/
├── bailleurs/route.ts        # API Endpoint Bailleurs
├── preneurs/route.ts         # API Endpoint Preneurs
├── locations/route.ts        # API Endpoint Locations
├── factures/route.ts         # API Endpoint Factures
└── ... (autres endpoints)
```

## ✅ API Routes Implémentées & Testées

### 1. **GET /api/bailleurs**
- ✅ Récupère tous les bailleurs
- ✅ Recherche par nom/représentant
- ✅ Résultat: 2 bailleurs trouvés

### 2. **GET /api/preneurs**
- ✅ Récupère tous les preneurs
- ✅ Recherche par nom/email/adresse
- ✅ Résultat: 4 preneurs trouvés

### 3. **GET /api/locations**
- ✅ Récupère toutes les locations
- ✅ JOIN avec bailleur et preneur
- ✅ Recherche et filtrage
- ✅ Résultat: 4 locations trouvées

### 4. **GET /api/factures**
- ✅ Récupère toutes les factures
- ✅ JOIN avec location, preneur, bailleur
- ✅ Filtrage par statut/location
- ✅ Résultat: 2 factures trouvées

## 🎯 Fonctionnalités du Backend

### Types (backend/types/index.ts)
- Interfaces TypeScript pour tous les entités
- Types API Response standardisés
- Validation de données

### Database (backend/utils/database.ts)
- Configuration centralisée MySQL
- Fonctions réutilisables: `executeSelect`, `executeInsert`, `executeUpdate`, `executeDelete`
- Génération d'ID unique avec `generateId()`
- Gestion des connexions

### Helpers (backend/utils/helpers.ts)
- Validation: `validateString()`, `validateDate()`, `validateNumber()`
- Sanitization: `sanitizeString()`
- Formatting: `formatDate()`
- Utilitaires de recherche

### Routes CRUD
Chaque module (bailleurs, preneurs, locations, factures) implémente:
- **GET** - Récupère liste complète + recherche
- **POST** - Crée nouvel enregistrement
- **PUT** - Met à jour enregistrement
- **DELETE** - Supprime enregistrement

Avec validation, gestion d'erreurs, et checks de dépendances

## 🗄️ Base de Données (Inchangée)

### Tables utilisées:
1. **bailleur** (Id_bail, Nom_struct, Representant)
2. **preneur** (Id_pre, Nom_org, Representant, Adresse)
3. **location** (Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail, Id_con)
4. **facture** (Id_fact, Id_loc, + 20 autres colonnes pour détails facture)
5. **conditions** (supports locations)
6. **corbeille** (trash/deleted records)

## 🔌 Pattern d'Appel API

```typescript
// Frontend -> API Route -> Backend Route -> Database

// Exemple:
GET /api/bailleurs?search=FCE
  ↓
app/api/bailleurs/route.ts (GET handler)
  ↓
backend/routes/bailleurs.ts (getBailleurs function)
  ↓
backend/utils/database.ts (executeSelect)
  ↓
MySQL Database
  ↓
Return JSON Response
```

## 🚀 Avantages de cette Architecture

1. **Séparation des responsabilités**: Backend logic séparé du Next.js API routes
2. **Réutilisabilité**: Fonctions backend peuvent être utilisées dans d'autres routes
3. **Testabilité**: Fonctions pures et faciles à tester
4. **Maintenabilité**: Code centralisé et structuré
5. **Scalabilité**: Facile d'ajouter de nouvelles entités
6. **Type Safety**: TypeScript pour toutes les données

## 📊 Données Actuelles en Base

- **Bailleurs**: 2 entités (FCE + Maison Moderne)
- **Preneurs**: 4 organisations
- **Locations**: 4 contrats actifs
- **Factures**: 2 factures (1 payée, 1 impayée)

## 🔐 Sécurité

✅ Prepared statements (prévention SQL injection)
✅ Validation d'entrées côté serveur
✅ Gestion d'erreurs appropriée
✅ Variables d'environnement pour secrets

## 📝 Prochaines Étapes

1. ✅ Backend API structuré et testéé
2. ⏳ Pages Frontend pour chaque module
3. ⏳ Dashboard avec statistiques réelles
4. ⏳ Système d'authentification
5. ⏳ Autorisation et rôles
6. ⏳ Rapports et exports

## 🛠️ Commandes Utiles

```bash
# Tester une API
curl http://localhost:3000/api/bailleurs

# Tester avec recherche
curl "http://localhost:3000/api/bailleurs?search=FCE"

# Créer un enregistrement
curl -X POST http://localhost:3000/api/bailleurs \
  -H "Content-Type: application/json" \
  -d '{"nom_struct":"Nouveau Bail","representant":"Nom Repr"}'
```

## ✨ Statut

**BACKEND ✅ TERMINÉ ET TESTÉ**

Tous les endpoints sont fonctionnels et prêts pour la consommation par le frontend!
