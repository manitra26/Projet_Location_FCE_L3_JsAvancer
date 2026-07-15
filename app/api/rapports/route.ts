import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gestion_location",
};

// GET rapports/analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "all";
    const startDate = searchParams.get("start_date") || "";
    const endDate = searchParams.get("end_date") || "";

    const connection = await mysql.createConnection(dbConfig);

    let result: any = {};

    // Revenue by month
    if (type === "all" || type === "revenue") {
      const [revenue] = await connection.execute(`
        SELECT 
          DATE_FORMAT(f.Date_facture, '%Y-%m') as month,
          COUNT(*) as count,
          SUM(f.Montant) as total,
          SUM(CASE WHEN f.Statut = 'Payée' THEN f.Montant ELSE 0 END) as paid
        FROM facture f
        ${startDate && endDate ? "WHERE f.Date_facture BETWEEN ? AND ?" : ""}
        GROUP BY DATE_FORMAT(f.Date_facture, '%Y-%m')
        ORDER BY month DESC
      `, startDate && endDate ? [startDate, endDate] : []);
      result.revenue = revenue;
    }

    // Locations by bailleur
    if (type === "all" || type === "locations_bailleur") {
      const [locBailleur] = await connection.execute(`
        SELECT 
          b.Nom_struct,
          COUNT(l.Id_loc) as count,
          SUM(l.Loyer_mensuel) as total_loyer
        FROM bailleur b
        LEFT JOIN location l ON b.Id_bail = l.Id_bail
        GROUP BY b.Id_bail, b.Nom_struct
        ORDER BY count DESC
      `);
      result.locationsByBailleur = locBailleur;
    }

    // Factures statistics
    if (type === "all" || type === "factures_stats") {
      const [factStats] = await connection.execute(`
        SELECT 
          Statut,
          COUNT(*) as count,
          SUM(Montant) as total
        FROM facture
        GROUP BY Statut
      `);
      result.facturesStatistics = factStats;
    }

    // Payment status
    if (type === "all" || type === "payment_status") {
      const [paymentStatus] = await connection.execute(`
        SELECT 
          CASE 
            WHEN f.Statut = 'Payée' THEN 'Payé'
            WHEN f.Statut = 'En attente' THEN 'En attente'
            WHEN f.Statut = 'En cours' THEN 'En cours'
            WHEN f.Statut = 'Retard' THEN 'En retard'
            ELSE 'Autre'
          END as status,
          COUNT(*) as count,
          SUM(f.Montant) as amount
        FROM facture f
        GROUP BY CASE 
          WHEN f.Statut = 'Payée' THEN 'Payé'
          WHEN f.Statut = 'En attente' THEN 'En attente'
          WHEN f.Statut = 'En cours' THEN 'En cours'
          WHEN f.Statut = 'Retard' THEN 'En retard'
          ELSE 'Autre'
        END
      `);
      result.paymentStatus = paymentStatus;
    }

    await connection.end();

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des rapports" },
      { status: 500 }
    );
  }
}
