// components/common/Sidebar.tsx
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
  FiChevronLeft,
  FiChevronRight,
  FiUser,
  FiUserCheck,
  FiDollarSign,
  FiTrendingUp,
} from "react-icons/fi";
import { useState, useEffect } from "react";

interface SidebarItem {
  name: string;
  href: Route;
  icon: React.ReactNode;
  badge?: number;
  isTrash?: boolean;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [corbeilleCount, setCorbeilleCount] = useState(0);

  useEffect(() => {
    const fetchCorbeilleCount = async () => {
      try {
        const response = await fetch('/api/corbeille/count');
        const data = await response.json();
        setCorbeilleCount(data.count || 0);
      } catch (error) {
        console.error('Erreur lors du chargement du nombre d\'éléments dans la corbeille:', error);
      }
    };
    fetchCorbeilleCount();
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const sidebarItems: SidebarItem[] = [
    { name: "Dashboard", href: "/", icon: <FiHome /> },
    { name: "Locations", href: "/locations", icon: <FiMapPin /> },
    { name: "Bailleurs", href: "/bailleurs", icon: <FiUser /> },
    { name: "Preneurs", href: "/preneurs", icon: <FiUserCheck /> },
    { name: "Factures", href: "/factures", icon: <FiDollarSign /> },
    { name: "Rapports", href: "/rapports", icon: <FiTrendingUp /> },
    { name: "Paramètres", href: "/parametres", icon: <FiSettings /> },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 lg:hidden bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all duration-300 hover:scale-105"
      >
        {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-screen 
          bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900
          text-white shadow-2xl shadow-indigo-950/30
          transition-all duration-300 z-40
          border-r border-white/5
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${isCollapsed ? "w-20" : "w-64"}
        `}
      >
        {/* Header avec bouton collapse */}
        <div className="relative p-4 border-b border-white/5">
          <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="text-white font-bold text-sm">FCE</span>
              </div>
              {!isCollapsed && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse"></div>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1">
                <h1 className="font-bold text-sm tracking-tight">Fianarantsoa</h1>
                <p className="text-[10px] text-indigo-300/60 font-medium">Côte-Est</p>
              </div>
            )}
          </div>

          {/* Bouton collapse (desktop) */}
          <button
            onClick={toggleCollapse}
            className={`
              absolute -right-3 top-1/2 -translate-y-1/2
              w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700
              border border-white/10 shadow-lg
              flex items-center justify-center
              transition-all duration-300 hover:scale-110
              hidden lg:flex
            `}
          >
            {isCollapsed ? (
              <FiChevronRight className="text-white/60 text-[10px]" />
            ) : (
              <FiChevronLeft className="text-white/60 text-[10px]" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className={`flex-1 ${isCollapsed ? "px-3 py-6" : "px-4 py-6"}`}>
          {!isCollapsed && (
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400/60 mb-4 px-3">
              Menu Principal
            </h3>
          )}
          <ul className={`space-y-1.5 ${isCollapsed ? "flex flex-col items-center" : ""}`}>
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href} className="w-full">
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`
                      group relative flex items-center gap-3 px-3 py-2.5 rounded-xl
                      transition-all duration-200
                      ${isActive 
                        ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-white shadow-lg shadow-indigo-500/10" 
                        : "text-indigo-200/60 hover:text-white hover:bg-white/5"
                      }
                      ${isCollapsed ? "justify-center" : ""}
                    `}
                    title={isCollapsed ? item.name : ""}
                  >
                    {/* Indicateur de page active */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-indigo-400 to-purple-400 rounded-r-full"></span>
                    )}
                    
                    <span className={`
                      text-lg flex-shrink-0 transition-all duration-200
                      ${isActive ? "text-indigo-400" : "text-indigo-400/40 group-hover:text-indigo-300"}
                      ${isCollapsed ? "text-xl" : ""}
                    `}>
                      {item.icon}
                    </span>
                    
                    {!isCollapsed && (
                      <span className={`
                        flex-1 text-sm font-medium truncate
                        ${isActive ? "text-white" : ""}
                      `}>
                        {item.name}
                      </span>
                    )}
                    
                    {isCollapsed && (
                      <span className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-xl border border-white/10">
                        {item.name}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Corbeille */}
        <div className={`border-t border-white/5 ${isCollapsed ? "p-3" : "p-4"}`}>
          <Link
            href="/corbeille"
            className={`
              group relative flex items-center gap-3 px-3 py-2.5 rounded-xl
              transition-all duration-200
              ${pathname === "/corbeille"
                ? "bg-gradient-to-r from-red-500/20 to-rose-500/20 text-white shadow-lg shadow-red-500/10"
                : "text-red-400/60 hover:text-red-300 hover:bg-red-500/10"
              }
              ${isCollapsed ? "justify-center" : ""}
            `}
            onClick={() => setIsOpen(false)}
            title={isCollapsed ? "Corbeille" : ""}
          >
            {pathname === "/corbeille" && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-red-400 to-rose-400 rounded-r-full"></span>
            )}
            
            <FiTrash2 className={`
              text-lg flex-shrink-0 transition-all duration-200
              ${pathname === "/corbeille" ? "text-red-400" : "text-red-400/40 group-hover:text-red-300"}
              ${isCollapsed ? "text-xl" : ""}
            `} />
            
            {!isCollapsed && (
              <span className={`
                flex-1 text-sm font-medium truncate
                ${pathname === "/corbeille" ? "text-white" : ""}
              `}>
                Corbeille
              </span>
            )}
            
            {corbeilleCount > 0 && (
              <span className={`
                bg-gradient-to-r from-red-500 to-rose-500 text-white text-[10px] font-bold rounded-full px-2.5 py-0.5 min-w-[20px] text-center shadow-lg shadow-red-500/25
                ${isCollapsed ? "absolute -top-1 -right-1" : ""}
              `}>
                {corbeilleCount}
              </span>
            )}

            {isCollapsed && (
              <span className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-xl border border-white/10">
                Corbeille
                {corbeilleCount > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                    {corbeilleCount}
                  </span>
                )}
              </span>
            )}
          </Link>
        </div>

        {/* Pied de sidebar avec statut */}
        <div className={`border-t border-white/5 ${isCollapsed ? "p-3" : "p-4"}`}>
          <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
            <div className="relative flex-shrink-0">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2 h-2 bg-emerald-400 rounded-full animate-ping opacity-75"></div>
            </div>
            {!isCollapsed && (
              <div className="flex-1">
                <p className="text-[10px] text-indigo-300/40 font-medium">
                  Système opérationnel
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Dégradés de fond décoratifs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"></div>
        </div>
      </aside>
    </>
  );
}