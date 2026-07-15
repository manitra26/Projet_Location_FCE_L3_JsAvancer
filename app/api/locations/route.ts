/**
 * API Route: Locations
 * Endpoint: /api/locations
 * Méthodes: GET, POST, PUT, DELETE
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
} from "@/backend/routes/locations";

/**
 * GET /api/locations
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const bailleurId = searchParams.get("bailleur_id") || undefined;
    const id = searchParams.get("id") || undefined;

    if (id) {
      const result = await getLocationById(id);
      return NextResponse.json(result, {
        status: result.success ? 200 : 404,
      });
    }

    const result = await getLocations(search, bailleurId);
    return NextResponse.json(result.data || [], { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des locations" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/locations
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const result = await createLocation(data);

    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création de la location" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/locations
 */
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID de la location requis" },
        { status: 400 }
      );
    }

    const result = await updateLocation(data);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la location" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/locations
 */
export async function DELETE(request: NextRequest) {
  try {
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json(
        { error: "ID de la location requis" },
        { status: 400 }
      );
    }

    const result = await deleteLocation(data.id);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la location" },
      { status: 500 }
    );
  }
}
