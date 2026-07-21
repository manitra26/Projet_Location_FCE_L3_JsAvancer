'use client';

import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { FaChartArea, FaCalendarAlt } from 'react-icons/fa';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ActivityData {
  mois: string;
  total: number;
}

export default function ActivityChart() {
  const [data, setData] = useState<ActivityData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/dashboard/activity');
        if (!response.ok) throw new Error('Erreur de chargement');
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error('Erreur ActivityChart:', error);
        setData([
          { mois: 'Jan', total: 0 }, { mois: 'Fév', total: 0 },
          { mois: 'Mar', total: 0 }, { mois: 'Avr', total: 0 },
          { mois: 'Mai', total: 0 }, { mois: 'Juin', total: 0 },
          { mois: 'Juil', total: 0 }, { mois: 'Août', total: 0 },
          { mois: 'Sep', total: 0 }, { mois: 'Oct', total: 0 },
          { mois: 'Nov', total: 0 }, { mois: 'Déc', total: 0 },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalYear = data.reduce((acc, curr) => acc + curr.total, 0);

  const chartData = {
    labels: data.map((item) => item.mois),
    datasets: [
      {
        label: 'Locations',
        data: data.map((item) => item.total),
        borderColor: '#6366f1',
        borderWidth: 3,
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
          gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#6366f1',
        pointBorderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointHoverBackgroundColor: '#6366f1',
        pointHoverBorderColor: '#ffffff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { size: 13, weight: 'bold' as const },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        callbacks: {
          label: function (context: any) {
            return ` 📍 ${context.parsed.y} location${context.parsed.y > 1 ? 's' : ''}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(226, 232, 240, 0.6)' },
        ticks: { stepSize: 1, font: { size: 11, family: 'Inter, sans-serif' }, color: '#64748b' },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, family: 'Inter, sans-serif' }, color: '#64748b' },
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white/80 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <FaChartArea className="text-sm" />
            </span>
            Activité Mensuelle des Locations
          </h3>
          <p className="text-xs text-slate-500 mt-1">Volume des contrats enregistrés par mois</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1.5 border border-slate-200/60">
            <FaCalendarAlt className="text-indigo-500 text-[10px]" />
            Année en cours
          </span>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            Total : {totalYear}
          </span>
        </div>
      </div>

      <div className="h-64 md:h-72">
        {loading ? (
          <div className="h-full w-full bg-slate-100/70 rounded-xl animate-pulse flex items-center justify-center text-slate-400 text-xs font-medium">
            Chargement des données du graphique...
          </div>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>
    </motion.div>
  );
}