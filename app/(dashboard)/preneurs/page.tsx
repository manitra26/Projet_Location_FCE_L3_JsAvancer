// app/(dashboard)/preneurs/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaSave, 
  FaTimes, 
  FaSync, 
  FaUsers,
  FaUserTie,
  FaBuilding,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaShieldAlt,
  FaIdBadge
} from 'react-icons/fa';

interface Preneur {
  Id_pre: string;
  Nom_org: string;
  Representant: string;
  Adresse: string;
}

interface PreneurFormData {
  Id_pre?: string;
  Nom_org: string;
  Representant: string;
  Adresse: string;
}

export default function PreneursPage() {
  // États principaux
  const [preneurs, setPreneurs] = useState<Preneur[]>([]);
  const [filteredPreneurs, setFilteredPreneurs] = useState<Preneur[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // États du formulaire
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PreneurFormData>({
    Nom_org: '',
    Representant: '',
    Adresse: ''
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof PreneurFormData, string>>>({});

  // Charger les preneurs
  const fetchPreneurs = async () => {
    try {
      setLoading(true);
      const url = searchTerm ? `/api/preneurs?search=${encodeURIComponent(searchTerm)}` : '/api/preneurs';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Erreur lors du chargement des preneurs');
      const data = await response.json();
      setPreneurs(Array.isArray(data) ? data : []);
      setFilteredPreneurs(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreneurs();
  }, [searchTerm]);

  // Filtrer en temps réel
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPreneurs(preneurs);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = preneurs.filter(p =>
        p.Nom_org?.toLowerCase().includes(term) ||
        p.Representant?.toLowerCase().includes(term) ||
        p.Adresse?.toLowerCase().includes(term) ||
        p.Id_pre?.toLowerCase().includes(term)
      );
      setFilteredPreneurs(filtered);
    }
  }, [searchTerm, preneurs]);

  // Validation du formulaire
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof PreneurFormData, string>> = {};

    if (!formData.Nom_org.trim()) {
      errors.Nom_org = 'Le nom de l\'organisation est requis';
    } else if (formData.Nom_org.length < 2) {
      errors.Nom_org = 'Le nom doit contenir au moins 2 caractères';
    }

    if (!formData.Representant.trim()) {
      errors.Representant = 'Le nom du représentant est requis';
    } else if (formData.Representant.length < 2) {
      errors.Representant = 'Le nom doit contenir au moins 2 caractères';
    }

    if (!formData.Adresse.trim()) {
      errors.Adresse = 'L\'adresse est requise';
    } else if (formData.Adresse.length < 3) {
      errors.Adresse = 'L\'adresse doit contenir au moins 3 caractères';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        isEdit
      };

      const response = await fetch('/api/preneurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Erreur lors de l\'enregistrement');

      const result = await response.json();
      setSuccessMessage(result.message);
      setIsFormOpen(false);
      resetForm();
      fetchPreneurs();

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Suppression d'un preneur
  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce preneur ? Cette action est irréversible.')) return;

    try {
      const response = await fetch(`/api/preneurs?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erreur lors de la suppression');

      setSuccessMessage('Preneur supprimé avec succès');
      fetchPreneurs();

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  // Ouvrir le formulaire pour modification
  const handleEdit = (preneur: Preneur) => {
    setFormData({
      Id_pre: preneur.Id_pre,
      Nom_org: preneur.Nom_org,
      Representant: preneur.Representant || '',
      Adresse: preneur.Adresse || ''
    });
    setIsEdit(true);
    setIsFormOpen(true);
    setFormErrors({});
  };

  // Ouvrir le formulaire pour création
  const handleAddNew = () => {
    resetForm();
    setIsEdit(false);
    setIsFormOpen(true);
    setFormErrors({});
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      Nom_org: '',
      Representant: '',
      Adresse: ''
    });
    setFormErrors({});
  };

  // Fermer le formulaire
  const handleCloseForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  // Helper Initials
  const getInitials = (name?: string) => {
    if (!name) return 'P';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50/50 min-h-screen"
    >
      {/* Toast Feedback */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl text-emerald-800 flex items-center gap-3 text-xs font-bold shadow-sm"
          >
            <FaCheckCircle className="text-emerald-500 text-base" />
            {successMessage}
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-rose-50 border border-rose-200/80 rounded-2xl text-rose-800 flex items-center justify-between text-xs font-bold shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="text-base">⚠️</span>
              {error}
            </div>
            <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
              <FaTimes />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-100 mb-2">
            <FaUsers className="text-emerald-500 text-xs" />
            FCE Fianarantsoa • Clients & Locataires
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Preneurs Enregistrés
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Gérez la liste des entreprises, associations et particuliers clients.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchPreneurs}
            disabled={loading}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all flex items-center gap-2 text-xs font-bold text-slate-700 border border-slate-200/60 disabled:opacity-50"
          >
            <FaSync className={`text-xs ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>

          <button
            onClick={handleAddNew}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-lg shadow-emerald-500/25 hover:scale-102 active:scale-98"
          >
            <FaPlus size={12} />
            Nouveau Preneur
          </button>
        </div>
      </div>

      {/* KPI Stats Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Preneurs</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><FaUsers size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{preneurs.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Résultats Filtrés</span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><FaSearch size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-indigo-600">{filteredPreneurs.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Organisations</span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600"><FaBuilding size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-purple-600">
            {new Set(preneurs.map((p) => p.Nom_org)).size}
          </p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Représentants</span>
            <span className="p-2 rounded-xl bg-teal-50 text-teal-600"><FaUserTie size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-teal-600">
            {new Set(preneurs.map((p) => p.Representant)).size}
          </p>
        </motion.div>
      </div>

      {/* Search Bar */}
      <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            placeholder="Rechercher par organisation, représentant, adresse..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        <span className="text-xs font-bold text-slate-400 hidden sm:inline-block">
          {filteredPreneurs.length} élément{filteredPreneurs.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Table Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100/70 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredPreneurs.length === 0 ? (
          <div className="text-center py-16">
            <FaUsers className="text-4xl text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">Aucun preneur trouvé</p>
            <p className="text-xs text-slate-400 mt-1">Commencez par ajouter un nouveau preneur.</p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-3 text-xs font-bold text-emerald-600 hover:underline"
              >
                Effacer la recherche
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-separate border-spacing-y-1.5 px-4 py-2">
              <thead>
                <tr className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="px-4 pb-2">ID PRENEUR</th>
                  <th className="px-4 pb-2">ORGANISATION</th>
                  <th className="px-4 pb-2">REPRÉSENTANT</th>
                  <th className="px-4 pb-2">ADRESSE</th>
                  <th className="px-4 pb-2 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredPreneurs.map((preneur, idx) => (
                  <motion.tr
                    key={preneur.Id_pre}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * (idx + 1) }}
                    className="bg-slate-50/60 hover:bg-emerald-50/40 rounded-xl transition-colors group"
                  >
                    <td className="px-4 py-3.5 rounded-l-xl font-mono font-bold text-emerald-950">
                      <span className="px-2.5 py-1 bg-white border border-emerald-100 rounded-lg text-[11px] shadow-2xs">
                        {preneur.Id_pre}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 font-extrabold flex items-center justify-center text-xs shadow-2xs group-hover:scale-105 transition-transform">
                          <FaBuilding className="text-emerald-600 text-xs" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-xs">
                            {preneur.Nom_org}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">Organisation prenante</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-[10px]">
                          {getInitials(preneur.Representant)}
                        </div>
                        <span className="font-semibold text-slate-700 text-xs">
                          {preneur.Representant || 'N/A'}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 font-medium max-w-[200px] truncate">
                      <div className="flex items-center gap-1.5">
                        <FaMapMarkerAlt className="text-slate-400 text-[10px]" />
                        {preneur.Adresse || 'N/A'}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right rounded-r-xl">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEdit(preneur)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-100/60 bg-white shadow-2xs"
                          title="Modifier"
                        >
                          <FaEdit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(preneur.Id_pre)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-100/60 bg-white shadow-2xs"
                          title="Supprimer"
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Add/Edit */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100"
            >
              <div className="p-6 border-b border-slate-100 bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`p-2.5 rounded-xl ${isEdit ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {isEdit ? <FaEdit className="text-base" /> : <FaPlus className="text-base" />}
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">
                      {isEdit ? 'Modifier le Preneur' : 'Nouveau Preneur'}
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      {isEdit ? `ID: ${formData.Id_pre}` : 'Complétez les informations requises'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseForm}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-700"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nom de l'Organisation *
                  </label>
                  <input
                    type="text"
                    value={formData.Nom_org}
                    onChange={(e) => setFormData({ ...formData, Nom_org: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-xs ${
                      formErrors.Nom_org ? 'border-rose-300' : 'border-slate-200'
                    }`}
                    placeholder="Ex: Evennement TAFITASOA"
                  />
                  {formErrors.Nom_org && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Nom_org}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Représentant *
                  </label>
                  <input
                    type="text"
                    value={formData.Representant}
                    onChange={(e) => setFormData({ ...formData, Representant: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-xs ${
                      formErrors.Representant ? 'border-rose-300' : 'border-slate-200'
                    }`}
                    placeholder="Ex: RAKOTONIRINA Tahiry Niaina"
                  />
                  {formErrors.Representant && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Representant}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Adresse *
                  </label>
                  <textarea
                    value={formData.Adresse}
                    onChange={(e) => setFormData({ ...formData, Adresse: e.target.value })}
                    rows={3}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-xs resize-none ${
                      formErrors.Adresse ? 'border-rose-300' : 'border-slate-200'
                    }`}
                    placeholder="Ex: FIA Fianarantsoa"
                  />
                  {formErrors.Adresse && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Adresse}</p>
                  )}
                </div>

                <input type="hidden" name="Id_pre" value={formData.Id_pre || ''} />

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-3 rounded-xl transition-all font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 disabled:opacity-50"
                  >
                    <FaSave />
                    {isSubmitting ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Enregistrer'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="px-6 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold text-xs text-slate-700 flex items-center gap-2"
                  >
                    <FaTimes />
                    Annuler
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}