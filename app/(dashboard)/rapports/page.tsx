"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiActivity,
  FiArrowLeft,
  FiBarChart2,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiDownload,
  FiFileText,
  FiMapPin,
  FiPieChart,
  FiRefreshCw,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";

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

interface MetricCard {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
  accent: string;
}

const reportTypes: Array<{
  value: ReportType;
  label: string;
  description: string;
}> = [
  {
    value: "all",
    label: "Rapport complet",
    description: "Vue globale des locations, factures et paiements.",
  },
  {
    value: "revenue",
    label: "Revenus",
    description: "Évolution des montants facturés par période.",
  },
  {
    value: "locations_bailleur",
    label: "Par bailleur",
    description: "Répartition des locations par propriétaire.",
  },
  {
    value: "factures_stats",
    label: "Factures",
    description: "Synthèse des factures par statut.",
  },
  {
    value: "payment_status",
    label: "Paiements",
    description: "Suivi des factures payées et en attente.",
  },
];

const summaryAccent = [
  "from-blue-500 to-cyan-400",
  "from-emerald-500 to-teal-400",
  "from-violet-500 to-fuchsia-400",
  "from-amber-500 to-orange-400",
  "from-rose-500 to-pink-400",
  "from-slate-600 to-slate-400",
];

function formatCurrency(value?: number | string | null) {
  const amount = Number(value || 0);
  return `${new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount)} Ar`;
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
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusBadge(status?: string) {
  const normalized = (status || "").toLowerCase();

  if (normalized.includes("attent") || normalized.includes("cours")) {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  if (normalized.includes("retard") || normalized.includes("impay")) {
    return "bg-rose-100 text-rose-700 border-rose-200";
  }
  if (normalized.includes("pay")) {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function RapportsPage() {
  const router = useRouter();
  const [dashboardStats, setDashboardStats] =
    useState<DashboardStatsResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [recentLocations, setRecentLocations] = useState<AnyRecord[]>([]);
  const [recentFactures, setRecentFactures] = useState<AnyRecord[]>([]);
  const [reportType, setReportType] = useState<ReportType>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const initialFilterRun = useRef(true);

  useEffect(() => {
    setReady(true);
    void loadDashboard();
    void loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (initialFilterRun.current) {
      initialFilterRun.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void loadAnalytics();
    }, 220);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType, startDate, endDate]);

  async function loadDashboard() {
    try {
      setLoadingPage(true);
      setError(null);

      const [statsResponse, facturesResponse] = await Promise.all([
        fetch("/api/dashboard/stats"),
        fetch("/api/factures"),
      ]);

      const statsData = statsResponse.ok
        ? ((await statsResponse.json()) as DashboardStatsResponse)
        : null;
      const facturesData = facturesResponse.ok
        ? ((await facturesResponse.json()) as AnyRecord[])
        : [];

      setDashboardStats(statsData);
      setRecentLocations(Array.isArray(statsData?.recentLocations) ? statsData.recentLocations : []);
      setRecentFactures(Array.isArray(facturesData) ? facturesData.slice(0, 5) : []);
    } catch (err) {
      console.error("Erreur dashboard rapports:", err);
      setError("Impossible de charger les statistiques du tableau de bord.");
    } finally {
      setLoadingPage(false);
    }
  }

  async function loadAnalytics() {
    try {
      setLoadingReport(true);
      setError(null);

      const params = new URLSearchParams({
        type: reportType,
      });

      if (startDate) params.set("start_date", startDate);
      if (endDate) params.set("end_date", endDate);

      const response = await fetch(`/api/rapports?${params.toString()}`);
      const data = response.ok
        ? ((await response.json()) as AnalyticsResponse)
        : null;

      if (!response.ok) {
        throw new Error("Erreur lors de la génération du rapport.");
      }

      setAnalytics(data);
    } catch (err) {
      console.error("Erreur rapports:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant la génération du rapport."
      );
      setAnalytics(null);
    } finally {
      setLoadingReport(false);
    }
  }

  const selectedReport = useMemo(
    () =>
      reportTypes.find((item) => item.value === reportType) ?? reportTypes[0],
    [reportType]
  );

  function resetFilters() {
    setReportType("all");
    setStartDate("");
    setEndDate("");
  }

  function openPrintView() {
    const params = new URLSearchParams();
    params.set("type", reportType);
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);
    router.push(`/rapports/impression?${params.toString()}` as any);
  }

  const totalLocations = dashboardStats?.locations || 0;
  const totalPreneurs = dashboardStats?.preneurs || 0;
  const totalBailleurs = dashboardStats?.bailleurs || 0;
  const totalFactures = dashboardStats?.factures?.total || 0;
  const totalRevenue =
    analytics?.summary?.totalAmount ?? dashboardStats?.factures?.totalAmount ?? 0;
  const paidRevenue =
    analytics?.summary?.paidAmount ?? dashboardStats?.factures?.paidAmount ?? 0;
  const pendingRevenue = Math.max(Number(totalRevenue) - Number(paidRevenue), 0);
  const paymentRate =
    totalRevenue > 0 ? Math.round((Number(paidRevenue) / Number(totalRevenue)) * 100) : 0;

  const metrics: MetricCard[] = [
    {
      label: "Locations totales",
      value: formatNumber(totalLocations),
      helper: "Toutes les locations enregistrées.",
      icon: <FiMapPin className="text-2xl text-white" />,
      accent: summaryAccent[0],
    },
    {
      label: "Factures en attente",
      value: formatNumber(dashboardStats?.factures?.pending ?? 0),
      helper: "Factures à suivre ou à régulariser.",
      icon: <FiCheckCircle className="text-2xl text-white" />,
      accent: summaryAccent[1],
    },
    {
      label: "Bailleurs",
      value: formatNumber(totalBailleurs),
      helper: "Partenaires propriétaires.",
      icon: <FiUsers className="text-2xl text-white" />,
      accent: summaryAccent[2],
    },
    {
      label: "Preneurs",
      value: formatNumber(totalPreneurs),
      helper: "Clients actifs dans le système.",
      icon: <FiUsers className="text-2xl text-white" />,
      accent: summaryAccent[3],
    },
    {
      label: "Factures",
      value: formatNumber(totalFactures),
      helper: "Factures créées dans l'application.",
      icon: <FiFileText className="text-2xl text-white" />,
      accent: summaryAccent[4],
    },
    {
      label: "Revenu total",
      value: formatCurrency(totalRevenue),
      helper: `${paymentRate}% déjà encaissé.`,
      icon: <FiDollarSign className="text-2xl text-white" />,
      accent: summaryAccent[5],
    },
  ];

  const revenueSeries = analytics?.revenue ?? [];
  const maxRevenue = Math.max(
    ...revenueSeries.map((item) => Number(item.total || 0)),
    1
  );

  const paymentSeries = analytics?.paymentStatus ?? [];
  const maxPayment = Math.max(
    ...paymentSeries.map((item) => Number(item.amount || 0)),
    1
  );

  const recentInvoices = recentFactures.map((facture) => ({
    id: facture.Id_fact || facture.id_fact || facture.id || "N/A",
    location:
      facture.objet_location ||
      facture.Location ||
      facture.location ||
      facture.Id_loc ||
      "N/A",
    place:
      facture.place_location ||
      facture.Lieu ||
      facture.lieu ||
      facture.place ||
      "N/A",
    advance:
      facture.Montant_avance ??
      facture.montant_avance ??
      facture.Montant_hors_taxe ??
      facture.montant_hors_taxe ??
      0,
    rest:
      facture.Montant_reste ??
      facture.montant_reste ??
      0,
    status:
      facture.Statut_paiement ||
      facture.statut_paiement ||
      facture.Statut ||
      facture.status ||
      "N/A",
  }));

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-800">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-10 top-10 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="absolute right-16 top-32 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />
      </div>

      <section className="relative border-b border-slate-200 bg-gradient-to-r from-slate-950 via-slate-800 to-blue-900 text-white">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div
            className={`flex flex-col gap-8 transition-all duration-700 ${
              ready ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 shadow-lg backdrop-blur">
                  <FiActivity className="text-cyan-300" />
                  Rapports et statistiques automatiques
                </div>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                  Vue analytique moderne pour la gestion
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-white/80 sm:text-base">
                  Suivez les locations, les factures et les paiements en temps
                  réel avec des indicateurs clairs, des tableaux récents et une
                  génération de rapport instantanée.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/15"
                >
                  <FiArrowLeft />
                  Retour
                </Link>
                <button
                  onClick={() => {
                    void loadDashboard();
                    void loadAnalytics();
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-white shadow-lg shadow-cyan-950/30 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-cyan-400"
                >
                  <FiRefreshCw className={loadingPage || loadingReport ? "animate-spin" : ""} />
                  Actualiser
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Période active
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {startDate || endDate
                    ? `${startDate || "Début libre"} → ${endDate || "Fin libre"}`
                    : "Toutes les données"}
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Type de rapport
                </p>
                <p className="mt-2 text-lg font-semibold">{selectedReport.label}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Statut de paiement
                </p>
                <p className="mt-2 text-lg font-semibold">{paymentRate}% encaissé</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="relative mx-auto max-w-7xl px-6 py-10 lg:px-8">
        {error && (
          <div className="mb-8 rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        <section className="mb-10 flex flex-wrap items-center gap-4">
          <button
            onClick={() => {
              void loadDashboard();
              void loadAnalytics();
            }}
            className="inline-flex items-center gap-3 rounded-2xl bg-amber-400 px-6 py-3 font-bold text-slate-900 shadow-lg shadow-amber-400/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-amber-300"
          >
            <FiArrowLeft />
            Retour
          </button>
          <button
            onClick={() => {
              void loadDashboard();
              void loadAnalytics();
            }}
            className="inline-flex items-center gap-3 rounded-2xl bg-sky-500 px-6 py-3 font-bold text-white shadow-lg shadow-sky-500/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-400"
          >
            <FiRefreshCw className={loadingPage || loadingReport ? "animate-spin" : ""} />
            Actualiser
          </button>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3 font-bold text-slate-700 shadow-lg shadow-slate-200 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
          >
            <FiRefreshCw />
            Réinitialiser les filtres
          </button>
          <button
            onClick={openPrintView}
            className="inline-flex items-center gap-3 rounded-2xl bg-slate-900 px-6 py-3 font-bold text-white shadow-lg shadow-slate-900/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
          >
            <FiDownload />
            Imprimer / Export PDF
          </button>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            Mise à jour automatique des indicateurs à chaque changement de filtre.
          </div>
        </section>

        <section className="mb-10">
          <div className="mb-6 flex items-center gap-3">
            <FiBarChart2 className="text-2xl text-slate-700" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">
                Statistiques globales
              </h2>
              <p className="text-sm text-slate-500">
                Indicateurs essentiels pour piloter l’activité.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] transition-all duration-700 hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(15,23,42,0.12)] ${
                  ready ? "opacity-100" : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${metric.accent} shadow-lg`}
                >
                  {metric.icon}
                </div>
                <p className="mt-6 text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
                  {metric.label}
                </p>
                <p className="mt-3 text-3xl font-black text-slate-900">
                  {metric.value}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {metric.helper}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                <FiPieChart />
                Génération automatique
              </div>
              <h2 className="text-2xl font-black text-slate-800">
                Générer un rapport
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sélectionne le type de rapport et la période. La page se met à
                jour automatiquement.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">Mode actuel:</span>{" "}
              {selectedReport.label}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Type de rapport
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                {reportTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-500">
                {selectedReport.description}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Date de début
              </label>
              <div className="relative">
                <FiCalendar className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-11 pr-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Date de fin
              </label>
              <div className="relative">
                <FiCalendar className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-11 pr-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                void loadAnalytics();
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 font-semibold text-white shadow-lg shadow-emerald-500/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-400"
            >
              <FiDownload />
              Générer le rapport
            </button>

            <div
              className={`rounded-2xl border px-4 py-3 text-sm transition-all duration-300 ${
                loadingReport
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-slate-50 text-slate-600"
              }`}
            >
              {loadingReport
                ? "Actualisation en cours..."
                : "Le rapport s’actualise automatiquement au changement de filtre."}
            </div>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <FiRefreshCw />
              Réinitialiser
            </button>
            <button
              onClick={openPrintView}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <FiDownload />
              Imprimer / PDF
            </button>
          </div>
        </section>

        <section className="mb-10 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
            <div className="mb-6 flex items-center gap-3">
              <FiTrendingUp className="text-2xl text-blue-600" />
              <div>
                <h2 className="text-2xl font-black text-slate-800">
                  Évolution des revenus
                </h2>
                <p className="text-sm text-slate-500">
                  Répartition mensuelle des montants facturés.
                </p>
              </div>
            </div>

            {revenueSeries.length > 0 ? (
              <div className="space-y-4">
                {revenueSeries.map((row, index) => {
                  const amount = Number(row.total || 0);
                  const width = `${Math.max((amount / maxRevenue) * 100, 8)}%`;

                  return (
                    <div
                      key={`${row.month || index}`}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {row.month || "Mois inconnu"}
                          </p>
                          <p className="text-slate-500">
                            {formatNumber(row.count)} facture(s)
                          </p>
                        </div>
                        <p className="text-lg font-black text-slate-900">
                          {formatCurrency(amount)}
                        </p>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-700"
                          style={{ width }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
                Aucun résultat disponible pour la période sélectionnée.
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
              <div className="mb-5 flex items-center gap-3">
                <FiDollarSign className="text-2xl text-emerald-500" />
                <div>
                  <h2 className="text-xl font-black text-slate-800">
                    Répartition des paiements
                  </h2>
                  <p className="text-sm text-slate-500">
                    Statut des factures et montants associés.
                  </p>
                </div>
              </div>

              {paymentSeries.length > 0 ? (
                <div className="space-y-4">
                  {paymentSeries.map((item, index) => {
                    const amount = Number(item.amount || 0);
                    const width = `${Math.max((amount / maxPayment) * 100, 8)}%`;

                    return (
                      <div
                        key={`${item.status || index}`}
                        className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="rounded-full border px-3 py-1 text-sm font-semibold">
                            {item.status || "Autre"}
                          </span>
                          <span className="text-sm font-bold text-slate-800">
                            {formatCurrency(amount)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                            style={{ width }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                          {formatNumber(item.count)} facture(s)
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500">
                  Aucun élément à afficher.
                </div>
              )}
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-[0_18px_70px_rgba(15,23,42,0.12)]">
              <div className="mb-4 flex items-center gap-3">
                <FiActivity className="text-2xl text-cyan-300" />
                <div>
                  <h2 className="text-xl font-black">Aperçu rapide</h2>
                  <p className="text-sm text-white/70">
                    Résumé condensé de la situation actuelle.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                    Revenus encaissés
                  </p>
                  <p className="mt-2 text-2xl font-black text-emerald-300">
                    {formatCurrency(paidRevenue)}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                    Reste à encaisser
                  </p>
                  <p className="mt-2 text-2xl font-black text-amber-300">
                    {formatCurrency(pendingRevenue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-10 rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
            <FiMapPin className="text-2xl text-slate-700" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">
                Dernières locations
              </h2>
              <p className="text-sm text-slate-500">
                Les dernières entrées enregistrées dans le système.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full border-separate border-spacing-0">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    ID Location
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Objet
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Lieu
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Date début
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Date fin
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Montant
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody>
                {loadingPage ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                      Chargement des données...
                    </td>
                  </tr>
                ) : recentLocations.length > 0 ? (
                  recentLocations.map((location, index) => (
                    <tr
                      key={`${location.Id_loc || location.id || index}`}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5 font-bold text-slate-900">
                        {location.Id_loc || location.id || "N/A"}
                      </td>
                      <td className="px-6 py-5">{location.Objet || location.objet || "N/A"}</td>
                      <td className="px-6 py-5">
                        {location.Place || location.Lieu || location.place || location.lieu || "N/A"}
                      </td>
                      <td className="px-6 py-5">
                        {formatDate(location.Date_debut || location.Date_deb || location.date_debut)}
                      </td>
                      <td className="px-6 py-5">
                        {formatDate(location.Date_fin || location.date_fin)}
                      </td>
                      <td className="px-6 py-5">
                        {formatCurrency(location.Montant || location.montant)}
                      </td>
                      <td className="px-6 py-5">
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                          {location.Statut || location.statut || "Acompte versé"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                      Aucune location récente à afficher.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-10 rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
            <FiFileText className="text-2xl text-slate-700" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">
                Dernières factures
              </h2>
              <p className="text-sm text-slate-500">
                Factures créées ou mises à jour récemment.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[1000px] w-full border-separate border-spacing-0">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    N° Facture
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Lieu
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Montant avance
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Montant reste
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody>
                {loadingPage ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                      Chargement des factures...
                    </td>
                  </tr>
                ) : recentInvoices.length > 0 ? (
                  recentInvoices.map((facture, index) => (
                    <tr
                      key={`${facture.id || index}`}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5 font-bold text-slate-900">
                        {facture.id}
                      </td>
                      <td className="px-6 py-5">{facture.location}</td>
                      <td className="px-6 py-5">{facture.place}</td>
                      <td className="px-6 py-5">
                        {formatCurrency(facture.advance)}
                      </td>
                      <td className="px-6 py-5">
                        {formatCurrency(facture.rest)}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge(
                            facture.status
                          )}`}
                        >
                          {facture.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                      Aucune facture récente à afficher.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
          <div className="mb-4 flex items-center gap-3">
            <FiDownload className="text-2xl text-slate-700" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">
                Résumé du rapport
              </h2>
              <p className="text-sm text-slate-500">
                Derniers chiffres calculés automatiquement pour la période
                choisie.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Factures analysées</p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {formatNumber(analytics?.summary?.totalFactures || totalFactures)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Montant total</p>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {formatCurrency(analytics?.summary?.totalAmount || totalRevenue)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Montant encaissé</p>
              <p className="mt-2 text-3xl font-black text-emerald-600">
                {formatCurrency(paidRevenue)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">À encaisser</p>
              <p className="mt-2 text-3xl font-black text-amber-600">
                {formatCurrency(pendingRevenue)}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
