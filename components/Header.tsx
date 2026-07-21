"use client";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-30">
      <div className="px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-black text-sm tracking-wider">
            FCE
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              FCE Fianarantsoa
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Fianarantsoa Côte-Est
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
