// app/api/contract/[id]/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface ContractData {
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
  Delai_des?: string;
  Penalites?: string;
  Id_fact?: string;
  Montant_avance?: number;
  Montant_reste?: number;
  preneur_nom?: string;
  preneur_org?: string;
  bailleur_nom?: string;
  bailleur_struct?: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Attendre la résolution de params (Next.js 16)
    const { id } = await params;
    
    console.log('📝 ID reçu (API):', id);

    if (!id) {
      return NextResponse.json(
        { error: 'ID de la location requis' },
        { status: 400 }
      );
    }

    // Décoder l'ID si nécessaire (gère les caractères spéciaux)
    const decodedId = decodeURIComponent(id);
    console.log('🔍 ID décodé:', decodedId);

    const results = await query<ContractData[]>(
      `SELECT 
        l.*,
        c.Delai_des,
        c.Penalites,
        p.Representant as preneur_nom,
        p.Nom_org as preneur_org,
        b.Representant as bailleur_nom,
        b.Nom_struct as bailleur_struct,
        f.Id_fact,
        f.Montant_avance,
        f.Montant_reste
      FROM location l 
      LEFT JOIN conditions c ON l.Id_loc = c.Id_loc 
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
    console.error('❌ Erreur lors de la récupération du contrat:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}