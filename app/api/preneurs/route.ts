// app/api/preneurs/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface Preneur {
  Id_pre: string;
  Nom_org: string;
  Representant: string;
  Adresse: string;
}

// GET - Récupérer tous les preneurs
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    let sql = 'SELECT * FROM preneur';
    const params: string[] = [];

    if (search) {
      sql += ' WHERE Nom_org LIKE ? OR Representant LIKE ? OR Adresse LIKE ?';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY Nom_org';

    const results = await query<Preneur[]>(sql, params);
    return NextResponse.json(results);
  } catch (error) {
    console.error('Erreur lors de la récupération des preneurs:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// POST - Créer ou modifier un preneur
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { Id_pre, Nom_org, Representant, Adresse, isEdit } = body;

    if (isEdit) {
      // Mise à jour
      await query(
        `UPDATE preneur SET Nom_org = ?, Representant = ?, Adresse = ? WHERE Id_pre = ?`,
        [Nom_org, Representant, Adresse, Id_pre]
      );
      return NextResponse.json({
        success: true,
        message: 'Preneur modifié avec succès',
        data: { Id_pre, Nom_org, Representant, Adresse }
      });
    } else {
      // Création
      const newId = `PRE_${Date.now().toString(36)}`;
      await query(
        `INSERT INTO preneur (Id_pre, Nom_org, Representant, Adresse) VALUES (?, ?, ?, ?)`,
        [newId, Nom_org, Representant, Adresse]
      );
      return NextResponse.json({
        success: true,
        message: 'Preneur créé avec succès',
        data: { Id_pre: newId, Nom_org, Representant, Adresse }
      });
    }
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement du preneur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer un preneur
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID du preneur requis' },
        { status: 400 }
      );
    }

    await query('DELETE FROM preneur WHERE Id_pre = ?', [id]);
    return NextResponse.json({
      success: true,
      message: 'Preneur supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du preneur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}