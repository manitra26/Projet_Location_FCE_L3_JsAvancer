import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query<{ total: number }>('SELECT COUNT(*) as total FROM corbeille');
    return NextResponse.json({ total: rows[0]?.total ?? 0 });
  } catch (error) {
    console.error('❌ Erreur GET corbeille/count:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
