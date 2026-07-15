// app/api/locations/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface Location {
  Id_loc: string;
  Type: string;
  Objet: string;
  Place: string;
  Date_deb: string;
  Date_fin: string;
  Montant: number;
  Statut: string;
  Id_pre: string;
  Id_bail: string;
  Id_con?: string;
}

interface LocationWithDetails extends Location {
  Delai_des?: string;
  Penalites?: string;
  Id_fact?: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Nom_org?: string;
  Representant_pre?: string;
  Nom_struct?: string;
  Representant_bail?: string;
}

// GET - Récupérer toutes les locations
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    let sql = `
      SELECT 
        l.*,
        c.Delai_des,
        c.Penalites,
        f.Id_fact,
        f.Montant_avance,
        f.Montant_reste,
        p.Nom_org,
        p.Representant as Representant_pre,
        b.Nom_struct,
        b.Representant as Representant_bail
      FROM location l
      LEFT JOIN conditions c ON l.Id_loc = c.Id_loc
      LEFT JOIN facture f ON l.Id_loc = f.Id_loc
      LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
      LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
    `;

    const params: string[] = [];

    if (search) {
      sql += ` WHERE l.Type LIKE ? OR l.Objet LIKE ? OR l.Place LIKE ?`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY l.Date_deb DESC`;

    const results = await query<LocationWithDetails[]>(sql, params);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Erreur lors de la récupération des locations:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// POST - Créer ou modifier une location
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      Id_loc,
      Id_fact,
      Type,
      Objet,
      Place,
      Date_deb,
      Date_fin,
      Montant,
      Montant_avance,
      Montant_reste,
      Statut,
      Id_pre,
      Id_bail,
      Delai_des,
      Penalites,
      isEdit,
      oldId_loc
    } = body;

    // Validation du format de l'ID location
    const idLocPattern = /^\d{3}-\d{3}\/[A-Z]{4}\/\d{4}$/;
    if (!idLocPattern.test(Id_loc)) {
      return NextResponse.json(
        { error: "L'ID Location doit respecter le format 'XXX-XXX/XXXX/YYYY' (ex. 480-012/PARK/2025)" },
        { status: 400 }
      );
    }

    // Validation du numéro de facture
    const idFactPattern = /^[A-Za-z0-9-]{1,10}$/;
    if (!idFactPattern.test(Id_fact)) {
      return NextResponse.json(
        { error: "Le numéro de la facture doit contenir 1 à 10 caractères alphanumériques ou tirets" },
        { status: 400 }
      );
    }

    // Validation des champs requis
    if (!Type || !Objet || !Place || !Date_deb || !Date_fin || !Montant || !Statut || !Id_pre || !Id_bail) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier si l'ID location existe déjà
    const existingLoc = await query<Location[]>(
      'SELECT Id_loc FROM location WHERE Id_loc = ?',
      [Id_loc]
    );

    if (isEdit) {
      // Si c'est une modification et que l'ID a changé, vérifier l'unicité
      if (Id_loc !== oldId_loc) {
        if (existingLoc.length > 0) {
          return NextResponse.json(
            { error: `L'ID Location '${Id_loc}' est déjà utilisé` },
            { status: 400 }
          );
        }
      }

      // Mettre à jour la location
      await query(
        `UPDATE location SET 
          Id_loc = ?, Type = ?, Objet = ?, Place = ?, 
          Date_deb = ?, Date_fin = ?, Montant = ?, 
          Statut = ?, Id_pre = ?, Id_bail = ? 
        WHERE Id_loc = ?`,
        [Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail, oldId_loc]
      );

      // Mettre à jour les conditions
      await query(
        `UPDATE conditions SET 
          Id_loc = ?, Delai_des = ?, Penalites = ? 
        WHERE Id_loc = ?`,
        [Id_loc, Delai_des, Penalites, oldId_loc]
      );

      // Mettre à jour la facture
      await query(
        `UPDATE facture SET 
          Id_fact = ?, Id_loc = ?, Montant_avance = ?, Montant_reste = ? 
        WHERE Id_loc = ?`,
        [Id_fact, Id_loc, Montant_avance, Montant_reste, oldId_loc]
      );

      return NextResponse.json({
        success: true,
        message: 'Location modifiée avec succès',
        data: { Id_loc, Type, Objet, Statut }
      });

    } else {
      // Vérifier l'unicité pour une nouvelle location
      if (existingLoc.length > 0) {
        return NextResponse.json(
          { error: `L'ID Location '${Id_loc}' est déjà utilisé` },
          { status: 400 }
        );
      }

      // Vérifier l'unicité du numéro de facture
      const existingFact = await query<{ Id_fact: string }[]>(
        'SELECT Id_fact FROM facture WHERE Id_fact = ?',
        [Id_fact]
      );

      if (existingFact.length > 0) {
        return NextResponse.json(
          { error: `Le numéro de facture '${Id_fact}' est déjà utilisé` },
          { status: 400 }
        );
      }

      // Insérer la location
      await query(
        `INSERT INTO location 
          (Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [Id_loc, Type, Objet, Place, Date_deb, Date_fin, Montant, Statut, Id_pre, Id_bail]
      );

      // Insérer les conditions
      await query(
        `INSERT INTO conditions (Id_loc, Delai_des, Penalites) VALUES (?, ?, ?)`,
        [Id_loc, Delai_des, Penalites]
      );

      // Insérer la facture
      await query(
        `INSERT INTO facture (Id_fact, Id_loc, Montant_avance, Montant_reste) VALUES (?, ?, ?, ?)`,
        [Id_fact, Id_loc, Montant_avance, Montant_reste]
      );

      return NextResponse.json({
        success: true,
        message: 'Location créée avec succès',
        data: { Id_loc, Type, Objet, Statut }
      });
    }
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement de la location:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer une location
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de la location requis' },
        { status: 400 }
      );
    }

    // Récupérer les données de la location pour la corbeille
    const locationData = await query<LocationWithDetails[]>(
      `SELECT l.*, c.Delai_des, c.Penalites, f.Id_fact, f.Montant_avance, f.Montant_reste 
       FROM location l 
       LEFT JOIN conditions c ON l.Id_loc = c.Id_loc 
       LEFT JOIN facture f ON l.Id_loc = f.Id_loc 
       WHERE l.Id_loc = ?`,
      [id]
    );

    if (locationData.length > 0) {
      // Sauvegarder dans la corbeille
      const donnees_json = JSON.stringify(locationData[0]);
      await query(
        `INSERT INTO corbeille (table_origine, id_origine, donnees, supprime_par) 
         VALUES ('location', ?, ?, ?)`,
        [id, donnees_json, 'System']
      );

      // Supprimer les conditions
      await query('DELETE FROM conditions WHERE Id_loc = ?', [id]);

      // Supprimer la facture
      await query('DELETE FROM facture WHERE Id_loc = ?', [id]);

      // Supprimer la location
      await query('DELETE FROM location WHERE Id_loc = ?', [id]);
    }

    return NextResponse.json({
      success: true,
      message: 'Location supprimée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la location:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}