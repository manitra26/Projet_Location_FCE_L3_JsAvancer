'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { motion } from 'framer-motion';
import { FaEye, FaBuilding, FaUser, FaArrowRight, FaTag, FaCalendarAlt } from 'react-icons/fa';

interface Location {
  Id_loc: string;
  Type: string;
  Objet: string;
  Place: string;
  Date_deb: string;
  Montant: number;
  Statut: string;
  Nom_org?: string;
  Representant_pre?: string;
  Nom_struct?: string;
}

export default function RecentLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch('/api/dashboard/recent');
        if (!response.ok) throw new Error('Erreur de chargement');
        const data = await response.json();
        setLocations(data);
      } catch (error) {
        console.error('Erreur RecentLocations:', error);
        setLocations([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLocations();
  }, []);

  const getStatusBadge = (status: string) => {
    const s = status ? status.toLowerCase() : '';
    if (s.includes('pay') || s.includes('réglé')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Payé
        </span>
      );
    }
    if (s.includes('attente') || s.includes('cours')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          En attente
        </span>
      );
    }
    if (s.includes('impay') || s.includes('retard')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          Impayé
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
        {status || 'Actif'}
      </span>
    );
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <FaBuilding className="text-sm" />
            </span>
            Locations & Contrats Récents
          </h3>
          <p className="text-xs text-slate-500 mt-1">Dernières transactions enregistrées</p>
        </div>

        <Link
          href={"/locations" as Route}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all group"
        >
          Voir tout
          <FaArrowRight className="text-[10px] group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 bg-slate-100/70 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : locations.length === 0 ? (
        <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
          <FaBuilding className="text-3xl text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-600">Aucune location récente</p>
          <p className="text-xs text-slate-400 mt-1">Les nouvelles locations apparaîtront ici.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-separate border-spacing-y-2">
            <thead>
              <tr className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="px-3 pb-2">RÉFÉRANCE</th>
                <th className="px-3 pb-2">TYPE & OBJET</th>
                <th className="px-3 pb-2">PRENEUR</th>
                <th className="px-3 pb-2">STATUT</th>
                <th className="px-3 pb-2 text-right">MONTANT</th>
                <th className="px-3 pb-2 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {locations.map((loc, idx) => (
                <motion.tr
                  key={loc.Id_loc}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * (idx + 1) }}
                  className="bg-slate-50/60 hover:bg-indigo-50/40 rounded-xl transition-colors group"
                >
                  <td className="px-3 py-3 rounded-l-xl font-mono font-bold text-indigo-950">
                    <span className="px-2 py-1 bg-white border border-indigo-100 rounded-lg text-[11px]">
                      {loc.Id_loc}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <FaTag className="text-indigo-400 text-[10px]" />
                      {loc.Type || 'Standard'}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                      {loc.Objet || loc.Place || 'N/A'}
                    </p>
                  </td>

                  <td className="px-3 py-3">
                    <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <FaUser className="text-slate-400 text-[10px]" />
                      <span className="truncate max-w-[120px]">
                        {loc.Nom_org || loc.Representant_pre || 'Client Anonyme'}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3">{getStatusBadge(loc.Statut)}</td>

                  <td className="px-3 py-3 text-right font-extrabold text-slate-900 text-xs">
                    {loc.Montant ? `${loc.Montant.toLocaleString('fr-FR')} Ar` : '0 Ar'}
                  </td>

                  <td className="px-3 py-3 text-right rounded-r-xl">
                    <Link
                      href={`/locations/contrat/${encodeURIComponent(loc.Id_loc)}` as Route}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-white hover:bg-indigo-50 border border-slate-200/80 px-2.5 py-1 rounded-lg transition-all shadow-2xs"
                    >
                      <FaEye size={12} />
                      Voir
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}