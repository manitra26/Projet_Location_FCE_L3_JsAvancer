/**
 * API Route: Bailleurs
 * Endpoint: /api/bailleurs
 * Méthodes: GET, POST, PUT, DELETE
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getBailleurs,
  getBailleurById,
  createBailleur,
  updateBailleur,
  deleteBailleur,
} from "@/backend/routes/bailleurs";

/**
 * GET /api/bailleurs
 * Récupère tous les bailleurs avec recherche optionnelle
 * Paramètres: search (optionnel)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const id = searchParams.get("id") || undefined;

    // Si un ID est spécifié, récupérer un seul bailleur
    if (id) {
      const result = await getBailleurById(id);
      return NextResponse.json(result, {
        status: result.success ? 200 : 404,
      });
    }

    // Sinon, récupérer tous les bailleurs
    const result = await getBailleurs(search);
    return NextResponse.json(result.data || [], { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des bailleurs" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/bailleurs
 * Crée un nouveau bailleur
 * Corps: { nom_struct, representant? }
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    const result = await createBailleur(data);

    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création du bailleur" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/bailleurs
 * Met à jour un bailleur
 * Corps: { id, nom_struct, representant? }
 */
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID du bailleur requis" },
        { status: 400 }
      );
    }

    const result = await updateBailleur(data);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du bailleur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/bailleurs
 * Supprime un bailleur
 * Corps: { id }
 */
export async function DELETE(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID du bailleur requis" },
        { status: 400 }
      );
    }

    const result = await deleteBailleur(data.id);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du bailleur" },
      { status: 500 }
    );
  }
}
