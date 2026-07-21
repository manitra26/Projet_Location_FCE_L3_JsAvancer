import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';

export async function GET() {
  try {
    const locations = await queryOne<{ total: number }>('SELECT COUNT(*) as total FROM location');
    const preneurs = await queryOne<{ total: number }>('SELECT COUNT(*) as total FROM preneur');
    const bailleurs = await queryOne<{ total: number }>('SELECT COUNT(*) as total FROM bailleur');
    
    // Summary of factures & payments
    const facturesCount = await queryOne<{ total: number }>('SELECT COUNT(*) as total FROM facture');
    const totalAmountResult = await queryOne<{ amount: number }>(
      'SELECT COALESCE(SUM(Montant), 0) as amount FROM location'
    );
    const paidAmountResult = await queryOne<{ amount: number }>(
      'SELECT COALESCE(SUM(Montant_avance), 0) as amount FROM facture'
    );
    const pendingAmountResult = await queryOne<{ amount: number }>(
      'SELECT COALESCE(SUM(Montant_reste), 0) as amount FROM facture WHERE Montant_reste > 0'
    );

    return NextResponse.json({
      locations: Number(locations?.total || 0),
      preneurs: Number(preneurs?.total || 0),
      bailleurs: Number(bailleurs?.total || 0),
      factures: Number(facturesCount?.total || 0),
      totalAmount: Number(totalAmountResult?.amount || 0),
      paidAmount: Number(paidAmountResult?.amount || 0),
      pendingAmount: Number(pendingAmountResult?.amount || 0),
    });
  } catch (error) {
    console.error('❌ Erreur GET dashboard/stats:', error);
    return NextResponse.json(
      {
        locations: 0,
        preneurs: 0,
        bailleurs: 0,
        factures: 0,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
      },
      { status: 200 }
    );
  }
}
