/**
 * API Route: Factures
 * Endpoint: /api/factures
 * Méthodes: GET, POST, PUT, DELETE
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getFactures,
  getFactureById,
  createFacture,
  updateFacture,
  deleteFacture,
} from "@/backend/routes/factures";

/**
 * GET /api/factures
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const locationId = searchParams.get("location_id") || undefined;
    const status = searchParams.get("status") || undefined;
    const id = searchParams.get("id") || undefined;

    if (id) {
      const result = await getFactureById(id);
      return NextResponse.json(result, {
        status: result.success ? 200 : 404,
      });
    }

    const result = await getFactures(search, locationId, status);
    return NextResponse.json(result.data || [], { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des factures" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/factures
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const result = await createFacture(data);

    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création de la facture" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/factures
 */
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID de la facture requis" },
        { status: 400 }
      );
    }

    const result = await updateFacture(data);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la facture" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/factures
 */
export async function DELETE(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID de la facture requis" },
        { status: 400 }
      );
    }

    const result = await deleteFacture(data.id);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la facture" },
      { status: 500 }
    );
  }
}
