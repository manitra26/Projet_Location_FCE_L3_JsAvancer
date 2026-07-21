import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const activities = await query(
      `SELECT id, table_origine, id_origine, date_suppression, supprime_par
       FROM corbeille
       ORDER BY date_suppression DESC
       LIMIT 10`
    );

    return NextResponse.json(activities);
  } catch (error) {
    console.error('❌ Erreur GET dashboard/activity:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
