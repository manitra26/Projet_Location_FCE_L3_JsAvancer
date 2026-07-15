/**
 * Fichier de Documentation des API Routes
 * Gestion Location FCE - Backend API
 * 
 * Version: 1.0.0
 * Date: 2026-07-15
 */

// ============================================
// BAILLEURS API
// ============================================

/**
 * GET /api/bailleurs
 * Récupère tous les bailleurs avec recherche optionnelle
 * 
 * Paramètres de requête:
 * - search (string): Texte à chercher dans Nom_struct ou Representant
 * 
 * Réponse:
 * [
 *   {
 *     Id_bail: "BAIL_68930",
 *     Nom_struct: "Fianarantsoa Côte Est (FCE)",
 *     Representant: "RAJAOBELISON Rova"
 *   }
 * ]
 */

/**
 * POST /api/bailleurs
 * Crée un nouveau bailleur
 * 
 * Corps de la requête:
 * {
 *   nom_struct: "string",
 *   representant: "string"
 * }
 * 
 * Réponse:
 * {
 *   message: "Bailleur créé avec succès",
 *   id: "BAIL_1234567890"
 * }
 */

/**
 * PUT /api/bailleurs
 * Met à jour un bailleur existant
 * 
 * Corps de la requête:
 * {
 *   id: "BAIL_68930",
 *   nom_struct: "Nouveau nom",
 *   representant: "Nouveau représentant"
 * }
 * 
 * Réponse:
 * {
 *   message: "Bailleur mis à jour avec succès"
 * }
 */

/**
 * DELETE /api/bailleurs
 * Supprime un bailleur
 * 
 * Corps de la requête:
 * {
 *   id: "BAIL_68930"
 * }
 * 
 * Réponse:
 * {
 *   message: "Bailleur supprimé avec succès"
 * }
 */

// ============================================
// PRENEURS API
// ============================================

/**
 * GET /api/preneurs
 * Récupère tous les preneurs avec recherche optionnelle
 * 
 * Paramètres de requête:
 * - search (string): Texte à chercher dans Nom_preneur, Email, Tel ou Adresse
 * 
 * Réponse:
 * [
 *   {
 *     Id_pren: "PREN_123456",
 *     Nom_preneur: "Jean Dupont",
 *     Email: "jean@example.com",
 *     Tel: "0601020304",
 *     Adresse: "123 Rue de la Paix"
 *   }
 * ]
 */

/**
 * POST /api/preneurs
 * Crée un nouveau preneur
 * 
 * Corps de la requête:
 * {
 *   nom_preneur: "string",
 *   email: "string",
 *   tel: "string",
 *   adresse: "string"
 * }
 */

/**
 * PUT /api/preneurs
 * Met à jour un preneur existant
 * 
 * Corps de la requête:
 * {
 *   id: "PREN_123456",
 *   nom_preneur: "string",
 *   email: "string",
 *   tel: "string",
 *   adresse: "string"
 * }
 */

/**
 * DELETE /api/preneurs
 * Supprime un preneur
 * 
 * Corps de la requête:
 * {
 *   id: "PREN_123456"
 * }
 */

// ============================================
// LOCATIONS API
// ============================================

/**
 * GET /api/locations
 * Récupère toutes les locations avec recherche optionnelle
 * 
 * Paramètres de requête:
 * - search (string): Texte à chercher dans Adresse, Nom_struct ou Nom_preneur
 * - bailleur_id (string): Filtrer par ID du bailleur
 * 
 * Réponse:
 * [
 *   {
 *     Id_loc: "LOC_123456",
 *     Id_bail: "BAIL_68930",
 *     Id_pren: "PREN_123456",
 *     Adresse: "123 Rue de la Paix",
 *     Loyer_mensuel: 500000,
 *     Date_debut: "2026-01-01",
 *     Date_fin: "2026-12-31",
 *     Nom_struct: "Fianarantsoa Côte Est (FCE)",
 *     Nom_preneur: "Jean Dupont"
 *   }
 * ]
 */

/**
 * POST /api/locations
 * Crée une nouvelle location
 * 
 * Corps de la requête:
 * {
 *   id_bail: "BAIL_68930",
 *   id_pren: "PREN_123456",
 *   adresse: "string",
 *   loyer_mensuel: number,
 *   date_debut: "YYYY-MM-DD",
 *   date_fin: "YYYY-MM-DD" (optionnel)
 * }
 */

/**
 * PUT /api/locations
 * Met à jour une location existante
 * 
 * Corps de la requête:
 * {
 *   id: "LOC_123456",
 *   id_bail: "BAIL_68930",
 *   id_pren: "PREN_123456",
 *   adresse: "string",
 *   loyer_mensuel: number,
 *   date_debut: "YYYY-MM-DD",
 *   date_fin: "YYYY-MM-DD"
 * }
 */

/**
 * DELETE /api/locations
 * Supprime une location
 * 
 * Corps de la requête:
 * {
 *   id: "LOC_123456"
 * }
 */

// ============================================
// FACTURES API
// ============================================

/**
 * GET /api/factures
 * Récupère toutes les factures avec filtres optionnels
 * 
 * Paramètres de requête:
 * - search (string): Texte à chercher dans Num_facture, Nom_preneur ou Adresse
 * - location_id (string): Filtrer par ID de location
 * - status (string): Filtrer par statut (Payée, En attente, En cours, Retard)
 * 
 * Réponse:
 * [
 *   {
 *     Id_fact: "FACT_123456",
 *     Id_loc: "LOC_123456",
 *     Num_facture: "FAC-001",
 *     Date_facture: "2026-07-15",
 *     Montant: 500000,
 *     Statut: "Payée",
 *     Adresse: "123 Rue de la Paix",
 *     Nom_preneur: "Jean Dupont",
 *     Nom_struct: "Fianarantsoa Côte Est (FCE)"
 *   }
 * ]
 */

/**
 * POST /api/factures
 * Crée une nouvelle facture
 * 
 * Corps de la requête:
 * {
 *   id_loc: "LOC_123456",
 *   num_facture: "FAC-001",
 *   date_facture: "YYYY-MM-DD",
 *   montant: number,
 *   statut: "string" (optionnel, défaut: "En attente")
 * }
 */

/**
 * PUT /api/factures
 * Met à jour une facture existante
 * 
 * Corps de la requête:
 * {
 *   id: "FACT_123456",
 *   id_loc: "LOC_123456",
 *   num_facture: "FAC-001",
 *   date_facture: "YYYY-MM-DD",
 *   montant: number,
 *   statut: "string"
 * }
 */

/**
 * DELETE /api/factures
 * Supprime une facture
 * 
 * Corps de la requête:
 * {
 *   id: "FACT_123456"
 * }
 */

// ============================================
// DASHBOARD API
// ============================================

/**
 * GET /api/dashboard/stats
 * Récupère les statistiques du dashboard
 * 
 * Réponse:
 * {
 *   locations: 4,
 *   preneurs: 4,
 *   bailleurs: 1,
 *   factures: {
 *     total: 2,
 *     totalAmount: 1000000,
 *     paid: 1,
 *     paidAmount: 500000,
 *     pending: 1,
 *     pendingAmount: 500000
 *   },
 *   recentLocations: [...]
 * }
 */

// ============================================
// RAPPORTS API
// ============================================

/**
 * GET /api/rapports
 * Récupère les rapports et analyses
 * 
 * Paramètres de requête:
 * - type (string): all, revenue, locations_bailleur, factures_stats, payment_status
 * - start_date (string): Date de début (optionnel) YYYY-MM-DD
 * - end_date (string): Date de fin (optionnel) YYYY-MM-DD
 * 
 * Réponse:
 * {
 *   revenue: [...],
 *   locationsByBailleur: [...],
 *   facturesStatistics: [...],
 *   paymentStatus: [...]
 * }
 */

// ============================================
// EXPORT API
// ============================================

/**
 * GET /api/export
 * Exporte les données en JSON ou CSV
 * 
 * Paramètres de requête:
 * - format (string): json ou csv (défaut: json)
 * - table (string): all, bailleurs, preneurs, locations, factures (défaut: all)
 * 
 * Réponse (JSON):
 * {
 *   bailleurs: [...],
 *   preneurs: [...],
 *   locations: [...],
 *   factures: [...]
 * }
 * 
 * Réponse (CSV):
 * Fichier CSV téléchargeable
 */

// ============================================
// HEALTH CHECK API
// ============================================

/**
 * GET /api/health
 * Vérifie que l'API est en ligne
 * 
 * Réponse:
 * {
 *   status: "ok",
 *   message: "API is running",
 *   timestamp: "2026-07-15T10:00:00.000Z",
 *   version: "1.0.0"
 * }
 */

/**
 * GET /api/health/db
 * Vérifie la connexion à la base de données
 * 
 * Réponse:
 * {
 *   status: "connected" | "error",
 *   message: "string",
 *   timestamp: "2026-07-15T10:00:00.000Z"
 * }
 */

// ============================================
// CODES D'ERREUR COMMUNS
// ============================================

/**
 * 400: Bad Request - Paramètres manquants ou invalides
 * 404: Not Found - Ressource non trouvée
 * 500: Internal Server Error - Erreur serveur
 * 
 * Format d'erreur:
 * {
 *   error: "Description de l'erreur"
 * }
 */
