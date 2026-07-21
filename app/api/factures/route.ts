// app/api/factures/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface Facture {
  Id_fact: string;
  Id_loc: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Date_emission?: string;
  Date_echeance?: string;
  Depart?: string;
  Destination?: string;
  Code_gare?: string;
  Exercice?: string;
  DM?: string;
  TVA_20?: number;
  Mois?: string;
  Compte_A_Debuter?: string;
  Description?: string;
  Nom_Responsable_Patrimoine?: string;
  Montant_hors_taxe?: number;
  Statut_paiement?: string;
  Frais_banquaires?: number;
}

const factureIdPattern = /^[A-Za-z0-9-]{1,10}$/;

// GET - Récupérer les factures
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locationId = searchParams.get('locationId');
    const factureId = searchParams.get('id_fact');

    console.log('📥 GET factures - params:', { locationId, factureId });

    if (locationId) {
      const decodedLocationId = decodeURIComponent(locationId);
      console.log('🔍 ID location décodé:', decodedLocationId);

      const factures = await query<Facture[]>(
        `SELECT f.*, p.Adresse as adresse_preneur
         FROM facture f
         LEFT JOIN location l ON f.Id_loc = l.Id_loc
         LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
         WHERE f.Id_loc = ?
         ORDER BY f.Date_emission DESC`,
        [decodedLocationId]
      );

      console.log('📊 Factures trouvées:', factures.length);
      return NextResponse.json(factures);
    }

    if (factureId) {
      const facture = await query<
        Facture & {
          preneur_nom?: string;
          preneur_adresse?: string;
          bailleur_nom?: string;
          objet_location?: string;
          place_location?: string;
          montant_location?: number;
        }
      >(
        `SELECT 
          f.*,
          p.Representant as preneur_nom,
          p.Adresse as preneur_adresse,
          b.Representant as bailleur_nom,
          l.Objet as objet_location,
          l.Place as place_location,
          l.Montant as montant_location
        FROM facture f
        LEFT JOIN location l ON f.Id_loc = l.Id_loc
        LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
        LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
        WHERE f.Id_fact = ?`,
        [factureId]
      );
      return NextResponse.json(facture[0] || null);
    }

    const factures = await query<
      Array<
        Facture & {
          objet_location?: string;
          place_location?: string;
          montant_location?: number;
          preneur_nom?: string;
          preneur_adresse?: string;
          bailleur_nom?: string;
        }
      >
    >(
      `SELECT 
        f.*,
        l.Objet as objet_location,
        l.Place as place_location,
        l.Montant as montant_location,
        p.Representant as preneur_nom,
        p.Adresse as preneur_adresse,
        b.Representant as bailleur_nom
      FROM facture f
      LEFT JOIN location l ON f.Id_loc = l.Id_loc
      LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
      LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
      ORDER BY f.Date_emission DESC`
    );
    return NextResponse.json(factures);
  } catch (error) {
    console.error('❌ Erreur GET factures:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur', details: error instanceof Error ? error.message : 'Erreur inconnue' },
      { status: 500 }
    );
  }
}

// POST - Créer ou mettre à jour une facture
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('📥 POST facture - body reçu:', JSON.stringify(body, null, 2));

    const {
      Id_fact,
      Id_loc,
      Montant_avance,
      Montant_reste,
      Date_emission,
      Date_echeance,
      Depart,
      Destination,
      Code_gare,
      Exercice,
      DM,
      TVA_20,
      Mois,
      Compte_A_Debuter,
      Description,
      Nom_Responsable_Patrimoine,
      Montant_hors_taxe,
      Statut_paiement,
      Frais_banquaires,
      isEdit,
      originalId_fact
    } = body;

    if (!Id_fact || !Id_loc) {
      console.error('❌ Champs manquants:', { Id_fact, Id_loc });
      return NextResponse.json(
        { error: 'Numéro de facture et ID location requis' },
        { status: 400 }
      );
    }

    if (!factureIdPattern.test(Id_fact)) {
      return NextResponse.json(
        { error: 'Le numéro de facture doit contenir 1 à 10 caractères alphanumériques ou tirets' },
        { status: 400 }
      );
    }

    if (isEdit && (typeof originalId_fact !== 'string' || !originalId_fact.trim())) {
      return NextResponse.json(
        { error: "L'ID d'origine de la facture est requis pour une modification" },
        { status: 400 }
      );
    }

    const decodedIdLoc = decodeURIComponent(Id_loc);
    console.log('🔍 ID location décodé:', decodedIdLoc);

    const existingByLocation = await query<{ Id_fact: string }>(
      'SELECT Id_fact FROM facture WHERE Id_loc = ?',
      [decodedIdLoc]
    );

    const existingFacture = await query<{ Id_fact: string }>(
      'SELECT Id_fact FROM facture WHERE Id_fact = ?',
      [Id_fact]
    );
    console.log('🔍 Facture existante:', existingFacture.length > 0);

    const targetId =
      isEdit && typeof originalId_fact === 'string' && originalId_fact.trim()
        ? originalId_fact.trim()
        : existingByLocation.length > 0
          ? existingByLocation[0].Id_fact
          : Id_fact;

    const shouldUpdate = isEdit || existingByLocation.length > 0;

    if (existingFacture.length > 0 && !shouldUpdate) {
      return NextResponse.json(
        { error: `Le numéro de facture '${Id_fact}' est déjà utilisé` },
        { status: 409 }
      );
    }

    if (shouldUpdate) {
      console.log('📝 Mise à jour de la facture:', Id_fact);

      await query(
        `UPDATE facture SET
          Id_loc = ?,
          Montant_avance = ?,
          Montant_reste = ?,
          Date_emission = ?,
          Date_echeance = ?,
          Depart = ?,
          Destination = ?,
          Code_gare = ?,
          Exercice = ?,
          DM = ?,
          TVA_20 = ?,
          Mois = ?,
          Compte_A_Debuter = ?,
          Description = ?,
          Nom_Responsable_Patrimoine = ?,
          Montant_hors_taxe = ?,
          Statut_paiement = ?,
          Frais_banquaires = ?
        WHERE Id_fact = ?`,
        [
          decodedIdLoc,
          Montant_avance || 0,
          Montant_reste || 0,
          Date_emission || null,
          Date_echeance || null,
          Depart || null,
          Destination || null,
          Code_gare || null,
          Exercice || null,
          DM || null,
          TVA_20 || 0,
          Mois || null,
          Compte_A_Debuter || null,
          Description || null,
          Nom_Responsable_Patrimoine || null,
          Montant_hors_taxe || 0,
          Statut_paiement || null,
          Frais_banquaires || 0,
          targetId
        ]
      );

      console.log('✅ Facture mise à jour avec succès');
      return NextResponse.json({
        success: true,
        message: 'Facture mise à jour avec succès',
        data: { Id_fact, Id_loc: decodedIdLoc, originalId_fact: targetId }
      });
    }

    console.log('📝 Création de la facture:', Id_fact);

    await query(
      `INSERT INTO facture (
        Id_fact,
        Id_loc,
        Montant_avance,
        Montant_reste,
        Date_emission,
        Date_echeance,
        Depart,
        Destination,
        Code_gare,
        Exercice,
        DM,
        TVA_20,
        Mois,
        Compte_A_Debuter,
        Description,
        Nom_Responsable_Patrimoine,
        Montant_hors_taxe,
        Statut_paiement,
        Frais_banquaires
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Id_fact,
        decodedIdLoc,
        Montant_avance || 0,
        Montant_reste || 0,
        Date_emission || null,
        Date_echeance || null,
        Depart || null,
        Destination || null,
        Code_gare || null,
        Exercice || null,
        DM || null,
        TVA_20 || 0,
        Mois || null,
        Compte_A_Debuter || null,
        Description || null,
        Nom_Responsable_Patrimoine || null,
        Montant_hors_taxe || 0,
        Statut_paiement || null,
        Frais_banquaires || 0
      ]
    );

    console.log('✅ Facture créée avec succès');
    return NextResponse.json({
      success: true,
      message: 'Facture créée avec succès',
      data: { Id_fact, Id_loc: decodedIdLoc }
    });
  } catch (error) {
    console.error('❌ Erreur POST facture:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur', details: error instanceof Error ? error.message : 'Erreur inconnue' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer une facture
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de la facture requis' },
        { status: 400 }
      );
    }

    await query('DELETE FROM facture WHERE Id_fact = ?', [id]);
    return NextResponse.json({
      success: true,
      message: 'Facture supprimée avec succès'
    });
  } catch (error) {
    console.error('❌ Erreur DELETE facture:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
