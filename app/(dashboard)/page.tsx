"use client";

import { FiMapPin, FiUsers, FiFileText } from "react-icons/fi";
import StatCard from "@/components/StatCard";
import QuickActions from "@/components/QuickActions";

export default function Dashboard() {
  return (
    <div className="p-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 text-sm mt-2">Tableau de Bord</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Locations actives"
          value={4}
          icon={<FiMapPin size={32} />}
          bgColor="bg-blue-50"
          textColor="text-blue-600"
        />
        <StatCard
          title="Preneurs enregistrés"
          value={4}
          icon={<FiUsers size={32} />}
          bgColor="bg-purple-50"
          textColor="text-purple-600"
        />
        <StatCard
          title="Bailleurs enregistrés"
          value={1}
          icon={<FiUsers size={32} />}
          bgColor="bg-green-50"
          textColor="text-green-600"
        />
        <StatCard
          title="Factures générées"
          value={2}
          icon={<FiFileText size={32} />}
          bgColor="bg-orange-50"
          textColor="text-orange-600"
        />
      </div>

      {/* Quick Actions */}
      <QuickActions />
    </div>
  );
}
