// app/api/factures/location/[id]/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Attendre la résolution de params (Next.js 16)
    const { id } = await params;
    
    console.log('📝 ID reçu (API location):', id);

    if (!id) {
      return NextResponse.json(
        { error: 'ID de location requis' },
        { status: 400 }
      );
    }

    // Décoder l'ID si nécessaire
    const decodedId = decodeURIComponent(id);
    console.log('🔍 ID décodé:', decodedId);

    const results = await query<LocationInfo[]>(
      `SELECT 
        l.*,
        p.Representant as preneur_nom,
        p.Adresse as preneur_adresse,
        b.Representant as bailleur_nom,
        f.Montant_avance,
        f.Montant_reste,
        f.Date_emission,
        f.Date_echeance,
        f.Depart,
        f.Destination,
        f.Code_gare,
        f.Exercice,
        f.DM,
        f.TVA_20,
        f.Mois,
        f.Compte_A_Debuter,
        f.Description,
        f.Nom_Responsable_Patrimoine,
        f.Montant_hors_taxe,
        f.Statut_paiement,
        f.Frais_banquaires,
        f.Id_fact
      FROM location l 
      LEFT JOIN preneur p ON l.Id_pre = p.Id_pre 
      LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
      LEFT JOIN facture f ON l.Id_loc = f.Id_loc
      WHERE l.Id_loc = ?`,
      [decodedId]
    );

    console.log('📊 Résultats trouvés:', results.length);

    if (results.length === 0) {
      return NextResponse.json(
        { error: `Location non trouvée avec l'ID: ${decodedId}` },
        { status: 404 }
      );
    }

    return NextResponse.json(results[0]);
  } catch (error) {
    console.error('❌ Erreur lors de la récupération de la location:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
