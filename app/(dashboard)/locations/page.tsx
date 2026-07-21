// app/(dashboard)/locations/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaSave, 
  FaTimes, 
  FaSync, 
  FaFileAlt,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaBuilding,
  FaUserTie,
  FaFileInvoice,
  FaPrint,
  FaArrowLeft,
  FaFilter,
  FaTag,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa';

interface Preneur {
  Id_pre: string;
  Representant: string;
  Nom_org: string;
}

interface Bailleur {
  Id_bail: string;
  Representant: string;
  Nom_struct: string;
}

interface Location {
  Id_loc: string;
  Id_fact?: string;
  Type: string;
  Objet: string;
  Place: string;
  Date_deb: string;
  Date_fin: string;
  Montant: number;
  Montant_avance?: number;
  Montant_reste?: number;
  Statut: string;
  Id_pre: string;
  Id_bail: string;
  Delai_des?: string;
  Penalites?: string;
  Nom_org?: string;
  Representant_pre?: string;
  Nom_struct?: string;
  Representant_bail?: string;
}

interface LocationFormData {
  Id_loc: string;
  Id_fact: string;
  Type: string;
  Objet: string;
  Place: string;
  Date_deb: string;
  Date_fin: string;
  Montant: number | string;
  Montant_avance: number | string;
  Montant_reste: number | string;
  Statut: string;
  Id_pre: string;
  Id_bail: string;
  Delai_des: string;
  Penalites: string;
}

export default function LocationsPage() {
  const router = useRouter();
  
  // États principaux
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('Tous');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // États du formulaire
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<LocationFormData>({
    Id_loc: '',
    Id_fact: '',
    Type: '',
    Objet: '',
    Place: '',
    Date_deb: '',
    Date_fin: '',
    Montant: '',
    Montant_avance: '',
    Montant_reste: '',
    Statut: 'Acompte versé',
    Id_pre: '',
    Id_bail: '',
    Delai_des: '',
    Penalites: ''
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof LocationFormData, string>>>({});

  // Données pour les sélecteurs
  const [preneurs, setPreneurs] = useState<Preneur[]>([]);
  const [bailleurs, setBailleurs] = useState<Bailleur[]>([]);

  // Formater les dates proprement (ex: 2026-07-20T21:00:00.000Z -> 20 juil. 2026)
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Charger les données
  const fetchLocations = async () => {
    try {
      setLoading(true);
      const url = searchTerm ? `/api/locations?search=${encodeURIComponent(searchTerm)}` : '/api/locations';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Erreur lors du chargement des locations');
      const data = await response.json();
      setLocations(data);
      setFilteredLocations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const fetchPreneurs = async () => {
    try {
      const response = await fetch('/api/preneurs');
      if (response.ok) {
        const data = await response.json();
        setPreneurs(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des preneurs:', error);
    }
  };

  const fetchBailleurs = async () => {
    try {
      const response = await fetch('/api/bailleurs');
      if (response.ok) {
        const data = await response.json();
        setBailleurs(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des bailleurs:', error);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchPreneurs();
    fetchBailleurs();
  }, [searchTerm]);

  // Filtrer en temps réel
  useEffect(() => {
    let result = locations;

    if (selectedStatus !== 'Tous') {
      result = result.filter(l => l.Statut === selectedStatus);
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(l =>
        l.Type?.toLowerCase().includes(term) ||
        l.Objet?.toLowerCase().includes(term) ||
        l.Place?.toLowerCase().includes(term) ||
        l.Id_loc?.toLowerCase().includes(term) ||
        l.Id_fact?.toLowerCase().includes(term) ||
        l.Nom_org?.toLowerCase().includes(term)
      );
    }

    setFilteredLocations(result);
  }, [searchTerm, selectedStatus, locations]);

  // Validation du formulaire
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof LocationFormData, string>> = {};

    const idLocPattern = /^\d{3}-\d{3}\/[A-Z]{4}\/\d{4}$/;
    if (!formData.Id_loc.trim()) {
      errors.Id_loc = "L'ID de la location est requis";
    } else if (!idLocPattern.test(formData.Id_loc)) {
      errors.Id_loc = "Format requise: XXX-XXX/XXXX/YYYY (ex: 480-012/PARK/2025)";
    }

    const idFactPattern = /^[A-Za-z0-9-]{1,10}$/;
    if (!formData.Id_fact.trim()) {
      errors.Id_fact = 'Le numéro de facture est requis';
    } else if (!idFactPattern.test(formData.Id_fact)) {
      errors.Id_fact = '1 à 10 caractères alphanumériques ou tirets';
    }

    if (!formData.Type.trim()) errors.Type = 'Le type est requis';
    if (!formData.Objet.trim()) errors.Objet = "L'objet est requis";
    if (!formData.Place.trim()) errors.Place = 'Le lieu est requis';
    if (!formData.Date_deb) errors.Date_deb = 'La date de début est requise';
    if (!formData.Date_fin) errors.Date_fin = 'La date de fin est requise';

    if (!formData.Montant || Number(formData.Montant) <= 0) {
      errors.Montant = 'Le montant doit être supérieur à 0';
    }

    if (!formData.Statut) errors.Statut = 'Le statut est requis';
    if (!formData.Id_pre) errors.Id_pre = 'Le locataire est requis';
    if (!formData.Id_bail) errors.Id_bail = 'Le bailleur est requis';

    if (formData.Date_deb && formData.Date_fin && formData.Date_deb > formData.Date_fin) {
      errors.Date_fin = 'La date de fin doit être postérieure à la date de début';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const payload = {
        ...formData,
        Montant: Number(formData.Montant),
        Montant_avance: Number(formData.Montant_avance) || 0,
        Montant_reste: Number(formData.Montant_reste) || 0,
        isEdit,
        oldId_loc: editId
      };

      const response = await fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de l\'enregistrement');
      }

      setSuccessMessage(result.message);
      setIsFormOpen(false);
      resetForm();
      fetchLocations();

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  // Suppression
  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette location ? Cette action est irréversible.')) return;

    try {
      const response = await fetch(`/api/locations?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erreur lors de la suppression');

      setSuccessMessage('Location supprimée avec succès');
      fetchLocations();

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  // Gérer la facturation
  const handleFacturer = (location: Location) => {
    router.push(`/factures?locationId=${encodeURIComponent(location.Id_loc)}`);
  };

  // Ouvrir le formulaire pour modification
  const handleEdit = (location: Location) => {
    setFormData({
      Id_loc: location.Id_loc,
      Id_fact: location.Id_fact || '',
      Type: location.Type || '',
      Objet: location.Objet || '',
      Place: location.Place || '',
      Date_deb: location.Date_deb ? location.Date_deb.split('T')[0] : '',
      Date_fin: location.Date_fin ? location.Date_fin.split('T')[0] : '',
      Montant: location.Montant || '',
      Montant_avance: location.Montant_avance || '',
      Montant_reste: location.Montant_reste || '',
      Statut: location.Statut || 'Acompte versé',
      Id_pre: location.Id_pre || '',
      Id_bail: location.Id_bail || '',
      Delai_des: location.Delai_des || '',
      Penalites: location.Penalites || ''
    });
    setEditId(location.Id_loc);
    setIsEdit(true);
    setIsFormOpen(true);
    setFormErrors({});
  };

  // Ouvrir le formulaire pour création
  const handleAddNew = () => {
    resetForm();
    setEditId(null);
    setIsEdit(false);
    setIsFormOpen(true);
    setFormErrors({});
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      Id_loc: '',
      Id_fact: '',
      Type: '',
      Objet: '',
      Place: '',
      Date_deb: '',
      Date_fin: '',
      Montant: '',
      Montant_avance: '',
      Montant_reste: '',
      Statut: 'Acompte versé',
      Id_pre: '',
      Id_bail: '',
      Delai_des: '',
      Penalites: ''
    });
  };

  // Fermer le formulaire
  const handleCloseForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Vendu') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Vendu
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
        {status || 'Acompte versé'}
      </span>
    );
  };

  // Rendu du formulaire Modal
  const renderForm = () => (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-100"
        >
          <div className="p-6 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-md rounded-t-3xl z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`p-2.5 rounded-xl ${isEdit ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}>
                {isEdit ? <FaEdit className="text-base" /> : <FaPlus className="text-base" />}
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {isEdit ? 'Modifier la location' : 'Créer une nouvelle location'}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {isEdit ? `ID: ${editId}` : 'Complétez les informations requises'}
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

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* ID Location */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  ID Location *
                </label>
                <input
                  type="text"
                  value={formData.Id_loc}
                  onChange={(e) => setFormData({ ...formData, Id_loc: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono text-xs ${
                    formErrors.Id_loc ? 'border-rose-300 ring-rose-200' : 'border-slate-200'
                  }`}
                  placeholder="Ex: 480-012/PARK/2025"
                />
                {formErrors.Id_loc && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Id_loc}</p>}
              </div>

              {/* Numéro Facture */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Numéro de la Facture *
                </label>
                <input
                  type="text"
                  value={formData.Id_fact}
                  onChange={(e) => setFormData({ ...formData, Id_fact: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Id_fact ? 'border-rose-300' : 'border-slate-200'
                  }`}
                  placeholder="Ex: FACT-1234"
                />
                {formErrors.Id_fact && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Id_fact}</p>}
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Type de Location *
                </label>
                <input
                  type="text"
                  value={formData.Type}
                  onChange={(e) => setFormData({ ...formData, Type: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Type ? 'border-rose-300' : 'border-slate-200'
                  }`}
                  placeholder="Ex: Parking, Local commercial..."
                />
                {formErrors.Type && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Type}</p>}
              </div>

              {/* Objet */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Objet de la Location *
                </label>
                <input
                  type="text"
                  value={formData.Objet}
                  onChange={(e) => setFormData({ ...formData, Objet: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Objet ? 'border-rose-300' : 'border-slate-200'
                  }`}
                  placeholder="Ex: Événement d'un jeune..."
                />
                {formErrors.Objet && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Objet}</p>}
              </div>

              {/* Lieu */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Lieu / Place *
                </label>
                <input
                  type="text"
                  value={formData.Place}
                  onChange={(e) => setFormData({ ...formData, Place: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Place ? 'border-rose-300' : 'border-slate-200'
                  }`}
                  placeholder="Ex: Devant la Gare..."
                />
                {formErrors.Place && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Place}</p>}
              </div>

              {/* Statut */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Statut du Paiement *
                </label>
                <select
                  value={formData.Statut}
                  onChange={(e) => setFormData({ ...formData, Statut: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Statut ? 'border-rose-300' : 'border-slate-200'
                  }`}
                >
                  <option value="Acompte versé">Acompte versé</option>
                  <option value="Vendu">Vendu</option>
                </select>
                {formErrors.Statut && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Statut}</p>}
              </div>

              {/* Date début */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Date de Début *
                </label>
                <input
                  type="date"
                  value={formData.Date_deb}
                  onChange={(e) => setFormData({ ...formData, Date_deb: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Date_deb ? 'border-rose-300' : 'border-slate-200'
                  }`}
                />
                {formErrors.Date_deb && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Date_deb}</p>}
              </div>

              {/* Date fin */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Date de Fin *
                </label>
                <input
                  type="date"
                  value={formData.Date_fin}
                  onChange={(e) => setFormData({ ...formData, Date_fin: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Date_fin ? 'border-rose-300' : 'border-slate-200'
                  }`}
                />
                {formErrors.Date_fin && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Date_fin}</p>}
              </div>

              {/* Montant total */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Montant Total (Ar) *
                </label>
                <input
                  type="number"
                  value={formData.Montant}
                  onChange={(e) => setFormData({ ...formData, Montant: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs font-bold ${
                    formErrors.Montant ? 'border-rose-300' : 'border-slate-200'
                  }`}
                  placeholder="0"
                />
                {formErrors.Montant && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Montant}</p>}
              </div>

              {/* Montant avance */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Montant Avance (Ar)
                </label>
                <input
                  type="number"
                  value={formData.Montant_avance}
                  onChange={(e) => setFormData({ ...formData, Montant_avance: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs"
                  placeholder="0"
                />
              </div>

              {/* Locataire */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Locataire / Preneur *
                </label>
                <select
                  value={formData.Id_pre}
                  onChange={(e) => setFormData({ ...formData, Id_pre: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Id_pre ? 'border-rose-300' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner un locataire</option>
                  {preneurs.map((p) => (
                    <option key={p.Id_pre} value={p.Id_pre}>
                      {p.Representant} ({p.Nom_org})
                    </option>
                  ))}
                </select>
                {formErrors.Id_pre && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Id_pre}</p>}
              </div>

              {/* Bailleur */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Bailleur *
                </label>
                <select
                  value={formData.Id_bail}
                  onChange={(e) => setFormData({ ...formData, Id_bail: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs ${
                    formErrors.Id_bail ? 'border-rose-300' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner un bailleur</option>
                  {bailleurs.map((b) => (
                    <option key={b.Id_bail} value={b.Id_bail}>
                      {b.Representant} ({b.Nom_struct})
                    </option>
                  ))}
                </select>
                {formErrors.Id_bail && <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.Id_bail}</p>}
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-slate-100">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl transition-all font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25"
              >
                <FaSave />
                {isEdit ? 'Mettre à jour la Location' : 'Enregistrer la Location'}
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
    </AnimatePresence>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50/50 min-h-screen"
    >
      {/* Toast Messages */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl text-emerald-800 flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3 text-xs font-bold">
              <FaCheckCircle className="text-emerald-500 text-base" />
              {successMessage}
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-rose-50 border border-rose-200/80 rounded-2xl text-rose-800 flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="text-base">⚠️</span>
              {error}
            </div>
            <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
              <FaTimes />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold border border-indigo-100 mb-2">
            <FaFileAlt className="text-indigo-500 text-xs" />
            Gestion des Contrats & Espaces
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Locations
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Supervisez et créez les contrats de location pour les espaces FCE.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLocations}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all flex items-center gap-2 text-xs font-bold text-slate-700 border border-slate-200/60"
          >
            <FaSync className={`text-xs ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>

          <button
            onClick={handleAddNew}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-lg shadow-indigo-500/25 hover:scale-102 active:scale-98"
          >
            <FaPlus size={12} />
            Nouvelle location
          </button>
        </div>
      </div>

      {/* Modern KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Locations</span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600"><FaBuilding size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">{locations.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Résultats</span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><FaFilter size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-indigo-600">{filteredLocations.length}</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Vendues</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><FaCheckCircle size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">
            {locations.filter(l => l.Statut === 'Vendu').length}
          </p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-200/80 shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Acompte Versé</span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600"><FaClock size={14} /></span>
          </div>
          <p className="text-2xl font-extrabold text-amber-600">
            {locations.filter(l => l.Statut === 'Acompte versé').length}
          </p>
        </motion.div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-center">
        <div className="relative w-full md:w-96">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            placeholder="Rechercher par type, objet, lieu, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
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

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          {['Tous', 'Acompte versé', 'Vendu'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedStatus === st
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100/70 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="text-center py-16">
            <FaFileAlt className="text-4xl text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">Aucune location trouvée</p>
            <p className="text-xs text-slate-400 mt-1">Essayez de modifier votre recherche ou vos filtres.</p>
            {(searchTerm || selectedStatus !== 'Tous') && (
              <button
                onClick={() => { setSearchTerm(''); setSelectedStatus('Tous'); }}
                className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
              >
                Réinitialiser la recherche
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-separate border-spacing-y-1.5 px-4 py-2">
              <thead>
                <tr className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="px-3 pb-2">ID LOCATION</th>
                  <th className="px-3 pb-2">N° FACTURE</th>
                  <th className="px-3 pb-2">TYPE & OBJET</th>
                  <th className="px-3 pb-2">LIEU</th>
                  <th className="px-3 pb-2">PÉRIODE</th>
                  <th className="px-3 pb-2">MONTANT</th>
                  <th className="px-3 pb-2">STATUT</th>
                  <th className="px-3 pb-2 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.map((loc, idx) => (
                  <motion.tr
                    key={loc.Id_loc}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * (idx + 1) }}
                    className="bg-slate-50/60 hover:bg-indigo-50/40 rounded-xl transition-colors group"
                  >
                    <td className="px-3 py-3 rounded-l-xl font-mono font-bold text-indigo-950">
                      <span className="px-2.5 py-1 bg-white border border-indigo-100 rounded-lg text-[11px] shadow-2xs">
                        {loc.Id_loc}
                      </span>
                    </td>

                    <td className="px-3 py-3 font-mono text-slate-600">
                      {loc.Id_fact ? (
                        <span className="bg-slate-200/50 px-2 py-0.5 rounded text-[11px]">
                          {loc.Id_fact}
                        </span>
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </td>

                    <td className="px-3 py-3">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <FaTag className="text-indigo-400 text-[10px]" />
                        {loc.Type || 'Standard'}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate max-w-[160px]">
                        {loc.Objet || 'N/A'}
                      </p>
                    </td>

                    <td className="px-3 py-3 text-slate-600 font-medium max-w-[140px] truncate">
                      <div className="flex items-center gap-1">
                        <FaMapMarkerAlt className="text-slate-400 text-[10px]" />
                        {loc.Place || 'N/A'}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-slate-600">
                      <div className="flex items-center gap-1 text-[11px] font-medium">
                        <FaCalendarAlt className="text-slate-400 text-[10px]" />
                        {formatDate(loc.Date_deb)}
                      </div>
                      <p className="text-[10px] text-slate-400">Fin: {formatDate(loc.Date_fin)}</p>
                    </td>

                    <td className="px-3 py-3 font-extrabold text-slate-900 text-xs">
                      {loc.Montant ? `${loc.Montant.toLocaleString('fr-FR')} Ar` : '0 Ar'}
                    </td>

                    <td className="px-3 py-3">
                      {getStatusBadge(loc.Statut)}
                    </td>

                    <td className="px-3 py-3 text-right rounded-r-xl">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEdit(loc)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-100/60 bg-white"
                          title="Modifier"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(loc.Id_loc)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-100/60 bg-white"
                          title="Supprimer"
                        >
                          <FaTrash size={12} />
                        </button>
                        <button
                          onClick={() => handleFacturer(loc)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100/60 bg-white"
                          title="Facturer"
                        >
                          <FaFileInvoice size={12} />
                        </button>
                        <button
                          onClick={() => {
                            const encodedId = encodeURIComponent(loc.Id_loc);
                            router.push(`/locations/contrat/${encodedId}` as any);
                          }}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors border border-purple-100/60 bg-white"
                          title="Imprimer le contrat"
                        >
                          <FaPrint size={12} />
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

      {/* Modal */}
      {isFormOpen && renderForm()}
    </motion.div>
  );
}