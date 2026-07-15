/**
 * Routes Locations (Contrats de location)
 * Gestion des locations
 */

import type { Location, CreateLocationRequest, UpdateLocationRequest, ApiResponse, ApiListResponse } from "../types";
import {
  executeSelect,
  executeInsert,
  executeUpdate,
  executeDelete,
  generateId,
} from "../utils/database";
import { validateString, validateId, validateDate, validateNumber } from "../utils/helpers";

/**
 * GET - Récupère toutes les locations avec recherche optionnelle
 */
export const getLocations = async (
  search?: string,
  bailleurId?: string
): Promise<ApiListResponse<Location>> => {
  try {
    let query = `
      SELECT l.*, 
             b.Nom_struct, 
             p.Nom_org, 
             p.Representant
      FROM location l
      LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
      LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
    `;
    const params: any[] = [];

    const conditions = [];

    if (search) {
      conditions.push("(l.Objet LIKE ? OR l.Place LIKE ? OR b.Nom_struct LIKE ? OR p.Nom_org LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (bailleurId) {
      conditions.push("l.Id_bail = ?");
      params.push(bailleurId);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY l.Date_deb DESC";

    const locations = await executeSelect(query, params);

    return {
      success: true,
      data: locations as Location[],
      total: locations.length,
    };
  } catch (error) {
    console.error("Error fetching locations:", error);
    return {
      success: false,
      data: [],
      error: "Erreur lors de la récupération des locations",
    };
  }
};

/**
 * GET - Récupère une location par ID
 */
export const getLocationById = async (id: string): Promise<ApiResponse<Location>> => {
  try {
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    const locations = await executeSelect(
      `SELECT l.*, 
              b.Nom_struct, 
              p.Nom_org, 
              p.Representant
       FROM location l
       LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
       LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
       WHERE l.Id_loc = ?`,
      [id]
    );

    if (locations.length === 0) {
      return {
        success: false,
        error: "Location non trouvée",
      };
    }

    return {
      success: true,
      data: locations[0] as Location,
    };
  } catch (error) {
    console.error("Error fetching location:", error);
    return {
      success: false,
      error: "Erreur lors de la récupération de la location",
    };
  }
};

/**
 * POST - Crée une nouvelle location
 */
export const createLocation = async (
  data: CreateLocationRequest
): Promise<ApiResponse<Location>> => {
  try {
    // Validation
    if (!validateId(data.id_bail)) {
      return {
        success: false,
        error: "ID du bailleur invalide",
      };
    }

    if (!validateId(data.id_pre)) {
      return {
        success: false,
        error: "ID du preneur invalide",
      };
    }

    if (!validateDate(data.date_deb)) {
      return {
        success: false,
        error: "Date de début invalide (format: YYYY-MM-DD)",
      };
    }

    if (data.date_fin && !validateDate(data.date_fin)) {
      return {
        success: false,
        error: "Date de fin invalide (format: YYYY-MM-DD)",
      };
    }

    if (data.montant && !validateNumber(data.montant, 0)) {
      return {
        success: false,
        error: "Le montant doit être un nombre positif",
      };
    }

    // Génération de l'ID
    const id = generateId("LOC");

    // Insertion en base de données
    await executeInsert(
      `INSERT INTO location 
       (Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail, Id_con)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.type || null,
        data.objet || null,
        data.place || null,
        data.date_deb,
        data.date_fin || null,
        data.montant || 0,
        data.statut || "Actif",
        data.id_pre,
        data.id_bail,
        null,
      ]
    );

    const result = await getLocationById(id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Location créée avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la création de la location",
    };
  } catch (error) {
    console.error("Error creating location:", error);
    return {
      success: false,
      error: "Erreur lors de la création de la location",
    };
  }
};

/**
 * PUT - Met à jour une location
 */
export const updateLocation = async (
  data: UpdateLocationRequest
): Promise<ApiResponse<Location>> => {
  try {
    // Validation
    if (!validateId(data.id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que la location existe
    const existing = await getLocationById(data.id);
    if (!existing.success) {
      return {
        success: false,
        error: "Location non trouvée",
      };
    }

    // Validation optionnelle des champs
    if (data.id_bail && !validateId(data.id_bail)) {
      return {
        success: false,
        error: "ID du bailleur invalide",
      };
    }

    if (data.id_pre && !validateId(data.id_pre)) {
      return {
        success: false,
        error: "ID du preneur invalide",
      };
    }

    if (data.date_deb && !validateDate(data.date_deb)) {
      return {
        success: false,
        error: "Date de début invalide",
      };
    }

    if (data.date_fin && !validateDate(data.date_fin)) {
      return {
        success: false,
        error: "Date de fin invalide",
      };
    }

    if (data.montant && !validateNumber(data.montant, 0)) {
      return {
        success: false,
        error: "Le montant doit être un nombre positif",
      };
    }

    // Mise à jour
    await executeUpdate(
      `UPDATE location 
       SET Type = ?, Objet = ?, Place = ?, Date_deb = ?, Date_fin = ?, 
           Montant = ?, Statut = ?, Id_pre = ?, Id_bail = ?
       WHERE Id_loc = ?`,
      [
        data.type || null,
        data.objet || null,
        data.place || null,
        data.date_deb || existing.data?.Date_deb,
        data.date_fin || null,
        data.montant || existing.data?.Montant,
        data.statut || existing.data?.Statut,
        data.id_pre || existing.data?.Id_pre,
        data.id_bail || existing.data?.Id_bail,
        data.id,
      ]
    );

    const result = await getLocationById(data.id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Location mise à jour avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la mise à jour de la location",
    };
  } catch (error) {
    console.error("Error updating location:", error);
    return {
      success: false,
      error: "Erreur lors de la mise à jour de la location",
    };
  }
};

/**
 * DELETE - Supprime une location
 */
export const deleteLocation = async (id: string): Promise<ApiResponse<null>> => {
  try {
    // Validation
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que la location existe
    const existing = await getLocationById(id);
    if (!existing.success) {
      return {
        success: false,
        error: "Location non trouvée",
      };
    }

    // Vérification des dépendances (factures)
    const factures = await executeSelect(
      "SELECT COUNT(*) as count FROM facture WHERE Id_loc = ?",
      [id]
    );

    if (
      factures.length > 0 &&
      (factures[0] as any).count > 0
    ) {
      return {
        success: false,
        error: "Impossible de supprimer une location qui a des factures",
      };
    }

    // Suppression
    await executeDelete("DELETE FROM location WHERE Id_loc = ?", [id]);

    return {
      success: true,
      message: "Location supprimée avec succès",
    };
  } catch (error) {
    console.error("Error deleting location:", error);
    return {
      success: false,
      error: "Erreur lors de la suppression de la location",
    };
  }
};
