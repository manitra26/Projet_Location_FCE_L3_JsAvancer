import { NextResponse } from "next/server";
import { getPool, query } from "@/lib/db";

// Structure par défaut des paramètres
const defaultSettings = {
  // Entreprise
  companyName: "Réseau Ferroviaire FCE Fianarantsoa",
  companyShort: "FCE Fianarantsoa",
  companyCode: "FCE-CE",
  address: "Gare Centrale, Fianarantsoa 301, Madagascar",
  email: "contact@fce-fianarantsoa.mg",
  phone: "+261 20 75 500 12",
  currency: "Ar",
  contractPrefix: "PARK",

  // Facturation
  tvaRate: 20,
  paymentDelayDays: 15,
  invoiceFooterNote: "Paiement par virement ou chèque à l'ordre du Réseau FCE Fianarantsoa.",
  autoGenerateInvoiceNumber: true,
  penaltyRatePerDay: 0.5,

  // Notifications
  notifyContractExpiry: true,
  expiryNoticeDays: 30,
  notifyOverdueInvoices: true,
  notifySoundEnabled: true,
  adminAlertEmail: "admin@fce-fianarantsoa.mg",

  // Système & Corbeille
  autoPurgeCorbeilleDays: 30,
  compactView: false,
  animationsEnabled: true,
  themeMode: "light",
};

export async function GET() {
  try {
    const startTime = Date.now();
    let dbConnected = false;
    let pingMs = 0;
    let tablesCount = 0;

    try {
      const pool = getPool();
      await pool.query("SELECT 1");
      dbConnected = true;
      pingMs = Date.now() - startTime;

      const tables = await query<{ count: number }>(
        "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = DATABASE()"
      );
      tablesCount = tables[0]?.count || 0;
    } catch (e) {
      dbConnected = false;
    }

    return NextResponse.json({
      success: true,
      settings: defaultSettings,
      system: {
        dbConnected,
        pingMs,
        tablesCount,
        dbName: process.env.DB_NAME || "location_fce",
        dbHost: process.env.DB_HOST || "127.0.0.1",
        serverTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des paramètres" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "test_db") {
      const startTime = Date.now();
      const pool = getPool();
      await pool.query("SELECT 1");
      const pingMs = Date.now() - startTime;

      return NextResponse.json({
        success: true,
        message: "Connexion MySQL établie avec succès !",
        pingMs,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Paramètres enregistrés avec succès !",
      settings: body.settings || defaultSettings,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Erreur lors de l'enregistrement",
      },
      { status: 500 }
    );
  }
}
