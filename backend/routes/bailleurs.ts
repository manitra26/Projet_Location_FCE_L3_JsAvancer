/**
 * Routes Bailleurs (Propriétaires/Structures)
 * Gestion des bailleurs
 */

import type { Bailleur, CreateBailleurRequest, UpdateBailleurRequest, ApiResponse, ApiListResponse } from "../types";
import {
  executeSelect,
  executeInsert,
  executeUpdate,
  executeDelete,
  generateId,
  formatForDb,
} from "../utils/database";
import { validateString, validateId } from "../utils/helpers";

/**
 * GET - Récupère tous les bailleurs avec recherche optionnelle
 */
export const getBailleurs = async (search?: string): Promise<ApiListResponse<Bailleur>> => {
  try {
    let query = "SELECT * FROM bailleur";
    const params: any[] = [];

    if (search) {
      query += " WHERE Nom_struct LIKE ? OR Representant LIKE ?";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY Nom_struct ASC";

    const bailleurs = await executeSelect(query, params);

    return {
      success: true,
      data: bailleurs as Bailleur[],
      total: bailleurs.length,
    };
  } catch (error) {
    console.error("Error fetching bailleurs:", error);
    return {
      success: false,
      data: [],
      error: "Erreur lors de la récupération des bailleurs",
    };
  }
};

/**
 * GET - Récupère un bailleur par ID
 */
export const getBailleurById = async (id: string): Promise<ApiResponse<Bailleur>> => {
  try {
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    const bailleurs = await executeSelect(
      "SELECT * FROM bailleur WHERE Id_bail = ?",
      [id]
    );

    if (bailleurs.length === 0) {
      return {
        success: false,
        error: "Bailleur non trouvé",
      };
    }

    return {
      success: true,
      data: bailleurs[0] as Bailleur,
    };
  } catch (error) {
    console.error("Error fetching bailleur:", error);
    return {
      success: false,
      error: "Erreur lors de la récupération du bailleur",
    };
  }
};

/**
 * POST - Crée un nouveau bailleur
 */
export const createBailleur = async (
  data: CreateBailleurRequest
): Promise<ApiResponse<Bailleur>> => {
  try {
    // Validation
    if (!validateString(data.nom_struct, 2, 100)) {
      return {
        success: false,
        error: "Le nom de la structure doit avoir entre 2 et 100 caractères",
      };
    }

    if (data.representant && !validateString(data.representant, 2, 100)) {
      return {
        success: false,
        error: "Le représentant doit avoir entre 2 et 100 caractères",
      };
    }

    // Génération de l'ID
    const id = generateId("BAIL");

    // Insertion en base de données
    await executeInsert(
      "INSERT INTO bailleur (Id_bail, Nom_struct, Representant) VALUES (?, ?, ?)",
      [id, data.nom_struct.trim(), data.representant?.trim() || null]
    );

    const result = await getBailleurById(id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Bailleur créé avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la création du bailleur",
    };
  } catch (error) {
    console.error("Error creating bailleur:", error);
    return {
      success: false,
      error: "Erreur lors de la création du bailleur",
    };
  }
};

/**
 * PUT - Met à jour un bailleur
 */
export const updateBailleur = async (
  data: UpdateBailleurRequest
): Promise<ApiResponse<Bailleur>> => {
  try {
    // Validation
    if (!validateId(data.id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    if (!validateString(data.nom_struct, 2, 100)) {
      return {
        success: false,
        error: "Le nom de la structure doit avoir entre 2 et 100 caractères",
      };
    }

    if (data.representant && !validateString(data.representant, 2, 100)) {
      return {
        success: false,
        error: "Le représentant doit avoir entre 2 et 100 caractères",
      };
    }

    // Vérification que le bailleur existe
    const existing = await getBailleurById(data.id);
    if (!existing.success) {
      return {
        success: false,
        error: "Bailleur non trouvé",
      };
    }

    // Mise à jour
    await executeUpdate(
      "UPDATE bailleur SET Nom_struct = ?, Representant = ? WHERE Id_bail = ?",
      [data.nom_struct.trim(), data.representant?.trim() || null, data.id]
    );

    const result = await getBailleurById(data.id);

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
        message: "Bailleur mis à jour avec succès",
      };
    }

    return {
      success: false,
      error: "Erreur lors de la mise à jour du bailleur",
    };
  } catch (error) {
    console.error("Error updating bailleur:", error);
    return {
      success: false,
      error: "Erreur lors de la mise à jour du bailleur",
    };
  }
};

/**
 * DELETE - Supprime un bailleur
 */
export const deleteBailleur = async (id: string): Promise<ApiResponse<null>> => {
  try {
    // Validation
    if (!validateId(id)) {
      return {
        success: false,
        error: "ID invalide",
      };
    }

    // Vérification que le bailleur existe
    const existing = await getBailleurById(id);
    if (!existing.success) {
      return {
        success: false,
        error: "Bailleur non trouvé",
      };
    }

    // Vérification des dépendances (locations)
    const locations = await executeSelect(
      "SELECT COUNT(*) as count FROM location WHERE Id_bail = ?",
      [id]
    );

    if (
      locations.length > 0 &&
      (locations[0] as any).count > 0
    ) {
      return {
        success: false,
        error: "Impossible de supprimer un bailleur qui a des locations",
      };
    }

    // Suppression
    await executeDelete("DELETE FROM bailleur WHERE Id_bail = ?", [id]);

    return {
      success: true,
      message: "Bailleur supprimé avec succès",
    };
  } catch (error) {
    console.error("Error deleting bailleur:", error);
    return {
      success: false,
      error: "Erreur lors de la suppression du bailleur",
    };
  }
};
