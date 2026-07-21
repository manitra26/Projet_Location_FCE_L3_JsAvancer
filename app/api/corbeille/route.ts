import { NextResponse } from "next/server";
import { getPool, query } from "@/lib/db";

type TrashRow = {
  id: number;
  table_origine: string;
  id_origine: string;
  donnees: string | null;
  date_suppression: string;
  supprime_par?: string | null;
};

type ParsedTrashItem = TrashRow & {
  donnees_parsed: Record<string, any>;
  resume: {
    titre: string;
    objet: string;
    lieu: string;
    statut: string;
    montant: string;
    typeLabel: string;
  };
};

function parseDonnees(donnees: string | null) {
  if (!donnees) return {};
  try {
    return JSON.parse(donnees);
  } catch {
    return {};
  }
}

function buildResume(row: TrashRow, data: Record<string, any>) {
  const typeLabel =
    row.table_origine === "location"
      ? "Location"
      : row.table_origine === "facture"
        ? "Facture"
        : row.table_origine || "Élément";

  return {
    titre: data.Id_loc || data.Id_fact || row.id_origine,
    objet: data.Objet || data.Type || data.Description || "N/A",
    lieu: data.Place || data.Destination || data.Code_gare || "N/A",
    statut: data.Statut || data.Statut_paiement || "Supprimé",
    montant:
      data.Montant ??
      data.Montant_hors_taxe ??
      data.Montant_avance ??
      0,
    typeLabel,
  };
}

async function restoreLocation(row: TrashRow, data: Record<string, any>) {
  const pool = getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingLocation] = await connection.execute(
      "SELECT Id_loc FROM location WHERE Id_loc = ?",
      [data.Id_loc || row.id_origine]
    );

    if (Array.isArray(existingLocation) && existingLocation.length > 0) {
      throw new Error("La location existe déjà.");
    }

    await connection.execute(
      `INSERT INTO location (
        Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.Id_loc || row.id_origine,
        data.Type || null,
        data.Objet || null,
        data.Place || null,
        data.Date_deb || null,
        data.Date_fin || null,
        data.Montant || 0,
        data.Statut || "A restaurer",
        data.Id_pre || null,
        data.Id_bail || null,
      ]
    );

    if (data.Delai_des !== undefined || data.Penalites !== undefined) {
      await connection.execute(
        `INSERT INTO conditions (Id_loc, Delai_des, Penalites) VALUES (?, ?, ?)`,
        [data.Id_loc || row.id_origine, data.Delai_des || null, data.Penalites || null]
      );
    }

    if (data.Id_fact) {
      await connection.execute(
        `INSERT INTO facture (
          Id_fact, Id_loc, Montant_avance, Montant_reste, Date_emission, Date_echeance,
          Depart, Destination, Code_gare, Exercice, DM, TVA_20, Mois, Compte_A_Debuter,
          Description, Nom_Responsable_Patrimoine, Montant_hors_taxe, Statut_paiement, Frais_banquaires
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.Id_fact,
          data.Id_loc || row.id_origine,
          data.Montant_avance || 0,
          data.Montant_reste || 0,
          data.Date_emission || null,
          data.Date_echeance || null,
          data.Depart || null,
          data.Destination || null,
          data.Code_gare || null,
          data.Exercice || null,
          data.DM || null,
          data.TVA_20 || 0,
          data.Mois || null,
          data.Compte_A_Debuter || null,
          data.Description || null,
          data.Nom_Responsable_Patrimoine || null,
          data.Montant_hors_taxe || data.Montant || 0,
          data.Statut_paiement || data.Statut || "Impayé",
          data.Frais_banquaires || 0,
        ]
      );
    }

    await connection.execute("DELETE FROM corbeille WHERE id = ?", [row.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function permanentlyDeleteTrash(id?: string | null) {
  if (id) {
    await query("DELETE FROM corbeille WHERE id = ?", [id]);
    return;
  }

  await query("DELETE FROM corbeille");
}

export async function GET() {
  try {
    const rows = await query<TrashRow>(
      `SELECT id, table_origine, id_origine, donnees, date_suppression, supprime_par
       FROM corbeille
       ORDER BY date_suppression DESC`
    );

    const data: ParsedTrashItem[] = rows.map((row) => {
      const donnees_parsed = parseDonnees(row.donnees);
      return {
        ...row,
        donnees_parsed,
        resume: buildResume(row, donnees_parsed),
      };
    });

    return NextResponse.json({ success: true, data, total: data.length });
  } catch (error) {
    console.error("❌ Erreur GET corbeille:", error);
    return NextResponse.json(
      { success: false, error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const id = body?.id;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID de l'élément requis" },
        { status: 400 }
      );
    }

    const rows = await query<TrashRow>(
      `SELECT id, table_origine, id_origine, donnees, date_suppression, supprime_par
       FROM corbeille
       WHERE id = ?`,
      [id]
    );

    const row = rows[0];
    if (!row) {
      return NextResponse.json(
        { success: false, error: "Élément introuvable" },
        { status: 404 }
      );
    }

    const data = parseDonnees(row.donnees);

    if (row.table_origine !== "location") {
      return NextResponse.json(
        { success: false, error: "Restauration non prise en charge pour ce type" },
        { status: 400 }
      );
    }

    await restoreLocation(row, data);

    return NextResponse.json({
      success: true,
      message: "Élément restauré avec succès",
    });
  } catch (error) {
    console.error("❌ Erreur POST corbeille:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Erreur interne du serveur",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const id = searchParams.get("id");

    if (scope === "all") {
      await permanentlyDeleteTrash(null);
      return NextResponse.json({
        success: true,
        message: "Corbeille vidée avec succès",
      });
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID requis pour la suppression" },
        { status: 400 }
      );
    }

    await permanentlyDeleteTrash(id);

    return NextResponse.json({
      success: true,
      message: "Élément supprimé définitivement",
    });
  } catch (error) {
    console.error("❌ Erreur DELETE corbeille:", error);
    return NextResponse.json(
      { success: false, error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
