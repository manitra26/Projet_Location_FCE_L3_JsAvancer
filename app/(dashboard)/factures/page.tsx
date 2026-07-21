// app/(dashboard)/factures/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  FaSync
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

export default function FacturesPage() {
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
    // Mettre à jour l'ID de facture généré automatiquement
    if (!formData.Id_fact && !isEdit) {
      setFormData(prev => ({
        ...prev,
        Id_fact: generateFactureId()
      }));
    }
  }, [factures]);

  const fetchLocation = async () => {
    try {
      // ⚠️ IMPORTANT: Encoder l'ID pour l'URL
      const encodedId = encodeURIComponent(locationId || '');
      console.log('🔍 Chargement de la location avec ID encodé:', encodedId);
      
      const response = await fetch(`/api/factures/location/${encodedId}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erreur lors du chargement de la location');
      }
      
      const data = await response.json();
      console.log('✅ Location chargée:', data);
      
      setLocation(data);
      
      // Mettre à jour le formulaire avec les données de la location
      const hasExistingFacture = Boolean(data.Id_fact);
      setFormData(prev => ({
        ...prev,
        Id_loc: data.Id_loc,
        Montant_avance: data.Montant_avance || 0,
        Montant_reste: data.Montant_reste || data.Montant || 0,
        Date_emission: data.Date_emission || '',
        Date_echeance: data.Date_echeance || '',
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

      // Si une facture existe déjà pour cette location, on passe en mode édition
      setIsEdit(hasExistingFacture);
      setOriginalFactureId(hasExistingFacture ? data.Id_fact : null);
    } catch (err) {
      console.error('❌ Erreur fetchLocation:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  const fetchFactures = async () => {
    try {
      // ⚠️ IMPORTANT: Encoder l'ID pour l'URL
      const encodedId = encodeURIComponent(locationId || '');
      console.log('🔍 Chargement des factures avec ID encodé:', encodedId);
      
      const response = await fetch(`/api/factures?locationId=${encodedId}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des factures');
      }
      
      const data = await response.json();
      console.log('✅ Factures chargées:', data);
      setFactures(data);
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

  // Soumission du formulaire
// app/(dashboard)/factures/page.tsx - Modifier handleSubmit

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSaving(true);
  setError(null);

  try {
    const wasEditing = isEdit || Boolean(originalFactureId);

    // Vérifier que l'ID de facture est présent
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

    // Vérifier que l'ID location est présent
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

    console.log('📤 Envoi du payload:', JSON.stringify(payload, null, 2));

    const response = await fetch('/api/factures', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    // Lire la réponse
    const responseText = await response.text();
    let result: any = {};

    if (responseText.trim()) {
      try {
        result = JSON.parse(responseText);
      } catch {
        result = { error: responseText };
      }
    }
    console.log('📥 Réponse reçue:', result);

    if (!response.ok) {
      // Afficher le message d'erreur détaillé
      const errorMessage = result.error || result.details || 'Erreur lors de l\'enregistrement';
      console.error('❌ Erreur API:', result);
      throw new Error(errorMessage);
    }

    setSuccessMessage(result.message);
    await fetchFactures();

    if (wasEditing) {
      // Garder la facture en mode édition si elle existait déjà
      setIsEdit(true);
      setOriginalFactureId(result.data?.originalId_fact || originalFactureId);
      setFormData(prev => ({
        ...prev,
        Id_fact: result.data?.Id_fact || prev.Id_fact
      }));
    } else {
      // Réinitialiser le formulaire pour une nouvelle facture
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

  // Suppression d'une facture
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

  // Modification d'une facture
  const handleEdit = (facture: Facture) => {
    setFormData(facture);
    setIsEdit(true);
    setOriginalFactureId(facture.Id_fact);
    // Scroll vers le formulaire
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrint = (factureId: string) => {
    router.push(`/factures/impression/${encodeURIComponent(factureId)}` as any);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!locationId || !location) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Erreur</h2>
          <p className="text-gray-600">{error || 'Aucune location sélectionnée'}</p>
          <p className="text-gray-400 text-sm mt-1">ID: {locationId}</p>
          <button
            onClick={() => router.push('/locations')}
            className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retour aux locations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* En-tête */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-[#2c3e50] flex items-center gap-3">
            <FaFileInvoice className="text-blue-600" />
            Formulaire de Facturation
          </h1>
          <button
            onClick={() => router.push('/locations')}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FaArrowLeft />
            Retour aux locations
          </button>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-3 mb-4 animate-fade-in">
            <span className="text-xl">✅</span>
            {successMessage}
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-xl">❌</span>
              {error}
            </div>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
              <FaTimes />
            </button>
          </div>
        )}

        <div className={`mb-4 p-3 rounded-lg border flex items-center gap-3 ${
          isEdit
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <span className="text-lg">
            {isEdit ? '📝' : '✨'}
          </span>
          <div>
            <p className="font-medium">
              {isEdit ? 'Mode modification' : 'Mode création'}
            </p>
            <p className="text-sm opacity-90">
              {isEdit
                ? 'Une facture existante est chargée pour cette location.'
                : 'Aucune facture liée détectée. Vous pouvez créer une nouvelle facture.'}
            </p>
          </div>
        </div>

        {/* Informations de la location */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-6">
          <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
            <h2 className="text-lg font-semibold text-[#2c3e50] flex items-center gap-2">
              <FaInfoCircle className="text-blue-600" />
              Informations de la Location
            </h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-500">ID Location</label>
                <p className="font-medium">{location.Id_loc}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Locataire</label>
                <p className="font-medium">{location.preneur_nom || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Bailleur</label>
                <p className="font-medium">{location.bailleur_nom || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Objet</label>
                <p className="font-medium">{location.Objet || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Montant Total</label>
                <p className="font-medium text-blue-600">{location.Montant.toLocaleString()} Ar</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Montant Avance</label>
                <p className="font-medium text-green-600">{location.Montant_avance?.toLocaleString() || '0'} Ar</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Montant Reste</label>
                <p className="font-medium text-orange-600">{location.Montant_reste?.toLocaleString() || '0'} Ar</p>
              </div>
            </div>
          </div>
        </div>

        {/* Formulaire de facturation */}
        <div id="form-section" className="bg-white rounded-lg shadow-sm border border-gray-100 mb-6">
          <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
            <h2 className="text-lg font-semibold text-[#2c3e50] flex items-center gap-2">
              <FaReceipt className="text-blue-600" />
              {isEdit ? 'Modifier la Facture' : 'Informations de Facturation'}
            </h2>
          </div>
          <form onSubmit={handleSubmit} className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Numéro de Facture */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Numéro de Facture *
                </label>
                <input
                  type="text"
                  value={formData.Id_fact}
                  onChange={(e) => setFormData({ ...formData, Id_fact: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Date d'émission */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date d'émission *
                </label>
                <input
                  type="date"
                  value={formData.Date_emission || ''}
                  onChange={(e) => handleDateEmissionChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Date d'échéance */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date d'échéance
                </label>
                <input
                  type="date"
                  value={formData.Date_echeance || ''}
                  onChange={(e) => setFormData({ ...formData, Date_echeance: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Départ */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Départ
                </label>
                <input
                  type="text"
                  value={formData.Depart || ''}
                  onChange={(e) => setFormData({ ...formData, Depart: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Lieu de départ"
                />
              </div>

              {/* Destination */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination
                </label>
                <input
                  type="text"
                  value={formData.Destination || ''}
                  onChange={(e) => setFormData({ ...formData, Destination: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Lieu de destination"
                />
              </div>

              {/* Code Gare */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code Gare
                </label>
                <input
                  type="text"
                  value={formData.Code_gare || ''}
                  onChange={(e) => setFormData({ ...formData, Code_gare: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Code de la gare"
                />
              </div>

              {/* Exercice */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Exercice *
                </label>
                <input
                  type="text"
                  value={formData.Exercice || new Date().getFullYear().toString()}
                  onChange={(e) => setFormData({ ...formData, Exercice: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  placeholder="Année de l'exercice"
                />
              </div>

              {/* DM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  DM
                </label>
                <input
                  type="text"
                  value={formData.DM || ''}
                  onChange={(e) => setFormData({ ...formData, DM: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="DM"
                />
              </div>

              {/* TVA 20% */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  TVA 20%
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.TVA_20 || 0}
                  onChange={(e) => setFormData({ ...formData, TVA_20: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              {/* Mois */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mois *
                </label>
                <select
                  value={formData.Mois || ''}
                  onChange={(e) => setFormData({ ...formData, Mois: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Compte à Débuter
                </label>
                <input
                  type="text"
                  value={formData.Compte_A_Debuter || ''}
                  onChange={(e) => setFormData({ ...formData, Compte_A_Debuter: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Numéro de compte"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.Description || ''}
                  onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={2}
                  placeholder="Description de la prestation"
                />
              </div>

              {/* Nom Responsable Patrimoine */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom Responsable Patrimoine
                </label>
                <input
                  type="text"
                  value={formData.Nom_Responsable_Patrimoine || ''}
                  onChange={(e) => setFormData({ ...formData, Nom_Responsable_Patrimoine: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nom du responsable"
                />
              </div>

              {/* Montant Hors Taxe */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Montant Hors Taxe
                </label>
                <input
                  type="number"
                  value={formData.Montant_hors_taxe || 0}
                  onChange={(e) => handleMontantHorsTaxeChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              {/* Statut Paiement */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Statut Paiement *
                </label>
                <select
                  value={formData.Statut_paiement || ''}
                  onChange={(e) => setFormData({ ...formData, Statut_paiement: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frais Banquaires
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.Frais_banquaires || 0}
                  onChange={(e) => setFormData({ ...formData, Frais_banquaires: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              {/* Adresse du Preneur */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adresse du Preneur
                </label>
                <input
                  type="text"
                  value={formData.Adresse_preneur || ''}
                  onChange={(e) => setFormData({ ...formData, Adresse_preneur: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Adresse du preneur"
                />
              </div>
            </div>

            <input type="hidden" name="Id_loc" value={formData.Id_loc} />

            {/* Boutons */}
            <div className="flex gap-3 pt-6 mt-4 border-t border-gray-200">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50"
              >
                <FaSave />
                {saving ? 'Enregistrement...' : isEdit ? 'Mettre à jour la Facture' : 'Enregistrer la Facture'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/locations')}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium"
              >
                <FaTimes />
                Annuler
              </button>
            </div>
          </form>
        </div>

        {/* Liste des factures */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg flex justify-between items-center">
            <h2 className="text-lg font-semibold text-[#2c3e50] flex items-center gap-2">
              <FaList className="text-blue-600" />
              Liste des Factures
            </h2>
            <button
              onClick={fetchFactures}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <FaSync />
            </button>
          </div>
          <div className="p-4">
            {factures.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaFileInvoice className="text-4xl mx-auto mb-3 text-gray-300" />
                <p>Aucune facture enregistrée pour cette location.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr className="text-left text-gray-500">
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">N° Facture</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">ID Location</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">Date émission</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Date échéance</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">Départ</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">Destination</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Code Gare</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">Exercice</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">DM</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">TVA 20%</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Mois</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">Compte à Débuter</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">Montant HT (Ar)</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">Statut</th>
                      <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {factures.map((facture) => (
                      <tr key={facture.Id_fact} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-[#2c3e50]">
                          <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg text-xs font-mono">
                            {facture.Id_fact}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{facture.Id_loc}</td>
                        <td className="px-4 py-3 text-gray-600">{facture.Date_emission || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{facture.Date_echeance || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{facture.Depart || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{facture.Destination || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{facture.Code_gare || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{facture.Exercice || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{facture.DM || 'N/A'}</td>
                        {/*<td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{facture.TVA_20?.toFixed(2) || '0.00'}</td>
                        {/*Par ceci : */} 
                        <td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{facture.TVA_20 ? Number(facture.TVA_20).toFixed(2) : '0.00'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{facture.Mois || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{facture.Compte_A_Debuter || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">
                        {facture.Montant_hors_taxe ? Number(facture.Montant_hors_taxe).toLocaleString() : '0'} {/*autre similaire :  champs numériques qui pourraient être des chaînes */}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            facture.Statut_paiement === 'Payé' 
                              ? 'bg-green-100 text-green-800' 
                              : facture.Statut_paiement === 'Impayé'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {facture.Statut_paiement || 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleEdit(facture)}
                              className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                              title="Modifier"
                            >
                              <FaEdit size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(facture.Id_fact)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <FaTrash size={14} />
                            </button>
                            <button
                              onClick={() => handlePrint(facture.Id_fact)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Imprimer"
                            >
                              <FaPrint size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
