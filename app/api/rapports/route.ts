import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gestion_location",
};

type ReportType =
  | "all"
  | "revenue"
  | "locations_bailleur"
  | "factures_stats"
  | "payment_status";

function buildDateWhere(
  column: string,
  startDate: string,
  endDate: string
): { clause: string; params: Array<string> } {
  const filters: string[] = [];
  const params: string[] = [];

  if (startDate) {
    filters.push(`${column} >= ?`);
    params.push(startDate);
  }

  if (endDate) {
    filters.push(`${column} <= ?`);
    params.push(endDate);
  }

  return {
    clause: filters.length ? `WHERE ${filters.join(" AND ")}` : "",
    params,
  };
}

// GET rapports/analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = (searchParams.get("type") || "all") as ReportType;
    const startDate = searchParams.get("start_date") || "";
    const endDate = searchParams.get("end_date") || "";

    const connection = await mysql.createConnection(dbConfig);
    const result: Record<string, unknown> = {};

    const dateFilter = buildDateWhere("f.Date_emission", startDate, endDate);

    // Revenue by month
    if (type === "all" || type === "revenue") {
      const [revenue] = await connection.execute(
        `
        SELECT 
          DATE_FORMAT(f.Date_emission, '%Y-%m') as month,
          COUNT(*) as count,
          SUM(COALESCE(f.Montant_hors_taxe, 0)) as total,
          SUM(
            CASE
              WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'pay%'
                THEN COALESCE(f.Montant_hors_taxe, 0)
              ELSE 0
            END
          ) as paid
        FROM facture f
        ${dateFilter.clause}
        GROUP BY DATE_FORMAT(f.Date_emission, '%Y-%m')
        ORDER BY month DESC
      `,
        dateFilter.params
      );

      result.revenue = revenue;
    }

    // Locations by bailleur
    if (type === "all" || type === "locations_bailleur") {
      const [locBailleur] = await connection.execute(`
        SELECT 
          b.Nom_struct,
          COUNT(l.Id_loc) as count,
          SUM(COALESCE(l.Montant, 0)) as total_loyer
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
          COALESCE(Statut_paiement, 'Inconnu') as Statut,
          COUNT(*) as count,
          SUM(COALESCE(Montant_hors_taxe, 0)) as total
        FROM facture
        GROUP BY COALESCE(Statut_paiement, 'Inconnu')
      `);

      result.facturesStatistics = factStats;
    }

    // Payment status
    if (type === "all" || type === "payment_status") {
      const [paymentStatus] = await connection.execute(`
        SELECT 
          CASE 
            WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'pay%' THEN 'Payé'
            WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'impay%' THEN 'Impayé'
            WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'part%' THEN 'Partiellement payé'
            WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'attent%' THEN 'En attente'
            WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'cours%' THEN 'En cours'
            ELSE 'Autre'
          END as status,
          COUNT(*) as count,
          SUM(COALESCE(f.Montant_hors_taxe, 0)) as amount
        FROM facture f
        GROUP BY CASE 
          WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'pay%' THEN 'Payé'
          WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'impay%' THEN 'Impayé'
          WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'part%' THEN 'Partiellement payé'
          WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'attent%' THEN 'En attente'
          WHEN LOWER(COALESCE(f.Statut_paiement, '')) LIKE 'cours%' THEN 'En cours'
          ELSE 'Autre'
        END
      `);

      result.paymentStatus = paymentStatus;
    }

    // Summary for the report hero and KPI cards
    const [summaryRows] = await connection.execute(`
      SELECT
        COUNT(*) as totalFactures,
        COALESCE(SUM(Montant_hors_taxe), 0) as totalAmount,
        COALESCE(SUM(CASE WHEN LOWER(COALESCE(Statut_paiement, '')) LIKE 'pay%' THEN Montant_hors_taxe ELSE 0 END), 0) as paidAmount,
        COALESCE(SUM(CASE WHEN LOWER(COALESCE(Statut_paiement, '')) LIKE 'pay%' THEN 1 ELSE 0 END), 0) as paidCount,
        COALESCE(SUM(CASE WHEN LOWER(COALESCE(Statut_paiement, '')) LIKE 'pay%' THEN 0 ELSE 1 END), 0) as pendingCount
      FROM facture
      ${dateFilter.clause ? dateFilter.clause.replace(/f\./g, "") : ""}
    `, dateFilter.params);

    const summary = Array.isArray(summaryRows) ? summaryRows[0] : null;

    result.summary = {
      totalFactures: Number((summary as any)?.totalFactures || 0),
      totalAmount: Number((summary as any)?.totalAmount || 0),
      paidAmount: Number((summary as any)?.paidAmount || 0),
      paidCount: Number((summary as any)?.paidCount || 0),
      pendingCount: Number((summary as any)?.pendingCount || 0),
    };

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
