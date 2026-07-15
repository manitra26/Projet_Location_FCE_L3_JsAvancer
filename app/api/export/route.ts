import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gestion_location",
};

// GET export data as JSON or CSV
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "json"; // json or csv
    const table = searchParams.get("table") || "all"; // bailleurs, preneurs, locations, factures, or all

    const connection = await mysql.createConnection(dbConfig);

    let data: any = {};

    if (table === "all" || table === "bailleurs") {
      const [bailleurs] = await connection.execute("SELECT * FROM bailleur");
      data.bailleurs = bailleurs;
    }

    if (table === "all" || table === "preneurs") {
      const [preneurs] = await connection.execute("SELECT * FROM preneur");
      data.preneurs = preneurs;
    }

    if (table === "all" || table === "locations") {
      const [locations] = await connection.execute(`
        SELECT l.*, b.Nom_struct, p.Nom_preneur 
        FROM location l
        LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
        LEFT JOIN preneur p ON l.Id_pren = p.Id_pren
      `);
      data.locations = locations;
    }

    if (table === "all" || table === "factures") {
      const [factures] = await connection.execute(`
        SELECT f.*, l.Adresse, p.Nom_preneur, b.Nom_struct
        FROM facture f
        LEFT JOIN location l ON f.Id_loc = l.Id_loc
        LEFT JOIN preneur p ON l.Id_pren = p.Id_pren
        LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
      `);
      data.factures = factures;
    }

    await connection.end();

    if (format === "csv") {
      // Convert to CSV format
      let csv = "";

      if (data.bailleurs) {
        csv += "ID_BAILLEUR,NOM_STRUCTURE,REPRESENTANT\n";
        (data.bailleurs as any[]).forEach((row: any) => {
          csv += `"${row.Id_bail}","${row.Nom_struct}","${row.Representant}"\n`;
        });
      }

      if (data.preneurs) {
        csv += "\nID_PRENEUR,NOM_PRENEUR,EMAIL,TELEPHONE,ADRESSE\n";
        (data.preneurs as any[]).forEach((row: any) => {
          csv += `"${row.Id_pren}","${row.Nom_preneur}","${row.Email}","${row.Tel}","${row.Adresse}"\n`;
        });
      }

      if (data.locations) {
        csv += "\nID_LOCATION,STRUCTURE,PRENEUR,ADRESSE,LOYER,DATE_DEBUT,DATE_FIN\n";
        (data.locations as any[]).forEach((row: any) => {
          csv += `"${row.Id_loc}","${row.Nom_struct}","${row.Nom_preneur}","${row.Adresse}","${row.Loyer_mensuel}","${row.Date_debut}","${row.Date_fin || ''}"\n`;
        });
      }

      if (data.factures) {
        csv += "\nID_FACTURE,NUMERO,ADRESSE,PRENEUR,DATE,MONTANT,STATUT\n";
        (data.factures as any[]).forEach((row: any) => {
          csv += `"${row.Id_fact}","${row.Num_facture}","${row.Adresse}","${row.Nom_preneur}","${row.Date_facture}","${row.Montant}","${row.Statut}"\n`;
        });
      }

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="export_${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'exportation des données" },
      { status: 500 }
    );
  }
}
