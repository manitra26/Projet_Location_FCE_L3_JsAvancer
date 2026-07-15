/**
 * Routes Preneurs (Locataires/Organisations)
 * Gestion des preneurs
 */

import type { Preneur, CreatePreneurRequest, UpdatePreneurRequest, ApiResponse, ApiListResponse } from "../types";
import {
  executeSelect,
  executeInsert,
  executeUpdate,
  executeDelete,
  generateId,
} from "../utils/database";
import { validateString, validateId } from "../utils/helpers";

/**
 * GET - Récupère tous les preneurs avec recherche optionnelle
 */
export const getPreneurs = async (search?: string): Promise<ApiListResponse<Preneur>> => {
  try {
    let query = "SELECT * FROM preneur";
    const params: any[] = [];

    if (search) {
      query += " WHERE Nom_org LIKE ? OR Representant LIKE ? OR Adresse LIKE ?";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += " ORDER BY Nom_org ASC";

    const preneurs = await executeSelect(query, params);

    return {
      success: true,
      data: preneurs as Preneur[],
      total: preneurs.length,
    };
  } catch (error) {
    console.error("Error fetching preneurs:", error);
    return {
      success: false,
      data: [],
      error: "Erreur lors de la récupération des preneurs",
    };
  }
};

/**
 * GET - Récupère un preneur par ID
 */
export const getPreneurById = async (id: string): Promise<ApiResponse<Preneur>> => {
  try {
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    const preneurs = await executeSelect(
      "SELECT * FROM preneur WHERE Id_pre = ?",
      [id]
    );

    if (preneurs.length === 0) {
      return {
        success: false,
        error: "Preneur non trouvé",
      };
    }

    return {
      success: true,
      data: preneurs[0] as Preneur,
    };
  } catch (error) {
    console.error("Error fetching preneur:", error);
    return {
      success: false,
      error: "Erreur lors de la récupération du preneur",
    };
  }
};

/**
 * POST - Crée un nouveau preneur
 */
export const createPreneur = async (
  data: CreatePreneurRequest
): Promise<ApiResponse<Preneur>> => {
  try {
    // Validation
    if (!validateString(data.nom_org, 2, 100)) {
      return {
        success: false,
        error: "Le nom de l'organisation doit avoir entre 2 et 100 caractères",
      };
    }

    if (data.representant && !validateString(data.representant, 2, 100)) {
      return {
        success: false,
        error: "Le représentant doit avoir entre 2 et 100 caractères",
      };
    }

    if (data.adresse && !validateString(data.adresse, 2, 100)) {
      return {
        success: false,
        error: "L'adresse doit avoir entre 2 et 100 caractères",
      };
    }

    // Génération de l'ID
    const id = generateId("PRE");

    // Insertion en base de données
    await executeInsert(
      "INSERT INTO preneur (Id_pre, Nom_org, Representant, Adresse) VALUES (?, ?, ?, ?)",
      [
        id,
        data.nom_org.trim(),
        data.representant?.trim() || null,
        data.adresse?.trim() || null,
      ]
    );

    const result = await getPreneurById(id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Preneur créé avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la création du preneur",
    };
  } catch (error) {
    console.error("Error creating preneur:", error);
    return {
      success: false,
      error: "Erreur lors de la création du preneur",
    };
  }
};

/**
 * PUT - Met à jour un preneur
 */
export const updatePreneur = async (
  data: UpdatePreneurRequest
): Promise<ApiResponse<Preneur>> => {
  try {
    // Validation
    if (!validateId(data.id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    if (!validateString(data.nom_org, 2, 100)) {
      return {
        success: false,
        error: "Le nom de l'organisation doit avoir entre 2 et 100 caractères",
      };
    }

    // Vérification que le preneur existe
    const existing = await getPreneurById(data.id);
    if (!existing.success) {
      return {
        success: false,
        error: "Preneur non trouvé",
      };
    }

    // Mise à jour
    await executeUpdate(
      "UPDATE preneur SET Nom_org = ?, Representant = ?, Adresse = ? WHERE Id_pre = ?",
      [
        data.nom_org.trim(),
        data.representant?.trim() || null,
        data.adresse?.trim() || null,
        data.id,
      ]
    );

    const result = await getPreneurById(data.id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Preneur mis à jour avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la mise à jour du preneur",
    };
  } catch (error) {
    console.error("Error updating preneur:", error);
    return {
      success: false,
      error: "Erreur lors de la mise à jour du preneur",
    };
  }
};

/**
 * DELETE - Supprime un preneur
 */
export const deletePreneur = async (id: string): Promise<ApiResponse<null>> => {
  try {
    // Validation
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que le preneur existe
    const existing = await getPreneurById(id);
    if (!existing.success) {
      return {
        success: false,
        error: "Preneur non trouvé",
      };
    }

    // Vérification des dépendances (locations)
    const locations = await executeSelect(
      "SELECT COUNT(*) as count FROM location WHERE Id_pre = ?",
      [id]
    );

    if (
      locations.length > 0 &&
      (locations[0] as any).count > 0
    ) {
      return {
        success: false,
        error: "Impossible de supprimer un preneur qui a des locations",
      };
    }

    // Suppression
    await executeDelete("DELETE FROM preneur WHERE Id_pre = ?", [id]);

    return {
      success: true,
      message: "Preneur supprimé avec succès",
    };
  } catch (error) {
    console.error("Error deleting preneur:", error);
    return {
      success: false,
      error: "Erreur lors de la suppression du preneur",
    };
  }
};
