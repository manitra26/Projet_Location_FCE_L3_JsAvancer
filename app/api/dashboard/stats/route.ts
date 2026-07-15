import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gestion_location",
};

// GET dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const connection = await mysql.createConnection(dbConfig);

    // Total locations
    const [locationsResult]: any = await connection.execute(
      "SELECT COUNT(*) as total FROM location"
    );
    const totalLocations = locationsResult[0]?.total || 0;

    // Total preneurs
    const [preneursResult]: any = await connection.execute(
      "SELECT COUNT(*) as total FROM preneur"
    );
    const totalPreneurs = preneursResult[0]?.total || 0;

    // Total bailleurs
    const [bailleursResult]: any = await connection.execute(
      "SELECT COUNT(*) as total FROM bailleur"
    );
    const totalBailleurs = bailleursResult[0]?.total || 0;

    // Total factures
    const [facturesResult]: any = await connection.execute(
      "SELECT COUNT(*) as total, SUM(Montant) as total_amount FROM facture"
    );
    const totalFactures = facturesResult[0]?.total || 0;
    const totalAmount = facturesResult[0]?.total_amount || 0;

    // Paid factures
    const [paidResult]: any = await connection.execute(
      "SELECT COUNT(*) as total, SUM(Montant) as total_amount FROM facture WHERE Statut = 'Payée'"
    );
    const paidFactures = paidResult[0]?.total || 0;
    const paidAmount = paidResult[0]?.total_amount || 0;

    // Pending factures
    const [pendingResult]: any = await connection.execute(
      "SELECT COUNT(*) as total, SUM(Montant) as total_amount FROM facture WHERE Statut IN ('En attente', 'En cours')"
    );
    const pendingFactures = pendingResult[0]?.total || 0;
    const pendingAmount = pendingResult[0]?.total_amount || 0;

    // Recent locations
    const [recentLocations]: any = await connection.execute(
      "SELECT l.*, b.Nom_struct, p.Nom_preneur FROM location l LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail LEFT JOIN preneur p ON l.Id_pren = p.Id_pren ORDER BY l.Date_debut DESC LIMIT 5"
    );

    await connection.end();

    return NextResponse.json(
      {
        locations: totalLocations,
        preneurs: totalPreneurs,
        bailleurs: totalBailleurs,
        factures: {
          total: totalFactures,
          totalAmount,
          paid: paidFactures,
          paidAmount,
          pending: pendingFactures,
          pendingAmount,
        },
        recentLocations,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des statistiques" },
      { status: 500 }
    );
  }
}
