// app/(dashboard)/bailleurs/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUserTie, 
  FaBuilding, 
  FaPlus, 
  FaSearch, 
  FaSync, 
  FaEdit, 
  FaTrash, 
  FaTimes, 
  FaCheckCircle, 
  FaSave,
  FaUsers,
  FaShieldAlt,
  FaArrowLeft
} from 'react-icons/fa';
import Link from 'next/link';

interface Bailleur {
  Id_bail: string;
  Nom_struct: string;
  Representant: string;
}

export default function BailleursPage() {
  const [bailleurs, setBailleurs] = useState<Bailleur[]>([]);
  const [filteredBailleurs, setFilteredBailleurs] = useState<Bailleur[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  
  // States Modal / Form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBailleur, setEditingBailleur] = useState<Bailleur | null>(null);
  const [formData, setFormData] = useState({ nom_struct: '', representant: '' });
  const [formErrors, setFormErrors] = useState<{ nom_struct?: string; representant?: string }>({});
  
  // Feedback messages
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch bailleurs
  const fetchBailleurs = async (searchQuery = '') => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/bailleurs?${params.toString()}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération');

      const data = await response.json();
      setBailleurs(Array.isArray(data) ? data : []);
      setFilteredBailleurs(Array.isArray(data) ? data : []);
      setErrorMessage('');
    } catch (error) {
      console.error('Erreur fetchBailleurs:', error);
      setErrorMessage('Erreur lors du chargement des bailleurs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBailleurs();
  }, []);

  // Filter in real-time
  useEffect(() => {
    if (!search.trim()) {
      setFilteredBailleurs(bailleurs);
    } else {
      const term = search.toLowerCase();
      const filtered = bailleurs.filter(
        (b) =>
          b.Nom_struct?.toLowerCase().includes(term) ||
          b.Representant?.toLowerCase().includes(term) ||
          b.Id_bail?.toLowerCase().includes(term)
      );
      setFilteredBailleurs(filtered);
    }
  }, [search, bailleurs]);

  // Form Validation
  const validateForm = () => {
    const errs: { nom_struct?: string; representant?: string } = {};
    if (!formData.nom_struct.trim()) {
      errs.nom_struct = 'Le nom de la structure est requis';
    } else if (formData.nom_struct.trim().length < 2) {
      errs.nom_struct = 'Le nom doit contenir au moins 2 caractères';
    }

    if (!formData.representant.trim()) {
      errs.representant = 'Le nom du représentant est requis';
    } else if (formData.representant.trim().length < 2) {
      errs.representant = 'Le nom doit contenir au moins 2 caractères';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Open modal for Create
  const handleAddNew = () => {
    setEditingBailleur(null);
    setFormData({ nom_struct: '', representant: '' });
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Open modal for Edit
  const handleEdit = (bailleur: Bailleur) => {
    setEditingBailleur(bailleur);
    setFormData({
      nom_struct: bailleur.Nom_struct || '',
      representant: bailleur.Representant || '',
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Close modal
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingBailleur(null);
    setFormData({ nom_struct: '', representant: '' });
    setFormErrors({});
  };

  // Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      if (editingBailleur) {
        // Update
        const response = await fetch('/api/bailleurs', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingBailleur.Id_bail,
            nom_struct: formData.nom_struct,
            representant: formData.representant,
          }),
        });

        if (!response.ok) {
          const res = await response.json();
          throw new Error(res.error || 'Erreur lors de la mise à jour');
        }
        setSuccessMessage('Bailleur mis à jour avec succès');
      } else {
        // Create
        const response = await fetch('/api/bailleurs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nom_struct: formData.nom_struct,
            representant: formData.representant,
          }),
        });

        if (!response.ok) {
          const res = await response.json();
          throw new Error(res.error || 'Erreur lors de la création');
        }
        setSuccessMessage('Bailleur créé avec succès');
      }

      handleCloseForm();
      await fetchBailleurs(search);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error submitting bailleur:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete
  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce bailleur ?')) return;

    try {
      const response = await fetch('/api/bailleurs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error('Erreur lors de la suppression');

      setSuccessMessage('Bailleur supprimé avec succès');
      await fetchBailleurs(search);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting bailleur:', error);
      setErrorMessage('Erreur lors de la suppression du bailleur');
    }
  };

  // Helper for Initials
  const getInitials = (name?: string) => {
    if (!name) return 'B';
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

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-rose-50 border border-rose-200/80 rounded-2xl text-rose-800 flex items-center justify-between text-xs font-bold shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="text-base">⚠️</span>
              {errorMessage}
            </div>
            <button onClick={() => setErrorMessage('')} className="text-rose-500 hover:text-rose-700">
              <FaTimes />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold border border-purple-100 mb-2">
            <FaBuilding className="text-purple-500 text-xs" />
            FCE Fianarantsoa • Structures Bailleresses
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Gestion des Bailleurs
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Gérez les entités et propriétaires responsables des espaces et infrastructures.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchBailleurs(search)}
            disabled={isLoading}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all flex items-center gap-2 text-xs font-bold text-slate-700 border border-slate-200/60 disabled:opacity-50"
          >
            <FaSync className={`text-xs ${isLoading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>

          <button
            onClick={handleAddNew}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-lg shadow-purple-500/25 hover:scale-102 active:scale-98"
          >
            <FaPlus size={12} />
            Ajouter un Bailleur
          </button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Bailleurs</span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600"><FaBuilding size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{bailleurs.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Résultats Filtrés</span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><FaSearch size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-indigo-600">{filteredBailleurs.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Représentants</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><FaUserTie size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">
            {new Set(bailleurs.map((b) => b.Representant)).size}
          </p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Statut Système</span>
            <span className="p-2 rounded-xl bg-teal-50 text-teal-600"><FaShieldAlt size={14} /></span>
          </div>
          <p className="text-xs font-bold text-teal-600 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
            Opérationnel
          </p>
        </motion.div>
      </div>

      {/* Search Bar */}
      <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            placeholder="Rechercher par nom de structure ou représentant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        <span className="text-xs font-bold text-slate-400 hidden sm:inline-block">
          {filteredBailleurs.length} élément{filteredBailleurs.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Table Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100/70 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredBailleurs.length === 0 ? (
          <div className="text-center py-16">
            <FaBuilding className="text-4xl text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">Aucun bailleur trouvé</p>
            <p className="text-xs text-slate-400 mt-1">Commencez par ajouter un nouveau bailleur.</p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="mt-3 text-xs font-bold text-purple-600 hover:underline"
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
                  <th className="px-4 pb-2">ID BAILLEUR</th>
                  <th className="px-4 pb-2">STRUCTURE BAILLERESSE</th>
                  <th className="px-4 pb-2">REPRÉSENTANT</th>
                  <th className="px-4 pb-2 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredBailleurs.map((bailleur, idx) => (
                  <motion.tr
                    key={bailleur.Id_bail}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * (idx + 1) }}
                    className="bg-slate-50/60 hover:bg-purple-50/40 rounded-xl transition-colors group"
                  >
                    <td className="px-4 py-3.5 rounded-l-xl font-mono font-bold text-purple-950">
                      <span className="px-2.5 py-1 bg-white border border-purple-100 rounded-lg text-[11px] shadow-2xs">
                        {bailleur.Id_bail}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 font-extrabold flex items-center justify-center text-xs shadow-2xs group-hover:scale-105 transition-transform">
                          <FaBuilding className="text-purple-600 text-xs" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-xs">
                            {bailleur.Nom_struct}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">Structure enregistrée</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-[10px]">
                          {getInitials(bailleur.Representant)}
                        </div>
                        <span className="font-semibold text-slate-700 text-xs">
                          {bailleur.Representant}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right rounded-r-xl">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEdit(bailleur)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-100/60 bg-white shadow-2xs"
                          title="Modifier"
                        >
                          <FaEdit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(bailleur.Id_bail)}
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
                  <span className={`p-2.5 rounded-xl ${editingBailleur ? 'bg-amber-50 text-amber-600' : 'bg-purple-50 text-purple-600'}`}>
                    {editingBailleur ? <FaEdit className="text-base" /> : <FaPlus className="text-base" />}
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">
                      {editingBailleur ? 'Modifier le Bailleur' : 'Nouveau Bailleur'}
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      {editingBailleur ? `ID: ${editingBailleur.Id_bail}` : 'Entrez le nom de la structure et du représentant'}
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

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nom Structure *
                  </label>
                  <input
                    type="text"
                    value={formData.nom_struct}
                    onChange={(e) => setFormData({ ...formData, nom_struct: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-xs ${
                      formErrors.nom_struct ? 'border-rose-300' : 'border-slate-200'
                    }`}
                    placeholder="Entrez le nom de la structure"
                  />
                  {formErrors.nom_struct && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.nom_struct}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Représentant *
                  </label>
                  <input
                    type="text"
                    value={formData.representant}
                    onChange={(e) => setFormData({ ...formData, representant: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-xs ${
                      formErrors.representant ? 'border-rose-300' : 'border-slate-200'
                    }`}
                    placeholder="Entrez le nom du représentant"
                  />
                  {formErrors.representant && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.representant}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 disabled:opacity-50"
                  >
                    <FaSave />
                    {isSubmitting ? 'Enregistrement...' : editingBailleur ? 'Mettre à jour' : 'Enregistrer'}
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
