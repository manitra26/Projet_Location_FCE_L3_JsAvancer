import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query<{ mois_num: number; total: number }>(`
      SELECT 
        MONTH(Date_deb) as mois_num,
        COUNT(*) as total
      FROM location
      WHERE Date_deb IS NOT NULL
      GROUP BY mois_num
      ORDER BY mois_num ASC
    `);

    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const result = months.map((m, idx) => {
      const found = rows.find((r) => Number(r.mois_num) === idx + 1);
      return { mois: m, total: found ? Number(found.total) : 0 };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('❌ Erreur GET dashboard/activity:', error);
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    return NextResponse.json(months.map((m) => ({ mois: m, total: 0 })));
  }
}
