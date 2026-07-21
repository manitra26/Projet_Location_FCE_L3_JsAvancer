import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const recentLocations = await query(
      `SELECT l.Id_loc, l.Objet, l.Place, l.Date_deb, l.Montant, l.Statut, f.Id_fact
       FROM location l
       LEFT JOIN facture f ON l.Id_loc = f.Id_loc
       ORDER BY l.Date_deb DESC
       LIMIT 5`
    );

    return NextResponse.json(recentLocations);
  } catch (error) {
    console.error('❌ Erreur GET dashboard/recent:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
