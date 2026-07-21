// app/(dashboard)/corbeille/page.tsx
'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiClock,
  FiFilter,
  FiInbox,
  FiMapPin,
  FiRefreshCw,
  FiRotateCcw,
  FiTrash2,
  FiTrash,
  FiAlertTriangle,
} from "react-icons/fi";

type TrashItem = {
  id: number;
  table_origine: string;
  id_origine: string;
  donnees: string | null;
  date_suppression: string;
  supprime_par?: string | null;
  donnees_parsed?: Record<string, any>;
  resume?: {
    titre: string;
    objet: string;
    lieu: string;
    statut: string;
    montant: string;
    typeLabel: string;
  };
};

type TrashResponse = {
  success?: boolean;
  data?: TrashItem[];
  total?: number;
  error?: string;
};

function formatDate(value?: string | null) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatCurrency(value?: number | string | null) {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )} Ar`;
}

function badgeForType(type: string) {
  if (type === "location") {
    return "bg-blue-100 text-blue-700 border-blue-200";
  }
  if (type === "facture") {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function badgeForStatus(status: string) {
  const normalized = (status || "").toLowerCase();
  if (normalized.includes("pay")) {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
  if (normalized.includes("attent") || normalized.includes("cours")) {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  if (normalized.includes("supprim")) {
    return "bg-rose-100 text-rose-700 border-rose-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function CorbeillePage() {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "location" | "facture">("all");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [animReady, setAnimReady] = useState(false);

  useEffect(() => {
    setAnimReady(true);
    void loadTrash();
    void loadCount();
  }, []);

  async function loadTrash() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/corbeille");
      const data = (await response.json()) as TrashResponse;

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Impossible de charger la corbeille.");
      }

      setItems(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  }

  async function loadCount() {
    try {
      const response = await fetch("/api/corbeille/count");
      const data = await response.json().catch(() => ({}));
      setCount(Number(data.total || 0));
    } catch {
      setCount(0);
    }
  }

  async function refreshAll() {
    await Promise.all([loadTrash(), loadCount()]);
  }

  async function restoreItem(id: number) {
    if (!window.confirm("Restaurer cet élément ?")) return;

    try {
      const response = await fetch("/api/corbeille", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Impossible de restaurer l'élément.");
      }

      setMessage(data.message || "Élément restauré avec succès");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la restauration");
    }
  }

  async function deleteItem(id: number) {
    if (!window.confirm("Supprimer définitivement cet élément ?")) return;

    try {
      const response = await fetch(`/api/corbeille?id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Impossible de supprimer l'élément.");
      }

      setMessage(data.message || "Élément supprimé définitivement");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la suppression");
    }
  }

  async function emptyTrash() {
    if (!window.confirm("Vider complètement la corbeille ?")) return;

    try {
      const response = await fetch("/api/corbeille?scope=all", {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Impossible de vider la corbeille.");
      }

      setMessage(data.message || "Corbeille vidée avec succès");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du vidage");
    }
  }

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const typeMatch = filter === "all" ? true : item.table_origine === filter;
      if (!typeMatch) return false;

      if (!keyword) return true;

      const resume = item.resume || {
        titre: item.id_origine,
        objet: "",
        lieu: "",
        statut: "",
        montant: "",
        typeLabel: item.table_origine,
      };

      return (
        item.table_origine.toLowerCase().includes(keyword) ||
        item.id_origine.toLowerCase().includes(keyword) ||
        resume.titre.toLowerCase().includes(keyword) ||
        resume.objet.toLowerCase().includes(keyword) ||
        resume.lieu.toLowerCase().includes(keyword) ||
        resume.statut.toLowerCase().includes(keyword)
      );
    });
  }, [filter, items, search]);

  const locationCount = items.filter((item) => item.table_origine === "location").length;
  const factureCount = items.filter((item) => item.table_origine === "facture").length;
  const latestTrash = items[0]?.date_suppression ? formatDate(items[0].date_suppression) : "N/A";

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-800">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-orange-400/10 blur-3xl" />
        <div className="absolute right-8 top-24 h-96 w-96 rounded-full bg-rose-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />
      </div>

      <section className="relative border-b border-slate-200 bg-gradient-to-r from-slate-950 via-slate-800 to-orange-900 text-white">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div
            className={`flex flex-col gap-8 transition-all duration-700 ${
              animReady ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 shadow-lg backdrop-blur">
                  <FiTrash2 className="text-orange-300" />
                  Corbeille automatique
                </div>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                  Gestion moderne des éléments supprimés
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-white/80 sm:text-base">
                  Restaure rapidement les locations supprimées ou vide
                  définitivement la corbeille en toute sécurité.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/locations"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/15"
                >
                  <FiArrowLeft />
                  Locations
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-semibold text-slate-900 shadow-lg shadow-amber-950/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  <FiArrowLeft />
                  Retour
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Éléments supprimés
                </p>
                <p className="mt-2 text-3xl font-black">{count}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Locations
                </p>
                <p className="mt-2 text-3xl font-black">{locationCount}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Dernière suppression
                </p>
                <p className="mt-2 text-lg font-semibold">{latestTrash}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="relative mx-auto max-w-7xl px-6 py-10 lg:px-8">
        {error && (
          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-700 shadow-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-6 rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-700 shadow-sm">
            {message}
          </div>
        )}

        <section className="mb-10 flex flex-wrap items-center gap-4">
          <button
            onClick={refreshAll}
            className="inline-flex items-center gap-3 rounded-2xl bg-sky-500 px-6 py-3 font-bold text-white shadow-lg shadow-sky-500/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-400"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Actualiser
          </button>
          <button
            onClick={emptyTrash}
            className="inline-flex items-center gap-3 rounded-2xl bg-rose-500 px-6 py-3 font-bold text-white shadow-lg shadow-rose-500/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-rose-400"
          >
            <FiTrash />
            Vider la corbeille
          </button>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <FiFilter className="text-slate-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="bg-transparent text-sm font-semibold text-slate-700 outline-none"
            >
              <option value="all">Tous les éléments</option>
              <option value="location">Locations</option>
              <option value="facture">Factures</option>
            </select>
          </div>
          <div className="relative">
            <FiInbox className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="w-72 rounded-2xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_70px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
            <FiTrash2 className="text-2xl text-slate-700" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">
                Éléments dans la corbeille
              </h2>
              <p className="text-sm text-slate-500">
                Restauration possible pour les locations supprimées.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[1000px] w-full border-separate border-spacing-0">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Type</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Objet</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Lieu</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">
                    Date suppression
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                      Chargement de la corbeille...
                    </td>
                  </tr>
                ) : filteredItems.length > 0 ? (
                  filteredItems.map((item, index) => {
                    const resume = item.resume || {
                      titre: item.id_origine,
                      objet: "N/A",
                      lieu: "N/A",
                      statut: "Supprimé",
                      montant: "0",
                      typeLabel: item.table_origine,
                    };

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100 transition hover:bg-slate-50"
                        style={{
                          animation: `fadeUp 0.5s ease ${index * 0.06}s both`,
                        }}
                      >
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${badgeForType(
                              item.table_origine
                            )}`}
                          >
                            {resume.typeLabel}
                          </span>
                        </td>
                        <td className="px-6 py-5 font-bold text-slate-900">
                          {resume.titre}
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="font-semibold text-slate-900">{resume.objet}</p>
                            <p className="text-xs text-slate-500">
                              {formatCurrency(resume.montant)}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-5">{resume.lieu}</td>
                        <td className="px-6 py-5">
                          <div className="flex items-start gap-2">
                            <FiClock className="mt-1 text-slate-400" />
                            <span>{formatDate(item.date_suppression)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => restoreItem(item.id)}
                              disabled={item.table_origine !== "location"}
                              className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-emerald-600 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                              title={
                                item.table_origine !== "location"
                                  ? "Restauration disponible uniquement pour les locations"
                                  : "Restaurer"
                              }
                            >
                              <FiRotateCcw />
                              Restaurer
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2 text-rose-600 transition hover:bg-rose-100"
                            >
                              <FiTrash2 />
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-14 text-center">
                      <div className="mx-auto max-w-md">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100">
                          <FiTrash2 className="text-3xl text-slate-400" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">
                          La corbeille est vide
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                          Les éléments supprimés apparaîtront ici automatiquement.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}