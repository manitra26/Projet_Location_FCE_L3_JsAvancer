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
  Adresse_preneur?: string;
}

interface LocationInfo {
  Id_loc: string;
  Objet: string;
  Montant: number;
  preneur_nom?: string;
  preneur_adresse?: string;
  bailleur_nom?: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Id_fact?: string;
}

// GET - Récupérer les factures d'une location
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locationId = searchParams.get('locationId');
    const factureId = searchParams.get('id_fact');

    if (locationId) {
      // Récupérer les factures pour une location
      const factures = await query<Facture[]>(
        `SELECT f.*, p.Adresse as adresse_preneur 
         FROM facture f 
         LEFT JOIN location l ON f.Id_loc = l.Id_loc 
         LEFT JOIN preneur p ON l.Id_pre = p.Id_pre 
         WHERE f.Id_loc = ? 
         ORDER BY f.Date_emission DESC`,
        [locationId]
      );
      return NextResponse.json(factures);
    }

    if (factureId) {
      // Récupérer une facture spécifique
      const facture = await query<Facture[]>(
        'SELECT * FROM facture WHERE Id_fact = ?',
        [factureId]
      );
      return NextResponse.json(facture[0] || null);
    }

    // Récupérer toutes les factures
    const factures = await query<Facture[]>(
      'SELECT * FROM facture ORDER BY Date_emission DESC'
    );
    return NextResponse.json(factures);
  } catch (error) {
    console.error('Erreur lors de la récupération des factures:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// POST - Créer ou mettre à jour une facture
export async function POST(request: Request) {
  try {
    const body = await request.json();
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
      Adresse_preneur,
      isEdit
    } = body;

    if (!Id_fact || !Id_loc) {
      return NextResponse.json(
        { error: 'Numéro de facture et ID location requis' },
        { status: 400 }
      );
    }

    // Vérifier si la facture existe
    const existingFacture = await query<Facture[]>(
      'SELECT Id_fact FROM facture WHERE Id_fact = ?',
      [Id_fact]
    );

    if (isEdit && existingFacture.length > 0) {
      // Mise à jour
      await query(
        `UPDATE facture SET 
          Id_loc = ?, Montant_avance = ?, Montant_reste = ?,
          Date_emission = ?, Date_echeance = ?, Depart = ?, Destination = ?,
          Code_gare = ?, Exercice = ?, DM = ?, TVA_20 = ?, Mois = ?,
          Compte_A_Debuter = ?, Description = ?, Nom_Responsable_Patrimoine = ?,
          Montant_hors_taxe = ?, Statut_paiement = ?, Frais_banquaires = ?,
          Adresse_preneur = ?
        WHERE Id_fact = ?`,
        [
          Id_loc, Montant_avance, Montant_reste,
          Date_emission, Date_echeance, Depart, Destination,
          Code_gare, Exercice, DM, TVA_20, Mois,
          Compte_A_Debuter, Description, Nom_Responsable_Patrimoine,
          Montant_hors_taxe, Statut_paiement, Frais_banquaires,
          Adresse_preneur, Id_fact
        ]
      );
      return NextResponse.json({
        success: true,
        message: 'Facture mise à jour avec succès',
        data: { Id_fact, Id_loc }
      });
    } else if (!isEdit && existingFacture.length === 0) {
      // Création
      await query(
        `INSERT INTO facture (
          Id_fact, Id_loc, Montant_avance, Montant_reste,
          Date_emission, Date_echeance, Depart, Destination,
          Code_gare, Exercice, DM, TVA_20, Mois,
          Compte_A_Debuter, Description, Nom_Responsable_Patrimoine,
          Montant_hors_taxe, Statut_paiement, Frais_banquaires,
          Adresse_preneur
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          Id_fact, Id_loc, Montant_avance, Montant_reste,
          Date_emission, Date_echeance, Depart, Destination,
          Code_gare, Exercice, DM, TVA_20, Mois,
          Compte_A_Debuter, Description, Nom_Responsable_Patrimoine,
          Montant_hors_taxe, Statut_paiement, Frais_banquaires,
          Adresse_preneur
        ]
      );
      return NextResponse.json({
        success: true,
        message: 'Facture créée avec succès',
        data: { Id_fact, Id_loc }
      });
    } else {
      return NextResponse.json(
        { error: 'La facture existe déjà ou l\'ID est invalide' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement de la facture:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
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
    console.error('Erreur lors de la suppression de la facture:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}