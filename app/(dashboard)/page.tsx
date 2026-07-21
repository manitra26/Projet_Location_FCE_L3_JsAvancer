'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiMapPin, 
  FiUsers, 
  FiFileText, 
  FiUserCheck,
  FiCalendar,
  FiActivity,
  FiTrendingUp,
  FiArrowUpRight
} from 'react-icons/fi';
import StatCard from '@/components/dashboard/StatCard';
import ActivityChart from '@/components/dashboard/ActivityChart';
import RecentLocations from '@/components/dashboard/RecentLocations';
import QuickActions from '@/components/dashboard/QuickActions';
import FinancialOverview from '@/components/dashboard/FinancialOverview';

interface StatsData {
  locations: number;
  preneurs: number;
  bailleurs: number;
  factures: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<StatsData>({
    locations: 0,
    preneurs: 0,
    bailleurs: 0,
    factures: 0,
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        if (!response.ok) throw new Error('Erreur de chargement');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Erreur stats dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const todayFormatted = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Hero Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/20 border border-white/10"
      >
        {/* Glow Spheres Background */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 rounded-full bg-purple-500/15 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-indigo-300 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              FCE Fianarantsoa • Système En Ligne
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Akory Leka<span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent"></span> 👋
            </h1>

            <p className="text-sm text-indigo-200/80 max-w-xl">
              Bienvenue sur votre tableau de bord. Retrouvez la vue d'ensemble des contrats de location, preneurs et mouvements financiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2 text-xs font-medium">
              <FiCalendar className="text-indigo-400 text-sm" />
              <span className="capitalize">{todayFormatted}</span>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-indigo-600/60 backdrop-blur-md border border-indigo-400/30 flex items-center gap-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30">
              <FiActivity className="text-emerald-400 text-sm animate-spin" style={{ animationDuration: '4s' }} />
              Activités à jour
            </div>
          </div>
        </div>
      </motion.div>

      {/* Top Stats Grid */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <StatCard
          icon={<FiMapPin className="text-lg" />}
          label="Locations Actives"
          value={stats.locations}
          loading={loading}
          trend="+12% ce mois"
          trendUp={true}
          bgColor="from-blue-500/10 to-indigo-500/5"
          borderColor="border-blue-100"
          iconBg="bg-gradient-to-br from-blue-500 to-indigo-600 text-white"
          subtext="Contrats actuellement enregistrés"
        />

        <StatCard
          icon={<FiUsers className="text-lg" />}
          label="Preneurs Enregistrés"
          value={stats.preneurs}
          loading={loading}
          trend="+5%"
          trendUp={true}
          bgColor="from-purple-500/10 to-pink-500/5"
          borderColor="border-purple-100"
          iconBg="bg-gradient-to-br from-purple-500 to-indigo-600 text-white"
          subtext="Clients & organisations"
        />

        <StatCard
          icon={<FiUserCheck className="text-lg" />}
          label="Bailleurs Enregistrés"
          value={stats.bailleurs}
          loading={loading}
          trend="Stable"
          trendUp={true}
          bgColor="from-emerald-500/10 to-teal-500/5"
          borderColor="border-emerald-100"
          iconBg="bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
          subtext="Propriétaires de structures"
        />

        <StatCard
          icon={<FiFileText className="text-lg" />}
          label="Factures Générées"
          value={stats.factures}
          loading={loading}
          trend="+8%"
          trendUp={true}
          bgColor="from-amber-500/10 to-orange-500/5"
          borderColor="border-amber-100"
          iconBg="bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          subtext={`Total: ${stats.totalAmount ? stats.totalAmount.toLocaleString('fr-FR') : '0'} Ar`}
        />
      </motion.div>

      {/* Main 2-Column Dashboard Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (65% width) - Charts & Tables */}
        <div className="lg:col-span-2 space-y-6">
          <ActivityChart />
          <RecentLocations />
        </div>

        {/* Right Column (35% width) - Quick Actions & Financials */}
        <div className="space-y-6">
          <QuickActions />
          <FinancialOverview 
            totalAmount={stats.totalAmount}
            paidAmount={stats.paidAmount}
            pendingAmount={stats.pendingAmount}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
