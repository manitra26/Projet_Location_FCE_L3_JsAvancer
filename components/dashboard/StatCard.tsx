'use client';

import { ReactNode } from 'react';
import { FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { motion } from 'framer-motion';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  loading?: boolean;
  trend?: string;
  trendUp?: boolean;
  bgColor?: string;
  borderColor?: string;
  iconBg?: string;
  textColor?: string;
  subtext?: string;
}

export default function StatCard({ 
  icon, 
  label, 
  value, 
  loading = false, 
  trend,
  trendUp = true,
  bgColor = 'from-blue-500/5 to-indigo-500/5',
  borderColor = 'border-slate-200/80',
  iconBg = 'bg-blue-500 text-white',
  textColor = 'text-slate-900',
  subtext
}: StatCardProps) {
  return (
    <motion.div 
      className={`
        relative overflow-hidden bg-white/80 backdrop-blur-xl rounded-2xl p-5 
        border ${borderColor} shadow-sm hover:shadow-xl hover:border-indigo-200
        transition-all duration-300 group
      `}
      whileHover={{ y: -4, scale: 1.01 }}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Subtle Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${bgColor} opacity-60 group-hover:opacity-100 transition-opacity`}></div>
      
      {/* Decorative Glow */}
      <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-indigo-500/5 blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>

      <div className="relative z-10 flex flex-col justify-between h-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl shadow-sm shadow-indigo-500/10 ${iconBg} transition-transform group-hover:scale-110`}>
              {icon}
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
          </div>

          {!loading && trend && (
            <motion.div 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                trendUp 
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200/60' 
                  : 'text-rose-700 bg-rose-50 border-rose-200/60'
              }`}
            >
              {trendUp ? <FaArrowUp size={9} /> : <FaArrowDown size={9} />}
              {trend}
            </motion.div>
          )}
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="h-9 w-28 bg-slate-200 rounded-lg animate-pulse"></div>
          ) : (
            <div className="flex items-baseline justify-between">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.05 }}
                className={`text-3xl font-extrabold tracking-tight ${textColor}`}
              >
                {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
              </motion.div>
            </div>
          )}

          {subtext && !loading && (
            <p className="mt-1 text-xs text-slate-500 font-medium truncate">{subtext}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}