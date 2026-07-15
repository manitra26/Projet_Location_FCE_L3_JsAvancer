"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiMapPin,
  FiUsers,
  FiFileText,
  FiBarChart2,
  FiSettings,
  FiTrash2,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useState } from "react";

interface SidebarItem {
  name: string;
  href: Route;
  icon: React.ReactNode;
  badge?: number;
}

const sidebarItems: SidebarItem[] = [
  { name: "Dashboard", href: "/", icon: <FiHome /> },
  { name: "Locations", href: "/locations", icon: <FiMapPin /> },
  { name: "Bailleurs", href: "/bailleurs", icon: <FiUsers /> },
  { name: "Preneurs", href: "/preneurs", icon: <FiUsers /> },
  { name: "Factures", href: "/factures", icon: <FiFileText /> },
  { name: "Rapports", href: "/rapports", icon: <FiBarChart2 /> },
  { name: "Paramètres", href: "/parametres", icon: <FiSettings /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="fixed top-6 left-6 z-50 lg:hidden bg-blue-600 text-white p-2 rounded-lg"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-blue-900 to-blue-800 text-white shadow-lg transition-transform duration-300 z-40 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-blue-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-900 font-bold text-sm">FCE</span>
            </div>
            <div>
              <h1 className="font-bold text-sm">Fianarantsoa</h1>
              <p className="text-xs text-blue-200">Côte-Est</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-6">
          <h3 className="text-xs font-semibold uppercase text-blue-300 mb-6">
            Menu Principal
          </h3>
          <ul className="space-y-3">
            {sidebarItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                    pathname === item.href
                      ? "bg-blue-600 text-white"
                      : "text-blue-100 hover:bg-blue-700"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-sm font-medium">{item.name}</span>
                  {item.badge && (
                    <span className="ml-auto bg-red-500 text-white rounded-full px-2 py-0.5 text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Corbeille */}
        <div className="border-t border-blue-700 p-6">
          <Link
            href="/corbeille"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
              pathname === "/corbeille"
                ? "bg-red-600 text-white"
                : "text-red-300 hover:bg-red-700/20"
            }`}
            onClick={() => setIsOpen(false)}
          >
            <FiTrash2 className="text-lg" />
            <span className="text-sm font-medium">Corbeille</span>
            <span className="ml-auto bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
              1
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}
