'use client';

import { motion } from 'framer-motion';
import { FaWallet, FaCheckCircle, FaClock, FaCoins } from 'react-icons/fa';

interface FinancialOverviewProps {
  totalAmount?: number;
  paidAmount?: number;
  pendingAmount?: number;
  loading?: boolean;
}

export default function FinancialOverview({
  totalAmount = 0,
  paidAmount = 0,
  pendingAmount = 0,
  loading = false,
}: FinancialOverviewProps) {
  const calculatedTotal = totalAmount || (paidAmount + pendingAmount) || 1;
  const paidPercent = Math.min(Math.round((paidAmount / calculatedTotal) * 100), 100);
  const pendingPercent = Math.min(100 - paidPercent, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <FaWallet className="text-sm" />
            </span>
            Aperçu Financier
          </h3>
          <p className="text-xs text-slate-500 mt-1">Bilan des paiements et avances</p>
        </div>
        <span className="p-2 rounded-xl bg-slate-100 text-slate-600">
          <FaCoins className="text-amber-500 text-xs" />
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-6 bg-slate-100 rounded animate-pulse"></div>
          <div className="h-4 bg-slate-100 rounded animate-pulse"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Main Progress Bar */}
          <div>
            <div className="flex justify-between items-center text-xs mb-2 font-semibold">
              <span className="text-slate-600">Taux d'encaissement</span>
              <span className="text-emerald-600 font-bold">{paidPercent}%</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex p-0.5 border border-slate-200/40">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${paidPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              ></motion.div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pendingPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                className="h-full bg-amber-400 rounded-full ml-0.5"
              ></motion.div>
            </div>
          </div>

          {/* Cards detail */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                <FaCheckCircle className="text-emerald-500" />
                Encaissé / Avances
              </div>
              <p className="text-sm font-extrabold text-slate-900 mt-1">
                {paidAmount.toLocaleString('fr-FR')} Ar
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
                <FaClock className="text-amber-500" />
                Reste à Payé
              </div>
              <p className="text-sm font-extrabold text-slate-900 mt-1">
                {pendingAmount.toLocaleString('fr-FR')} Ar
              </p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
