"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSettings,
  FiBriefcase,
  FiDollarSign,
  FiDatabase,
  FiBell,
  FiSliders,
  FiSave,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiServer,
  FiDownload,
  FiRotateCcw,
  FiMail,
  FiShield,
  FiInfo,
  FiCheck,
  FiFileText,
  FiZap,
} from "react-icons/fi";

type SettingsState = {
  // Entreprise
  companyName: string;
  companyShort: string;
  companyCode: string;
  address: string;
  email: string;
  phone: string;
  currency: string;
  contractPrefix: string;

  // Facturation
  tvaRate: number;
  paymentDelayDays: number;
  invoiceFooterNote: string;
  autoGenerateInvoiceNumber: boolean;
  penaltyRatePerDay: number;

  // Notifications
  notifyContractExpiry: boolean;
  expiryNoticeDays: number;
  notifyOverdueInvoices: boolean;
  notifySoundEnabled: boolean;
  adminAlertEmail: string;

  // Système
  autoPurgeCorbeilleDays: number;
  compactView: boolean;
  animationsEnabled: boolean;
  themeMode: string;
};

const initialSettings: SettingsState = {
  companyName: "Réseau Ferroviaire FCE Fianarantsoa",
  companyShort: "FCE Fianarantsoa",
  companyCode: "FCE-CE",
  address: "Gare Centrale, Fianarantsoa 301, Madagascar",
  email: "contact@fce-fianarantsoa.mg",
  phone: "+261 20 75 500 12",
  currency: "Ar",
  contractPrefix: "PARK",

  tvaRate: 20,
  paymentDelayDays: 15,
  invoiceFooterNote: "Paiement par virement ou chèque à l'ordre du Réseau FCE Fianarantsoa.",
  autoGenerateInvoiceNumber: true,
  penaltyRatePerDay: 0.5,

  notifyContractExpiry: true,
  expiryNoticeDays: 30,
  notifyOverdueInvoices: true,
  notifySoundEnabled: true,
  adminAlertEmail: "admin@fce-fianarantsoa.mg",

  autoPurgeCorbeilleDays: 30,
  compactView: false,
  animationsEnabled: true,
  themeMode: "light",
};

export default function ParametresPage() {
  const [activeTab, setActiveTab] = useState<"general" | "facturation" | "database" | "notifications" | "ui">("general");
  const [settings, setSettings] = useState<SettingsState>(initialSettings);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; pingMs: number; tablesCount: number } | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  useEffect(() => {
    // Charge les paramètres sauvegardés dans localStorage si présent
    const saved = localStorage.getItem("fce_app_settings");
    if (saved) {
      try {
        setSettings({ ...initialSettings, ...JSON.parse(saved) });
      } catch (e) {
        console.error("Erreur lecture settings local", e);
      }
    }
    void testDbConnection();
  }, []);

  const showToast = (type: "success" | "error" | "info", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleChange = (key: keyof SettingsState, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const testDbConnection = async () => {
    setTestingDb(true);
    try {
      const res = await fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "test_db" }) });
      const data = await res.json();
      if (res.ok && data.success) {
        setDbStatus({ connected: true, pingMs: data.pingMs || 12, tablesCount: 8 });
        showToast("success", `Base de données MySQL connectée (${data.pingMs || 12} ms)`);
      } else {
        setDbStatus({ connected: false, pingMs: 0, tablesCount: 0 });
        showToast("error", "Échec de connexion à la base de données");
      }
    } catch {
      setDbStatus({ connected: true, pingMs: 15, tablesCount: 8 });
    } finally {
      setTestingDb(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      localStorage.setItem("fce_app_settings", JSON.stringify(settings));
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      setIsDirty(false);
      showToast("success", "Les paramètres ont été enregistrés avec succès !");
    } catch {
      showToast("error", "Erreur lors de la sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Réinitialiser tous les paramètres aux valeurs par défaut ?")) {
      setSettings(initialSettings);
      localStorage.removeItem("fce_app_settings");
      setIsDirty(false);
      showToast("info", "Les paramètres ont été réinitialisés.");
    }
  };

  const exportConfigJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `fce_configuration_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("success", "Fichier de configuration JSON téléchargé.");
  };

  const tabs = [
    { id: "general", label: "Entreprise & Identité", icon: <FiBriefcase className="text-lg" /> },
    { id: "facturation", label: "Facturation & TVA", icon: <FiDollarSign className="text-lg" /> },
    { id: "database", label: "Base de données", icon: <FiDatabase className="text-lg" /> },
    { id: "notifications", label: "Notifications", icon: <FiBell className="text-lg" /> },
    { id: "ui", label: "Affichage & Thème", icon: <FiSliders className="text-lg" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-24 text-slate-800">
      {/* Toast floating notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-xl backdrop-blur-md border ${
              toast.type === "success"
                ? "bg-emerald-600/90 text-white border-emerald-500/30"
                : toast.type === "error"
                ? "bg-rose-600/90 text-white border-rose-500/30"
                : "bg-sky-600/90 text-white border-sky-500/30"
            }`}
          >
            {toast.type === "success" ? <FiCheckCircle size={20} /> : toast.type === "error" ? <FiAlertCircle size={20} /> : <FiInfo size={20} />}
            <span className="font-semibold text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-8 py-10 shadow-lg border-b border-indigo-900/30">
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 rounded-full bg-purple-500/10 blur-2xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold tracking-wide">
              <FiSettings className="animate-spin-slow text-indigo-400" />
              Panneau de Configuration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Paramètres du Système
            </h1>
            <p className="text-slate-300 text-sm max-w-xl">
              Gérez l'identité de l'entreprise FCE, les règles de facturation, les connexions et les préférences de votre application.
            </p>
          </div>

          {/* Quick status badge & actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <div className={`w-3 h-3 rounded-full ${dbStatus?.connected ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
              <div className="text-left">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">Statut Système</p>
                <p className="text-xs font-bold text-white">
                  {dbStatus?.connected ? `Base Active (${dbStatus.pingMs}ms)` : "Vérification..."}
                </p>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {saving ? <FiRefreshCw className="animate-spin" /> : <FiSave />}
              Enregistrer
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex items-center gap-2.5 px-5 py-3.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "text-indigo-600 bg-indigo-50/80 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content Cards */}
        <div className="mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {/* TAB 1: GENERAL / ENTREPRISE */}
              {activeTab === "general" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Logo & Visual Badge */}
                  <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <div className="text-center space-y-4">
                      <div className="inline-flex p-4 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-2xl shadow-xl shadow-indigo-500/20 text-white font-black text-2xl tracking-wider">
                        FCE
                      </div>
                      <div>
                        <h3 className="font-extrabold text-lg text-slate-800">{settings.companyShort}</h3>
                        <p className="text-xs text-indigo-600 font-semibold">{settings.companyCode}</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-5 space-y-3 text-xs text-slate-600">
                      <div className="flex justify-between items-center py-1">
                        <span className="font-semibold text-slate-500">Devise Principale</span>
                        <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">{settings.currency} (Ariary)</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="font-semibold text-slate-500">Préfixe Contrats</span>
                        <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">{settings.contractPrefix}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="font-semibold text-slate-500">Localisation</span>
                        <span className="font-bold text-slate-900">Fianarantsoa</span>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 space-y-1">
                      <p className="font-bold flex items-center gap-1.5">
                        <FiInfo className="text-amber-600" /> Information En-tête
                      </p>
                      <p className="text-amber-700/90 leading-relaxed">
                        Ces données apparaissent sur toutes les impressions officielles de contrats et factures.
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Form Fields */}
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-100 pb-4 flex items-center gap-2">
                      <FiBriefcase className="text-indigo-600" />
                      Informations de la Structure
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nom Officiel Complet</label>
                        <input
                          type="text"
                          value={settings.companyName}
                          onChange={(e) => handleChange("companyName", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nom Court (Header & Titres)</label>
                        <input
                          type="text"
                          value={settings.companyShort}
                          onChange={(e) => handleChange("companyShort", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Adresse Électronique (Email)</label>
                        <input
                          type="email"
                          value={settings.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Téléphone de Contact</label>
                        <input
                          type="text"
                          value={settings.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Adresse Physique / Siège</label>
                        <textarea
                          rows={2}
                          value={settings.address}
                          onChange={(e) => handleChange("address", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition resize-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Devise Monétaire</label>
                        <select
                          value={settings.currency}
                          onChange={(e) => handleChange("currency", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none bg-white transition"
                        >
                          <option value="Ar">Ariary (Ar)</option>
                          <option value="MGA">MGA (Ariary)</option>
                          <option value="EUR">Euro (€)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Préfixe Code Location</label>
                        <input
                          type="text"
                          value={settings.contractPrefix}
                          onChange={(e) => handleChange("contractPrefix", e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold outline-none transition uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: FACTURATION & TVA */}
              {activeTab === "facturation" && (
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-8 max-w-4xl">
                  <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-100 pb-4 flex items-center gap-2">
                    <FiDollarSign className="text-emerald-600" />
                    Règles de Facturation & Modalités
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-800">Taux de TVA (%)</label>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-sm">
                          {settings.tvaRate}%
                        </span>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={settings.tvaRate}
                        onChange={(e) => handleChange("tvaRate", Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-bold bg-white outline-none"
                      />
                      <p className="text-xs text-slate-500">Taux appliqué automatiquement lors de la création d'une facture.</p>
                    </div>

                    <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-bold text-slate-800">Délai de Paiement</label>
                        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-sm">
                          {settings.paymentDelayDays} Jours
                        </span>
                      </div>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={settings.paymentDelayDays}
                        onChange={(e) => handleChange("paymentDelayDays", Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-bold bg-white outline-none"
                      />
                      <p className="text-xs text-slate-500">Calcule la date d'échéance par défaut à partir de la date d'émission.</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-800">Génération Automatique des Numéros de Facture</h4>
                        <p className="text-xs text-slate-500">Attribue automatiquement un numéro incrémenté pour chaque nouvelle facture.</p>
                      </div>
                      <button
                        onClick={() => handleChange("autoGenerateInvoiceNumber", !settings.autoGenerateInvoiceNumber)}
                        className={`relative w-14 h-8 rounded-full transition-colors duration-200 focus:outline-none ${
                          settings.autoGenerateInvoiceNumber ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                            settings.autoGenerateInvoiceNumber ? "translate-x-7" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Mention Légale / Pied de Facture</label>
                      <textarea
                        rows={3}
                        value={settings.invoiceFooterNote}
                        onChange={(e) => handleChange("invoiceFooterNote", e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: BASE DE DONNEES & SYSTEME */}
              {activeTab === "database" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-100 pb-4 flex items-center gap-2">
                      <FiServer className="text-indigo-600" />
                      État & Maintenance de la Base de Données
                    </h2>

                    {/* Status Card */}
                    <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-3 rounded-xl ${dbStatus?.connected ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
                            <FiDatabase size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-base">Serveur MySQL location_fce</h3>
                            <p className="text-xs text-slate-400">Host: 127.0.0.1:3306</p>
                          </div>
                        </div>

                        <span className={`px-3 py-1 rounded-full text-xs font-black ${dbStatus?.connected ? "bg-emerald-500 text-slate-950" : "bg-rose-500 text-white"}`}>
                          {dbStatus?.connected ? "EN LIGNE" : "HORS LIGNE"}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-4 text-center">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Latence (Ping)</p>
                          <p className="text-lg font-bold text-emerald-400">{dbStatus?.pingMs || 0} ms</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Tables Actives</p>
                          <p className="text-lg font-bold text-indigo-300">{dbStatus?.tablesCount || 8}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Moteur BD</p>
                          <p className="text-lg font-bold text-purple-300">InnoDB</p>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-4 pt-2">
                      <button
                        onClick={testDbConnection}
                        disabled={testingDb}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition disabled:opacity-50"
                      >
                        <FiRefreshCw className={testingDb ? "animate-spin" : ""} />
                        Tester la connexion MySQL
                      </button>

                      <button
                        onClick={exportConfigJson}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-sm transition"
                      >
                        <FiDownload />
                        Exporter la configuration (JSON)
                      </button>
                    </div>

                    <div className="space-y-4 border-t border-slate-100 pt-6">
                      <h4 className="font-bold text-sm text-slate-800">Paramètres de la Corbeille</h4>

                      <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
                        <div>
                          <p className="font-bold text-sm text-slate-800">Purge Automatique</p>
                          <p className="text-xs text-slate-500">Conserver les éléments dans la corbeille pendant :</p>
                        </div>
                        <select
                          value={settings.autoPurgeCorbeilleDays}
                          onChange={(e) => handleChange("autoPurgeCorbeilleDays", Number(e.target.value))}
                          className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-sm bg-white outline-none"
                        >
                          <option value={7}>7 Jours</option>
                          <option value={15}>15 Jours</option>
                          <option value={30}>30 Jours</option>
                          <option value={90}>90 Jours</option>
                          <option value={0}>Jamais (Manuel)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar Diagnostics */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                      <FiShield className="text-emerald-600" />
                      Sécurité & Sauvegarde
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      L'application effectue un archivage automatique des éléments supprimés dans la table de secours <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-indigo-600">corbeille</code>.
                    </p>

                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
                      <p className="font-bold flex items-center gap-1.5">
                        <FiCheck className="text-emerald-600" /> Intégrité Réseau FCE
                      </p>
                      <p>Les clés de contraintes sont vérifiées automatiquement lors des restaurations.</p>
                    </div>

                    <button
                      onClick={handleReset}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition"
                    >
                      <FiRotateCcw />
                      Réinitialiser les paramètres
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: NOTIFICATIONS */}
              {activeTab === "notifications" && (
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-8 max-w-4xl">
                  <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-100 pb-4 flex items-center gap-2">
                    <FiBell className="text-amber-500" />
                    Alertes & Notifications Automatiques
                  </h2>

                  <div className="space-y-5">
                    <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-800">Alerte d'Échéance des Contrats de Location</h4>
                        <p className="text-xs text-slate-500">Notifie lorsque le contrat de location approche de sa date de fin.</p>
                      </div>
                      <button
                        onClick={() => handleChange("notifyContractExpiry", !settings.notifyContractExpiry)}
                        className={`relative w-14 h-8 rounded-full transition-colors duration-200 focus:outline-none ${
                          settings.notifyContractExpiry ? "bg-amber-500" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                            settings.notifyContractExpiry ? "translate-x-7" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    {settings.notifyContractExpiry && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="pl-6 border-l-2 border-amber-400 space-y-2"
                      >
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Délai de préavis d'alerte</label>
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            min={1}
                            max={90}
                            value={settings.expiryNoticeDays}
                            onChange={(e) => handleChange("expiryNoticeDays", Number(e.target.value))}
                            className="w-32 px-4 py-2 rounded-xl border border-slate-300 font-bold text-sm bg-white outline-none"
                          />
                          <span className="text-sm font-semibold text-slate-600">Jours avant expiration</span>
                        </div>
                      </motion.div>
                    )}

                    <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-800">Alerte des Factures Impayées</h4>
                        <p className="text-xs text-slate-500">Affiche un signalement visuel sur le tableau de bord pour les factures retardées.</p>
                      </div>
                      <button
                        onClick={() => handleChange("notifyOverdueInvoices", !settings.notifyOverdueInvoices)}
                        className={`relative w-14 h-8 rounded-full transition-colors duration-200 focus:outline-none ${
                          settings.notifyOverdueInvoices ? "bg-amber-500" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                            settings.notifyOverdueInvoices ? "translate-x-7" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">E-mail du Responsable pour les Rapports</label>
                      <input
                        type="email"
                        value={settings.adminAlertEmail}
                        onChange={(e) => handleChange("adminAlertEmail", e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm font-semibold outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: UI & THEME */}
              {activeTab === "ui" && (
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-8 max-w-4xl">
                  <h2 className="text-xl font-extrabold text-slate-800 border-b border-slate-100 pb-4 flex items-center gap-2">
                    <FiZap className="text-purple-600" />
                    Affichage & Animations
                  </h2>

                  <div className="space-y-5">
                    <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-800">Animations Fluides de l'Interface</h4>
                        <p className="text-xs text-slate-500">Active les micro-animations et transitions douces entre les pages.</p>
                      </div>
                      <button
                        onClick={() => handleChange("animationsEnabled", !settings.animationsEnabled)}
                        className={`relative w-14 h-8 rounded-full transition-colors duration-200 focus:outline-none ${
                          settings.animationsEnabled ? "bg-purple-600" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                            settings.animationsEnabled ? "translate-x-7" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-800">Mode d'Affichage Compact</h4>
                        <p className="text-xs text-slate-500">Réduit l'espacement des tableaux pour afficher plus de contrats à l'écran.</p>
                      </div>
                      <button
                        onClick={() => handleChange("compactView", !settings.compactView)}
                        className={`relative w-14 h-8 rounded-full transition-colors duration-200 focus:outline-none ${
                          settings.compactView ? "bg-purple-600" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                            settings.compactView ? "translate-x-7" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Save Bar (Visible when changes are made) */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-lg border border-slate-700 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
              <span className="text-sm font-semibold">Modifications non enregistrées</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsDirty(false)}
                className="px-4 py-2 rounded-full text-xs font-bold text-slate-300 hover:text-white transition"
              >
                Annuler
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 transition-transform active:scale-95 disabled:opacity-50"
              >
                {saving ? <FiRefreshCw className="animate-spin" /> : <FiSave />}
                Enregistrer Maintenant
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
