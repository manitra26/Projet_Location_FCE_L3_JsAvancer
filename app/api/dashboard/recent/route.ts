import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const recentLocations = await query(
      `SELECT 
        l.Id_loc, l.Type, l.Objet, l.Place, l.Date_deb, l.Date_fin, l.Montant, l.Statut,
        p.Nom_org, p.Representant as Representant_pre,
        b.Nom_struct, b.Representant as Representant_bail
       FROM location l
       LEFT JOIN preneur p ON l.Id_pre = p.Id_pre
       LEFT JOIN bailleur b ON l.Id_bail = b.Id_bail
       ORDER BY l.Date_deb DESC
       LIMIT 5`
    );

    return NextResponse.json(recentLocations);
  } catch (error) {
    console.error('❌ Erreur GET dashboard/recent:', error);
    return NextResponse.json([]);
  }
}
