// app/(dashboard)/factures/page.tsx
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaFileInvoice, 
  FaArrowLeft, 
  FaSave, 
  FaTimes, 
  FaEdit, 
  FaTrash, 
  FaPrint,
  FaInfoCircle,
  FaReceipt,
  FaList,
  FaSync,
  FaCheckCircle,
  FaBuilding,
  FaUserTie,
  FaCalendarAlt,
  FaCoins
} from 'react-icons/fa';

interface LocationInfo {
  Id_loc: string;
  Objet: string;
  Montant: number;
  preneur_nom?: string;
  preneur_adresse?: string;
  bailleur_nom?: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Id_fact?: string;
  Date_emission?: string;
  Date_echeance?: string;
  Depart?: string;
  Destination?: string;
  Code_gare?: string;
  Exercice?: string;
  DM?: string;
  TVA_20?: number;
  Mois?: string;
  Compte_A_Debuter?: string;
  Description?: string;
  Nom_Responsable_Patrimoine?: string;
  Montant_hors_taxe?: number;
  Statut_paiement?: string;
  Frais_banquaires?: number;
  Adresse_preneur?: string;
}

interface Facture {
  Id_fact: string;
  Id_loc: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Date_emission?: string;
  Date_echeance?: string;
  Depart?: string;
  Destination?: string;
  Code_gare?: string;
  Exercice?: string;
  DM?: string;
  TVA_20?: number;
  Mois?: string;
  Compte_A_Debuter?: string;
  Description?: string;
  Nom_Responsable_Patrimoine?: string;
  Montant_hors_taxe?: number;
  Statut_paiement?: string;
  Frais_banquaires?: number;
  Adresse_preneur?: string;
}

const moisOptions = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const statutOptions = ['Payé', 'Impayé', 'Partiellement payé'];
const factureIdPattern = /^[A-Za-z0-9-]{1,10}$/;

function FacturesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locationId = searchParams.get('locationId');

  // États
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [factures, setFactures] = useState<Facture[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [originalFactureId, setOriginalFactureId] = useState<string | null>(null);

  // Formulaire
  const [formData, setFormData] = useState<Facture>({
    Id_fact: '',
    Id_loc: '',
    Montant_avance: 0,
    Montant_reste: 0,
    Date_emission: '',
    Date_echeance: '',
    Depart: '',
    Destination: '',
    Code_gare: '',
    Exercice: '',
    DM: '',
    TVA_20: 0,
    Mois: '',
    Compte_A_Debuter: '',
    Description: '',
    Nom_Responsable_Patrimoine: '',
    Montant_hors_taxe: 0,
    Statut_paiement: '',
    Frais_banquaires: 0,
    Adresse_preneur: ''
  });

  // Génération automatique de l'ID de facture
  const generateFactureId = (): string => {
    const yearSuffix = String(new Date().getFullYear()).slice(-2);
    const count = String(factures.length + 1).padStart(4, '0');
    return `FAC${yearSuffix}${count}`.slice(0, 10);
  };

  // Chargement des données
  useEffect(() => {
    if (locationId) {
      fetchLocation();
      fetchFactures();
    } else {
      setError('Aucune location sélectionnée');
      setLoading(false);
    }
  }, [locationId]);

  useEffect(() => {
    if (!formData.Id_fact && !isEdit) {
      setFormData(prev => ({
        ...prev,
        Id_fact: generateFactureId()
      }));
    }
  }, [factures]);

  const fetchLocation = async () => {
    try {
      const encodedId = encodeURIComponent(locationId || '');
      const response = await fetch(`/api/factures/location/${encodedId}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erreur lors du chargement de la location');
      }
      
      const data = await response.json();
      setLocation(data);
      
      const hasExistingFacture = Boolean(data.Id_fact);
      setFormData(prev => ({
        ...prev,
        Id_loc: data.Id_loc,
        Montant_avance: data.Montant_avance || 0,
        Montant_reste: data.Montant_reste || data.Montant || 0,
        Date_emission: data.Date_emission ? data.Date_emission.split('T')[0] : '',
        Date_echeance: data.Date_echeance ? data.Date_echeance.split('T')[0] : '',
        Depart: data.Depart || '',
        Destination: data.Destination || '',
        Code_gare: data.Code_gare || '',
        Exercice: data.Exercice || new Date().getFullYear().toString(),
        DM: data.DM || '',
        TVA_20: data.TVA_20 || 0,
        Mois: data.Mois || '',
        Compte_A_Debuter: data.Compte_A_Debuter || '',
        Description: data.Description || '',
        Nom_Responsable_Patrimoine: data.Nom_Responsable_Patrimoine || '',
        Montant_hors_taxe: data.Montant || 0,
        Statut_paiement: data.Statut_paiement || '',
        Frais_banquaires: data.Frais_banquaires || 0,
        Adresse_preneur: data.preneur_adresse || '',
        Id_fact: data.Id_fact || generateFactureId()
      }));

      setIsEdit(hasExistingFacture);
      setOriginalFactureId(hasExistingFacture ? data.Id_fact : null);
    } catch (err) {
      console.error('❌ Erreur fetchLocation:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const fetchFactures = async () => {
    try {
      const encodedId = encodeURIComponent(locationId || '');
      const response = await fetch(`/api/factures?locationId=${encodedId}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des factures');
      }
      
      const data = await response.json();
      setFactures(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Erreur fetchFactures:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  // Calcul automatique de la TVA
  const handleMontantHorsTaxeChange = (value: string) => {
    const montant = parseFloat(value) || 0;
    setFormData(prev => ({
      ...prev,
      Montant_hors_taxe: montant,
      TVA_20: montant * 0.2
    }));
  };

  // Gestion de la date d'échéance automatique
  const handleDateEmissionChange = (date: string) => {
    if (date && !formData.Date_echeance) {
      const emissionDate = new Date(date);
      emissionDate.setDate(emissionDate.getDate() + 30);
      const echeance = emissionDate.toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        Date_emission: date,
        Date_echeance: echeance
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        Date_emission: date
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const wasEditing = isEdit || Boolean(originalFactureId);

      if (!formData.Id_fact) {
        setError('Le numéro de facture est requis');
        setSaving(false);
        return;
      }

      if (!factureIdPattern.test(formData.Id_fact)) {
        setError("Le numéro de facture doit contenir 1 à 10 caractères alphanumériques ou tirets");
        setSaving(false);
        return;
      }

      if (!formData.Id_loc) {
        setError("L'ID de location est requis");
        setSaving(false);
        return;
      }

      if (!formData.Date_emission) {
        setError("La date d'émission est requise");
        setSaving(false);
        return;
      }

      if (!formData.Mois) {
        setError('Le mois est requis');
        setSaving(false);
        return;
      }

      if (!formData.Statut_paiement) {
        setError('Le statut de paiement est requis');
        setSaving(false);
        return;
      }

      const payload = {
        ...formData,
        isEdit,
        originalId_fact: originalFactureId
      };

      const response = await fetch('/api/factures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const responseText = await response.text();
      let result: any = {};

      if (responseText.trim()) {
        try {
          result = JSON.parse(responseText);
        } catch {
          result = { error: responseText };
        }
      }

      if (!response.ok) {
        const errorMessage = result.error || result.details || 'Erreur lors de l\'enregistrement';
        throw new Error(errorMessage);
      }

      setSuccessMessage(result.message || 'Facture enregistrée avec succès');
      await fetchFactures();

      if (wasEditing) {
        setIsEdit(true);
        setOriginalFactureId(result.data?.originalId_fact || originalFactureId);
        setFormData(prev => ({
          ...prev,
          Id_fact: result.data?.Id_fact || prev.Id_fact
        }));
      } else {
        setIsEdit(false);
        setOriginalFactureId(null);
        const newId = generateFactureId();
        setFormData(prev => ({
          ...prev,
          Id_fact: newId,
          Date_emission: '',
          Date_echeance: '',
          Depart: '',
          Destination: '',
          Code_gare: '',
          Exercice: new Date().getFullYear().toString(),
          DM: '',
          TVA_20: 0,
          Mois: '',
          Compte_A_Debuter: '',
          Description: '',
          Nom_Responsable_Patrimoine: '',
          Statut_paiement: '',
          Frais_banquaires: 0,
          Adresse_preneur: location?.preneur_adresse || ''
        }));
      }

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('❌ Erreur handleSubmit:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) return;

    try {
      const response = await fetch(`/api/factures?id=${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erreur lors de la suppression');

      setSuccessMessage('Facture supprimée avec succès');
      await fetchFactures();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('❌ Erreur handleDelete:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const handleEdit = (facture: Facture) => {
    setFormData({
      ...facture,
      Date_emission: facture.Date_emission ? facture.Date_emission.split('T')[0] : '',
      Date_echeance: facture.Date_echeance ? facture.Date_echeance.split('T')[0] : ''
    });
    setIsEdit(true);
    setOriginalFactureId(facture.Id_fact);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrint = (factureId: string) => {
    router.push(`/factures/impression/${encodeURIComponent(factureId)}` as any);
  };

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-xs font-semibold text-slate-500">Chargement de la facture...</p>
        </div>
      </div>
    );
  }

  if (!locationId || !location) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center border border-slate-100 space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold">
            ⚠️
          </div>
          <h2 className="text-lg font-bold text-slate-800">Location introuvable</h2>
          <p className="text-xs text-slate-500">{error || 'Aucune location sélectionnée'}</p>
          <button
            onClick={() => router.push('/locations')}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25"
          >
            Retour aux locations
          </button>
        </div>
      </div>
    );
  }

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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-100 mb-2">
            <FaFileInvoice className="text-blue-500 text-xs" />
            Facturation & Paiements
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Formulaire de Facturation
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Génération et mise à jour de la facture pour la location <span className="font-mono font-bold text-indigo-600">{location.Id_loc}</span>.
          </p>
        </div>

        <button
          onClick={() => router.push('/locations')}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-lg shadow-slate-900/25 hover:scale-102 active:scale-98"
        >
          <FaArrowLeft size={12} />
          Retour aux locations
        </button>
      </div>

      {/* Mode Status Pill */}
      <motion.div 
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className={`p-4 rounded-2xl border flex items-center gap-3 shadow-2xs ${
          isEdit
            ? 'bg-amber-50/80 border-amber-200 text-amber-900'
            : 'bg-indigo-50/80 border-indigo-200 text-indigo-900'
        }`}
      >
        <span className="p-2 rounded-xl bg-white shadow-2xs text-base">
          {isEdit ? '📝' : '✨'}
        </span>
        <div>
          <p className="text-xs font-extrabold">
            {isEdit ? 'Mode Modification' : 'Mode Création'}
          </p>
          <p className="text-[11px] text-slate-600 font-medium">
            {isEdit
              ? `Une facture existante (${formData.Id_fact}) est chargée pour cette location.`
              : 'Aucune facture liée. Vous pouvez remplir les champs ci-dessous pour générer la facture.'}
          </p>
        </div>
      </motion.div>

      {/* Location Info Summary Card */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <FaInfoCircle className="text-xs" />
            </span>
            Informations de la Location Associée
          </h2>
          <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-xl">
            {location.Id_loc}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-xs">
          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Locataire</p>
            <p className="font-bold text-slate-800 truncate mt-1">{location.preneur_nom || 'N/A'}</p>
          </div>

          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Bailleur</p>
            <p className="font-bold text-slate-800 truncate mt-1">{location.bailleur_nom || 'N/A'}</p>
          </div>

          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Objet</p>
            <p className="font-bold text-slate-800 truncate mt-1">{location.Objet || 'N/A'}</p>
          </div>

          <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/60">
            <p className="text-[10px] font-bold text-indigo-400 uppercase">Montant Total</p>
            <p className="font-extrabold text-indigo-700 mt-1">{location.Montant ? `${location.Montant.toLocaleString('fr-FR')} Ar` : '0 Ar'}</p>
          </div>

          <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/60">
            <p className="text-[10px] font-bold text-emerald-500 uppercase">Montant Avance</p>
            <p className="font-extrabold text-emerald-700 mt-1">{location.Montant_avance ? `${location.Montant_avance.toLocaleString('fr-FR')} Ar` : '0 Ar'}</p>
          </div>

          <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/60">
            <p className="text-[10px] font-bold text-amber-500 uppercase">Reste à Payé</p>
            <p className="font-extrabold text-amber-700 mt-1">{location.Montant_reste ? `${location.Montant_reste.toLocaleString('fr-FR')} Ar` : '0 Ar'}</p>
          </div>
        </div>
      </div>

      {/* Main Invoice Form Card */}
      <div id="form-section" className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <FaReceipt className="text-base" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                {isEdit ? 'Modifier les Données de la Facture' : 'Remplir la Nouvelle Facture'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">Saisissez les détails requis ci-dessous.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Numéro de Facture */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Numéro de Facture *
              </label>
              <input
                type="text"
                value={formData.Id_fact}
                onChange={(e) => setFormData({ ...formData, Id_fact: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono text-xs font-bold text-indigo-900"
                required
              />
            </div>

            {/* Date d'émission */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date d'émission *
              </label>
              <input
                type="date"
                value={formData.Date_emission || ''}
                onChange={(e) => handleDateEmissionChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                required
              />
            </div>

            {/* Date d'échéance */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date d'échéance
              </label>
              <input
                type="date"
                value={formData.Date_echeance || ''}
                onChange={(e) => setFormData({ ...formData, Date_echeance: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
              />
            </div>

            {/* Départ */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Départ
              </label>
              <input
                type="text"
                value={formData.Depart || ''}
                onChange={(e) => setFormData({ ...formData, Depart: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="Ex: Fianarantsoa"
              />
            </div>

            {/* Destination */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Destination
              </label>
              <input
                type="text"
                value={formData.Destination || ''}
                onChange={(e) => setFormData({ ...formData, Destination: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="Ex: Manakara"
              />
            </div>

            {/* Code Gare */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Code Gare
              </label>
              <input
                type="text"
                value={formData.Code_gare || ''}
                onChange={(e) => setFormData({ ...formData, Code_gare: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="Ex: 480"
              />
            </div>

            {/* Exercice */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Exercice *
              </label>
              <input
                type="text"
                value={formData.Exercice || new Date().getFullYear().toString()}
                onChange={(e) => setFormData({ ...formData, Exercice: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                required
              />
            </div>

            {/* DM */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                DM
              </label>
              <input
                type="text"
                value={formData.DM || ''}
                onChange={(e) => setFormData({ ...formData, DM: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="DM"
              />
            </div>

            {/* TVA 20% */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                TVA (20%)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.TVA_20 || 0}
                onChange={(e) => setFormData({ ...formData, TVA_20: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
              />
            </div>

            {/* Mois */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mois *
              </label>
              <select
                value={formData.Mois || ''}
                onChange={(e) => setFormData({ ...formData, Mois: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                required
              >
                <option value="">Sélectionner un mois</option>
                {moisOptions.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Compte à Débuter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Compte à Débuter
              </label>
              <input
                type="text"
                value={formData.Compte_A_Debuter || ''}
                onChange={(e) => setFormData({ ...formData, Compte_A_Debuter: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="Ex: 0326754687"
              />
            </div>

            {/* Nom Responsable Patrimoine */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Responsable Patrimoine
              </label>
              <input
                type="text"
                value={formData.Nom_Responsable_Patrimoine || ''}
                onChange={(e) => setFormData({ ...formData, Nom_Responsable_Patrimoine: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
                placeholder="Nom du responsable"
              />
            </div>

            {/* Montant Hors Taxe */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Montant Hors Taxe (Ar)
              </label>
              <input
                type="number"
                value={formData.Montant_hors_taxe || 0}
                onChange={(e) => handleMontantHorsTaxeChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs font-bold"
              />
            </div>

            {/* Statut Paiement */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Statut de Paiement *
              </label>
              <select
                value={formData.Statut_paiement || ''}
                onChange={(e) => setFormData({ ...formData, Statut_paiement: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs font-semibold"
                required
              >
                <option value="">Sélectionner un statut</option>
                {statutOptions.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Frais Banquaires */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Frais Bancaires
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.Frais_banquaires || 0}
                onChange={(e) => setFormData({ ...formData, Frais_banquaires: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Description de la prestation
              </label>
              <textarea
                value={formData.Description || ''}
                onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs resize-none"
                rows={2}
                placeholder="Détails de la prestation..."
              />
            </div>

            {/* Adresse du Preneur */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Adresse du Preneur
              </label>
              <input
                type="text"
                value={formData.Adresse_preneur || ''}
                onChange={(e) => setFormData({ ...formData, Adresse_preneur: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs"
              />
            </div>
          </div>

          <input type="hidden" name="Id_loc" value={formData.Id_loc} />

          <div className="flex gap-3 pt-6 border-t border-slate-100">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 disabled:opacity-50"
            >
              <FaSave />
              {saving ? 'Enregistrement...' : isEdit ? 'Mettre à jour la Facture' : 'Enregistrer la Facture'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/locations')}
              className="px-6 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-bold text-xs text-slate-700 flex items-center gap-2"
            >
              <FaTimes />
              Annuler
            </button>
          </div>
        </form>
      </div>

      {/* Factures Table */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <FaList className="text-xs" />
            </span>
            Factures Liées à la Location ({factures.length})
          </h2>
          <button
            onClick={fetchFactures}
            className="p-2 text-slate-400 hover:text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors"
          >
            <FaSync size={13} />
          </button>
        </div>

        <div className="p-4">
          {factures.length === 0 ? (
            <div className="text-center py-12">
              <FaFileInvoice className="text-4xl text-slate-300 mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-600">Aucune facture enregistrée pour cette location</p>
              <p className="text-[11px] text-slate-400 mt-1">Utilisez le formulaire ci-dessus pour ajouter une facture.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-separate border-spacing-y-1.5">
                <thead>
                  <tr className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-3 pb-2">N° FACTURE</th>
                    <th className="px-3 pb-2">ÉMISSION</th>
                    <th className="px-3 pb-2">ÉCHÉANCE</th>
                    <th className="px-3 pb-2">EXERCICE & MOIS</th>
                    <th className="px-3 pb-2">MONTANT HT</th>
                    <th className="px-3 pb-2">STATUT</th>
                    <th className="px-3 pb-2 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {factures.map((facture, idx) => (
                    <motion.tr
                      key={facture.Id_fact}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * (idx + 1) }}
                      className="bg-slate-50/60 hover:bg-blue-50/40 rounded-xl transition-colors group"
                    >
                      <td className="px-3 py-3 rounded-l-xl font-mono font-bold text-blue-950">
                        <span className="px-2.5 py-1 bg-white border border-blue-100 rounded-lg text-[11px] shadow-2xs">
                          {facture.Id_fact}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-slate-600 font-medium">
                        {formatDate(facture.Date_emission)}
                      </td>

                      <td className="px-3 py-3 text-slate-600 font-medium">
                        {formatDate(facture.Date_echeance)}
                      </td>

                      <td className="px-3 py-3 text-slate-700 font-medium">
                        <span className="bg-slate-200/50 px-2 py-0.5 rounded text-[11px]">
                          {facture.Mois || 'N/A'} {facture.Exercice || ''}
                        </span>
                      </td>

                      <td className="px-3 py-3 font-extrabold text-slate-900">
                        {facture.Montant_hors_taxe ? `${Number(facture.Montant_hors_taxe).toLocaleString('fr-FR')} Ar` : '0 Ar'}
                      </td>

                      <td className="px-3 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                          facture.Statut_paiement === 'Payé'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : facture.Statut_paiement === 'Impayé'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {facture.Statut_paiement || 'N/A'}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right rounded-r-xl">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleEdit(facture)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-100/60 bg-white"
                            title="Modifier"
                          >
                            <FaEdit size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(facture.Id_fact)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-100/60 bg-white"
                            title="Supprimer"
                          >
                            <FaTrash size={12} />
                          </button>
                          <button
                            onClick={() => handlePrint(facture.Id_fact)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-100/60 bg-white"
                            title="Imprimer la facture"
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
      </div>
    </motion.div>
  );
}

export default function FacturesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    }>
      <FacturesContent />
    </Suspense>
  );
}
