"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiArrowLeft, FiDownload, FiFileText, FiPrinter } from "react-icons/fi";

type ReportType =
  | "all"
  | "revenue"
  | "locations_bailleur"
  | "factures_stats"
  | "payment_status";

type AnyRecord = Record<string, any>;

interface DashboardStatsResponse {
  locations?: number;
  preneurs?: number;
  bailleurs?: number;
  factures?: {
    total?: number;
    totalAmount?: number;
    paid?: number;
    paidAmount?: number;
    pending?: number;
    pendingAmount?: number;
  };
  recentLocations?: AnyRecord[];
}

interface AnalyticsResponse {
  summary?: {
    totalFactures?: number;
    totalAmount?: number;
    paidAmount?: number;
    paidCount?: number;
    pendingCount?: number;
  };
  revenue?: Array<{
    month?: string;
    count?: number;
    total?: number;
    paid?: number;
  }>;
  locationsByBailleur?: Array<{
    Nom_struct?: string;
    count?: number;
    total_loyer?: number;
  }>;
  facturesStatistics?: Array<{
    Statut?: string;
    count?: number;
    total?: number;
  }>;
  paymentStatus?: Array<{
    status?: string;
    count?: number;
    amount?: number;
  }>;
}

const reportLabels: Record<ReportType, string> = {
  all: "Rapport complet",
  revenue: "Revenus",
  locations_bailleur: "Par bailleur",
  factures_stats: "Factures",
  payment_status: "Paiements",
};

function formatCurrency(value?: number | string | null) {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )} Ar`;
}

function formatNumber(value?: number | string | null) {
  return new Intl.NumberFormat("fr-FR").format(Number(value || 0));
}

function formatDate(value?: string | null) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function RapportPrintPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportType = (searchParams.get("type") || "all") as ReportType;
  const startDate = searchParams.get("start_date") || "";
  const endDate = searchParams.get("end_date") || "";

  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [dashboardStats, setDashboardStats] =
    useState<DashboardStatsResponse | null>(null);
  const [recentFactures, setRecentFactures] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({ type: reportType });
        if (startDate) params.set("start_date", startDate);
        if (endDate) params.set("end_date", endDate);

        const [analyticsResponse, statsResponse, facturesResponse] =
          await Promise.all([
            fetch(`/api/rapports?${params.toString()}`),
            fetch("/api/dashboard/stats"),
            fetch("/api/factures"),
          ]);

        if (!analyticsResponse.ok) {
          throw new Error("Impossible de charger les données du rapport.");
        }

        const analyticsData = (await analyticsResponse.json()) as AnalyticsResponse;
        const statsData = statsResponse.ok
          ? ((await statsResponse.json()) as DashboardStatsResponse)
          : null;
        const facturesData = facturesResponse.ok
          ? ((await facturesResponse.json()) as AnyRecord[])
          : [];

        setAnalytics(analyticsData);
        setDashboardStats(statsData);
        setRecentFactures(Array.isArray(facturesData) ? facturesData.slice(0, 5) : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors de l'impression");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [reportType, startDate, endDate]);

  useEffect(() => {
    if (!loading && !error) {
      const timer = window.setTimeout(() => window.print(), 450);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [loading, error]);

  const summary = analytics?.summary;
  const totalAmount =
    summary?.totalAmount ?? dashboardStats?.factures?.totalAmount ?? 0;
  const paidAmount =
    summary?.paidAmount ?? dashboardStats?.factures?.paidAmount ?? 0;
  const pendingAmount = Math.max(Number(totalAmount) - Number(paidAmount), 0);
  const paymentRate =
    totalAmount > 0 ? Math.round((Number(paidAmount) / Number(totalAmount)) * 100) : 0;

  const revenueSeries = analytics?.revenue ?? [];
  const paymentSeries = analytics?.paymentStatus ?? [];
  const recentLocations = dashboardStats?.recentLocations ?? [];

  const openPrint = () => window.print();

  const printScope = useMemo(
    () => ({
      reportLabel: reportLabels[reportType],
      periodLabel:
        startDate || endDate
          ? `${startDate || "Début libre"} → ${endDate || "Fin libre"}`
          : "Toutes les données",
      generatedAt: formatDate(new Date().toISOString()),
    }),
    [reportType, startDate, endDate]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="rounded-3xl bg-white p-8 shadow-lg text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />
          <p className="mt-4 text-slate-600">Préparation du rapport...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="rounded-3xl bg-white p-8 shadow-lg max-w-md w-full text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h1 className="text-xl font-bold text-slate-800">Erreur</h1>
          <p className="mt-2 text-slate-600">{error}</p>
          <button
            onClick={() => router.push("/rapports")}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white"
          >
            <FiArrowLeft />
            Retour aux rapports
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 print:bg-white print:py-0">
      <div className="mx-auto max-w-5xl px-4 print:max-w-none print:px-0">
        <div className="mb-4 flex justify-end gap-3 print:hidden">
          <button
            onClick={openPrint}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white shadow-lg"
          >
            <FiPrinter />
            Imprimer
          </button>
          <button
            onClick={() => router.push("/rapports")}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-slate-700 shadow-sm"
          >
            <FiArrowLeft />
            Retour
          </button>
        </div>

        <div
          className="overflow-hidden rounded-[1.75rem] bg-white shadow-2xl print:shadow-none print:rounded-none"
          style={{
            printColorAdjust: "exact",
            WebkitPrintColorAdjust: "exact",
          }}
        >
          <div className="border-b border-slate-200 bg-gradient-to-r from-slate-950 via-slate-800 to-blue-900 px-8 py-8 text-white print:bg-white print:text-black">
            <div className="flex items-start justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm print:border-slate-300 print:bg-white">
                  <FiFileText />
                  Rapport automatisé
                </div>
                <h1 className="mt-4 text-3xl font-black">
                  Rapport de gestion - FCE
                </h1>
                <p className="mt-2 text-sm text-white/80 print:text-slate-600">
                  {printScope.reportLabel} • {printScope.periodLabel}
                </p>
              </div>
              <div className="text-right text-sm text-white/80 print:text-slate-600">
                <p>Généré le {printScope.generatedAt}</p>
                <p className="mt-1">Fianarantsoa Côte-Est</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 border-b border-slate-200 px-8 py-6 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Factures
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {formatNumber(summary?.totalFactures ?? dashboardStats?.factures?.total)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Montant total
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {formatCurrency(totalAmount)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Montant encaissé
              </p>
              <p className="mt-2 text-2xl font-black text-emerald-600">
                {formatCurrency(paidAmount)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Reste à encaisser
              </p>
              <p className="mt-2 text-2xl font-black text-amber-600">
                {formatCurrency(pendingAmount)}
              </p>
            </div>
          </div>

          <div className="grid gap-6 px-8 py-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h2 className="mb-4 text-xl font-black text-slate-900">
                Revenus par période
              </h2>
              <div className="space-y-3">
                {revenueSeries.length > 0 ? (
                  revenueSeries.map((row) => (
                    <div
                      key={row.month}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {row.month || "Mois inconnu"}
                        </span>
                        <span className="font-black text-slate-900">
                          {formatCurrency(row.total)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                          style={{
                            width: `${Math.max(
                              (Number(row.total || 0) /
                                Math.max(...revenueSeries.map((r) => Number(r.total || 0)), 1)) *
                                100,
                              10
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-slate-500">
                    Aucun résultat disponible.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xl font-black text-slate-900">
                Répartition des paiements
              </h2>
              <div className="space-y-3">
                {paymentSeries.length > 0 ? (
                  paymentSeries.map((item) => (
                    <div
                      key={item.status}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-slate-800">
                          {item.status || "Autre"}
                        </span>
                        <span className="font-black text-slate-900">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatNumber(item.count)} facture(s)
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-slate-500">
                    Aucun paiement à afficher.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 px-8 py-6">
            <h2 className="mb-4 text-xl font-black text-slate-900">
              Dernières locations
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-slate-800 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">Objet</th>
                    <th className="px-4 py-3 text-left">Lieu</th>
                    <th className="px-4 py-3 text-left">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLocations.slice(0, 4).map((location, index) => (
                    <tr key={`${location.Id_loc || index}`} className="border-t">
                      <td className="px-4 py-3 font-semibold">
                        {location.Id_loc || "N/A"}
                      </td>
                      <td className="px-4 py-3">{location.Objet || "N/A"}</td>
                      <td className="px-4 py-3">
                        {location.Place || location.Lieu || "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        {formatCurrency(location.Montant)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-slate-200 px-8 py-6">
            <h2 className="mb-4 text-xl font-black text-slate-900">
              Dernières factures
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-slate-800 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">N°</th>
                    <th className="px-4 py-3 text-left">Location</th>
                    <th className="px-4 py-3 text-left">Avance</th>
                    <th className="px-4 py-3 text-left">Reste</th>
                  </tr>
                </thead>
                <tbody>
                  {(recentFactures || []).slice(0, 4).map((facture, index) => (
                    <tr key={`${facture.Id_fact || index}`} className="border-t">
                      <td className="px-4 py-3 font-semibold">
                        {facture.Id_fact || "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        {facture.objet_location || facture.Id_loc || "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        {formatCurrency(
                          facture.Montant_avance ?? facture.montant_avance ?? 0
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {formatCurrency(
                          facture.Montant_reste ?? facture.montant_reste ?? 0
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-slate-200 px-8 py-6 text-sm text-slate-600">
            <p>
              Taux de paiement estimé: <strong>{paymentRate}%</strong>
            </p>
            <p className="mt-2">
              Ce rapport est généré automatiquement à partir des données de
              gestion et peut être sauvegardé en PDF via la boîte d’impression
              du navigateur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
