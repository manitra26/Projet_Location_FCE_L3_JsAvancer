/**
 * API Route: Preneurs
 * Endpoint: /api/preneurs
 * Méthodes: GET, POST, PUT, DELETE
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getPreneurs,
  getPreneurById,
  createPreneur,
  updatePreneur,
  deletePreneur,
} from "@/backend/routes/preneurs";

/**
 * GET /api/preneurs
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const id = searchParams.get("id") || undefined;

    if (id) {
      const result = await getPreneurById(id);
      return NextResponse.json(result, {
        status: result.success ? 200 : 404,
      });
    }

    const result = await getPreneurs(search);
    return NextResponse.json(result.data || [], { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des preneurs" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/preneurs
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const result = await createPreneur(data);

    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création du preneur" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/preneurs
 */
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID du preneur requis" },
        { status: 400 }
      );
    }

    const result = await updatePreneur(data);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du preneur" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/preneurs
 */
export async function DELETE(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID du preneur requis" },
        { status: 400 }
      );
    }

    const result = await deletePreneur(data.id);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du preneur" },
      { status: 500 }
    );
  }
}
