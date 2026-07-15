/**
 * Routes Factures (Factures/Invoices)
 * Gestion des factures
 */

import type { Facture, CreateFactureRequest, UpdateFactureRequest, ApiResponse, ApiListResponse } from "../types";
import {
  executeSelect,
  executeInsert,
  executeUpdate,
  executeDelete,
  generateId,
} from "../utils/database";
import { validateString, validateId, validateDate, validateNumber } from "../utils/helpers";

/**
 * GET - Récupère toutes les factures avec filtres optionnels
 */
export const getFactures = async (
  search?: string,
  locationId?: string,
  status?: string
): Promise<ApiListResponse<Facture>> => {
  try {
    let query = `
      SELECT f.*, 
             l.Objet, 
             l.Place, 
             p.Nom_org, 
             b.Nom_struct
      FROM facture f
      LEFT JOIN location l ON f.Id_loc = l.Id_loc
      LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
      LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
    `;
    const params: any[] = [];

    const conditions = [];

    if (search) {
      conditions.push("(f.Num_facture LIKE ? OR p.Nom_org LIKE ? OR l.Objet LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (locationId) {
      conditions.push("f.Id_loc = ?");
      params.push(locationId);
    }

    if (status) {
      conditions.push("f.Statut_paiement = ?");
      params.push(status);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY f.Date_emission DESC";

    const factures = await executeSelect(query, params);

    return {
      success: true,
      data: factures as Facture[],
      total: factures.length,
    };
  } catch (error) {
    console.error("Error fetching factures:", error);
    return {
      success: false,
      data: [],
      error: "Erreur lors de la récupération des factures",
    };
  }
};

/**
 * GET - Récupère une facture par ID
 */
export const getFactureById = async (id: string): Promise<ApiResponse<Facture>> => {
  try {
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    const factures = await executeSelect(
      `SELECT f.*, 
              l.Objet, 
              l.Place, 
              p.Nom_org, 
              b.Nom_struct
       FROM facture f
       LEFT JOIN location l ON f.Id_loc = l.Id_loc
       LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
       LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
       WHERE f.Id_fact = ?`,
      [id]
    );

    if (factures.length === 0) {
      return {
        success: false,
        error: "Facture non trouvée",
      };
    }

    return {
      success: true,
      data: factures[0] as Facture,
    };
  } catch (error) {
    console.error("Error fetching facture:", error);
    return {
      success: false,
      error: "Erreur lors de la récupération de la facture",
    };
  }
};

/**
 * POST - Crée une nouvelle facture
 */
export const createFacture = async (
  data: CreateFactureRequest
): Promise<ApiResponse<Facture>> => {
  try {
    // Validation
    if (!validateId(data.id_loc)) {
      return {
        success: false,
        error: "ID de la location invalide",
      };
    }

    if (data.date_emission && !validateDate(data.date_emission)) {
      return {
        success: false,
        error: "Date d'émission invalide (format: YYYY-MM-DD)",
      };
    }

    if (data.date_echeance && !validateDate(data.date_echeance)) {
      return {
        success: false,
        error: "Date d'échéance invalide (format: YYYY-MM-DD)",
      };
    }

    // Génération de l'ID
    const id = generateId("FACT");

    // Préparation des données dynamiques
    const keys = ["Id_fact", "Id_loc"];
    const values = [id, data.id_loc];
    const placeholders = ["?", "?"];

    // Ajouter les champs optionnels
    for (const [key, value] of Object.entries(data)) {
      if (key !== "id_loc" && value !== undefined && value !== null) {
        keys.push(this.snakeToCamel(key) || key);
        values.push(value);
        placeholders.push("?");
      }
    }

    const query = `
      INSERT INTO facture (${keys.join(", ")})
      VALUES (${placeholders.join(", ")})
    `;

    await executeInsert(query, values);

    const result = await getFactureById(id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Facture créée avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la création de la facture",
    };
  } catch (error) {
    console.error("Error creating facture:", error);
    return {
      success: false,
      error: "Erreur lors de la création de la facture",
    };
  }
};

/**
 * Helper - Convertit snake_case en camelCase
 */
const snakeToCamel = (str: string): string => {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
};

/**
 * PUT - Met à jour une facture
 */
export const updateFacture = async (
  data: UpdateFactureRequest
): Promise<ApiResponse<Facture>> => {
  try {
    // Validation
    if (!validateId(data.id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que la facture existe
    const existing = await getFactureById(data.id);
    if (!existing.success) {
      return {
        success: false,
        error: "Facture non trouvée",
      };
    }

    // Validation optionnelle
    if (data.date_emission && !validateDate(data.date_emission)) {
      return {
        success: false,
        error: "Date d'émission invalide",
      };
    }

    if (data.date_echeance && !validateDate(data.date_echeance)) {
      return {
        success: false,
        error: "Date d'échéance invalide",
      };
    }

    // Préparation de l'UPDATE
    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(data)) {
      if (key !== "id" && value !== undefined && value !== null) {
        const colName = snakeToCamel(key) || key;
        updates.push(`${colName} = ?`);
        values.push(value);
      }
    }

    if (updates.length === 0) {
      return {
        success: false,
        error: "Aucun champ à mettre à jour",
      };
    }

    values.push(data.id);

    const query = `UPDATE facture SET ${updates.join(", ")} WHERE Id_fact = ?`;

    await executeUpdate(query, values);

    const result = await getFactureById(data.id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Facture mise à jour avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la mise à jour de la facture",
    };
  } catch (error) {
    console.error("Error updating facture:", error);
    return {
      success: false,
      error: "Erreur lors de la mise à jour de la facture",
    };
  }
};

/**
 * DELETE - Supprime une facture
 */
export const deleteFacture = async (id: string): Promise<ApiResponse<null>> => {
  try {
    // Validation
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que la facture existe
    const existing = await getFactureById(id);
    if (!existing.success) {
      return {
        success: false,
        error: "Facture non trouvée",
      };
    }

    // Suppression
    await executeDelete("DELETE FROM facture WHERE Id_fact = ?", [id]);

    return {
      success: true,
      message: "Facture supprimée avec succès",
    };
  } catch (error) {
    console.error("Error deleting facture:", error);
    return {
      success: false,
      error: "Erreur lors de la suppression de la facture",
    };
  }
};
