'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { 
  FaEdit, 
  FaFileInvoice, 
  FaTrash, 
  FaPlusCircle, 
  FaChartLine,
  FaRocket,
  FaUserPlus,
  FaSlidersH
} from 'react-icons/fa';
import { motion } from 'framer-motion';

interface Action {
  href: Route;
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  bgColor: string;
  textColor: string;
  hoverBorder: string;
}

export default function QuickActions() {
  const actions: Action[] = [
    {
      href: '/locations' as Route,
      icon: <FaEdit />,
      label: 'Gérer les locations',
      sublabel: 'Consulter & modifier',
      bgColor: 'bg-blue-50/80 text-blue-600',
      textColor: 'text-blue-700',
      hoverBorder: 'hover:border-blue-300'
    },
    {
      href: '/locations/new' as Route,
      icon: <FaPlusCircle />,
      label: 'Nouvelle location',
      sublabel: 'Créer un contrat',
      bgColor: 'bg-emerald-50/80 text-emerald-600',
      textColor: 'text-emerald-700',
      hoverBorder: 'hover:border-emerald-300'
    },
    {
      href: '/factures' as Route,
      icon: <FaFileInvoice />,
      label: 'Factures & Paiements',
      sublabel: 'Acomptes & montants',
      bgColor: 'bg-amber-50/80 text-amber-600',
      textColor: 'text-amber-700',
      hoverBorder: 'hover:border-amber-300'
    },
    {
      href: '/rapports' as Route,
      icon: <FaChartLine />,
      label: 'Générer rapport',
      sublabel: 'Export PDF & Bilans',
      bgColor: 'bg-purple-50/80 text-purple-600',
      textColor: 'text-purple-700',
      hoverBorder: 'hover:border-purple-300'
    },
    {
      href: '/corbeille' as Route,
      icon: <FaTrash />,
      label: 'Voir la corbeille',
      sublabel: 'Éléments supprimés',
      bgColor: 'bg-rose-50/80 text-rose-600',
      textColor: 'text-rose-700',
      hoverBorder: 'hover:border-rose-300'
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <FaRocket className="text-sm" />
          </span>
          Actions Rapides
        </h3>
        <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
          {actions.length} raccourcis
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.06 * (index + 1) }}
            whileHover={{ x: 3 }}
          >
            <Link
              href={action.href}
              className={`flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white transition-all duration-200 ${action.hoverBorder} shadow-2xs group`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${action.bgColor} group-hover:scale-110 transition-transform`}>
                  <span className="text-base">{action.icon}</span>
                </div>
                <div>
                  <p className={`text-xs font-bold ${action.textColor} group-hover:text-indigo-900 transition-colors`}>
                    {action.label}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {action.sublabel}
                  </p>
                </div>
              </div>
              <span className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all text-xs font-bold">
                →
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}