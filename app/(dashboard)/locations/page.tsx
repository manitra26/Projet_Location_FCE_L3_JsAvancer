// app/(dashboard)/locations/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  FaArrowLeft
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
    if (searchTerm === '') {
      setFilteredLocations(locations);
    } else {
      const filtered = locations.filter(l =>
        l.Type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.Objet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.Place?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.Id_loc?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  }, [searchTerm, locations]);

  // Validation du formulaire
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof LocationFormData, string>> = {};

    const idLocPattern = /^\d{3}-\d{3}\/[A-Z]{4}\/\d{4}$/;
    if (!formData.Id_loc.trim()) {
      errors.Id_loc = "L'ID de la location est requis";
    } else if (!idLocPattern.test(formData.Id_loc)) {
      errors.Id_loc = "Format: XXX-XXX/XXXX/YYYY (ex: 480-012/PARK/2025)";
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
    // Rediriger vers la page de facturation avec l'ID de la location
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
      Date_deb: location.Date_deb || '',
      Date_fin: location.Date_fin || '',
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

  // Rendu du formulaire
  const renderForm = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c3e50] flex items-center gap-2">
              {isEdit ? <FaEdit className="text-blue-500" /> : <FaPlus className="text-green-500" />}
              {isEdit ? 'Modifier la location' : 'Ajouter une location'}
            </h2>
            <button
              onClick={handleCloseForm}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaTimes className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ID Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID Location *
              </label>
              <input
                type="text"
                value={formData.Id_loc}
                onChange={(e) => setFormData({ ...formData, Id_loc: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Id_loc ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Ex: 480-012/PARK/2025"
              />
              {formErrors.Id_loc && <p className="mt-1 text-sm text-red-600">{formErrors.Id_loc}</p>}
            </div>

            {/* Numéro Facture */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Numéro de la facture *
              </label>
              <input
                type="text"
                value={formData.Id_fact}
                onChange={(e) => setFormData({ ...formData, Id_fact: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Id_fact ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Ex: FACT-1234"
              />
              {formErrors.Id_fact && <p className="mt-1 text-sm text-red-600">{formErrors.Id_fact}</p>}
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de location *
              </label>
              <input
                type="text"
                value={formData.Type}
                onChange={(e) => setFormData({ ...formData, Type: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Type ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Ex: Parking"
              />
              {formErrors.Type && <p className="mt-1 text-sm text-red-600">{formErrors.Type}</p>}
            </div>

            {/* Objet */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Objet *
              </label>
              <input
                type="text"
                value={formData.Objet}
                onChange={(e) => setFormData({ ...formData, Objet: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Objet ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Ex: Organisation du gouvernement"
              />
              {formErrors.Objet && <p className="mt-1 text-sm text-red-600">{formErrors.Objet}</p>}
            </div>

            {/* Lieu */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lieu *
              </label>
              <input
                type="text"
                value={formData.Place}
                onChange={(e) => setFormData({ ...formData, Place: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Place ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Ex: Parking devant la Gare"
              />
              {formErrors.Place && <p className="mt-1 text-sm text-red-600">{formErrors.Place}</p>}
            </div>

            {/* Date début */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de début *
              </label>
              <input
                type="date"
                value={formData.Date_deb}
                onChange={(e) => setFormData({ ...formData, Date_deb: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Date_deb ? 'border-red-500' : 'border-gray-300'}`}
              />
              {formErrors.Date_deb && <p className="mt-1 text-sm text-red-600">{formErrors.Date_deb}</p>}
            </div>

            {/* Date fin */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de fin *
              </label>
              <input
                type="date"
                value={formData.Date_fin}
                onChange={(e) => setFormData({ ...formData, Date_fin: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Date_fin ? 'border-red-500' : 'border-gray-300'}`}
              />
              {formErrors.Date_fin && <p className="mt-1 text-sm text-red-600">{formErrors.Date_fin}</p>}
            </div>

            {/* Montant total */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Montant total (Ar) *
              </label>
              <input
                type="number"
                value={formData.Montant}
                onChange={(e) => setFormData({ ...formData, Montant: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Montant ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="0"
              />
              {formErrors.Montant && <p className="mt-1 text-sm text-red-600">{formErrors.Montant}</p>}
            </div>

            {/* Montant avance */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Montant avance (Ar)
              </label>
              <input
                type="number"
                value={formData.Montant_avance}
                onChange={(e) => setFormData({ ...formData, Montant_avance: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="0"
              />
            </div>

            {/* Montant reste */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Montant reste (Ar)
              </label>
              <input
                type="number"
                value={formData.Montant_reste}
                onChange={(e) => setFormData({ ...formData, Montant_reste: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="0"
              />
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut du paiement *
              </label>
              <select
                value={formData.Statut}
                onChange={(e) => setFormData({ ...formData, Statut: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Statut ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="Acompte versé">Avance à Payé</option>
                <option value="Vendu">Vendu</option>
              </select>
              {formErrors.Statut && <p className="mt-1 text-sm text-red-600">{formErrors.Statut}</p>}
            </div>

            {/* Locataire */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Locataire *
              </label>
              <select
                value={formData.Id_pre}
                onChange={(e) => setFormData({ ...formData, Id_pre: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Id_pre ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">Sélectionner un locataire</option>
                {preneurs.map((p) => (
                  <option key={p.Id_pre} value={p.Id_pre}>
                    {p.Representant} - {p.Nom_org}
                  </option>
                ))}
              </select>
              {formErrors.Id_pre && <p className="mt-1 text-sm text-red-600">{formErrors.Id_pre}</p>}
            </div>

            {/* Bailleur */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bailleur *
              </label>
              <select
                value={formData.Id_bail}
                onChange={(e) => setFormData({ ...formData, Id_bail: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                  ${formErrors.Id_bail ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">Sélectionner un bailleur</option>
                {bailleurs.map((b) => (
                  <option key={b.Id_bail} value={b.Id_bail}>
                    {b.Representant} - {b.Nom_struct}
                  </option>
                ))}
              </select>
              {formErrors.Id_bail && <p className="mt-1 text-sm text-red-600">{formErrors.Id_bail}</p>}
            </div>

            {/* Délai de désinstallation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Délai de désinstallation
              </label>
              <input
                type="text"
                value={formData.Delai_des}
                onChange={(e) => setFormData({ ...formData, Delai_des: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="Ex: 12 h après l'événement"
              />
            </div>

            {/* Pénalités */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pénalités
              </label>
              <input
                type="text"
                value={formData.Penalites}
                onChange={(e) => setFormData({ ...formData, Penalites: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="Ex: Amende en cas de retard"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-6 mt-4 border-t border-gray-200">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <FaSave />
              {isEdit ? 'Mettre à jour' : 'Enregistrer'}
            </button>
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium"
            >
              <FaTimes />
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Rendu du tableau
  const renderTable = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-gray-500">
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">ID Location</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">N° Facture</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Type</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">Objet</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">Lieu</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">Date Début</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden xl:table-cell">Date Fin</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">Montant</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Statut</th>
              <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLocations.map((location) => (
              <tr key={location.Id_loc} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg text-xs font-mono">
                    {location.Id_loc}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">
                  {location.Id_fact || 'N/A'}
                </td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                  {location.Type}
                </td>
                <td className="px-4 py-3 font-medium text-[#2c3e50] max-w-[150px] truncate">
                  {location.Objet}
                </td>
                <td className="px-4 py-3 text-gray-500 hidden lg:table-cell max-w-[150px] truncate">
                  {location.Place}
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs hidden xl:table-cell">
                  {location.Date_deb}
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs hidden xl:table-cell">
                  {location.Date_fin}
                </td>
                <td className="px-4 py-3 font-semibold text-[#2c3e50]">
                  {location.Montant.toLocaleString()} Ar
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    location.Statut === 'Vendu' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {location.Statut}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleEdit(location)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <FaEdit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(location.Id_loc)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <FaTrash size={14} />
                    </button>
                    {/* Nouveau bouton Facturer */}
                    <button
                      onClick={() => handleFacturer(location)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Facturer"
                    >
                      <FaFileInvoice size={14} />
                    </button>
                    <button
                      onClick={() => {
                        const encodedId = encodeURIComponent(location.Id_loc);
                        router.push(`/locations/contrat/${encodedId}` as any);
                      }}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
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

      {filteredLocations.length === 0 && !loading && (
        <div className="text-center py-12">
          <FaFileAlt className="text-4xl text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Aucune location trouvée</p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-2 text-blue-600 hover:text-blue-700 text-sm"
            >
              Effacer la recherche
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Messages */}
      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-3 animate-fade-in">
          <span className="text-xl">✅</span>
          {successMessage}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">❌</span>
            {error}
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#2c3e50] flex items-center gap-3">
            <FaFileAlt className="text-blue-600" />
            Locations
          </h1>
          <p className="text-gray-500 mt-1">Gestion des locations</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchLocations}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2 text-gray-700"
          >
            <FaSync className={loading ? 'animate-spin' : ''} />
            Actualiser
          </button>
          <button
            onClick={handleAddNew}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2 text-white font-medium shadow-sm hover:shadow-md"
          >
            <FaPlus size={14} />
            Nouvelle location
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par type, objet ou lieu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FaTimes size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total locations</p>
          <p className="text-2xl font-bold text-[#2c3e50]">{filteredLocations.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Résultats trouvés</p>
          <p className="text-2xl font-bold text-blue-600">{filteredLocations.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Vendues</p>
          <p className="text-2xl font-bold text-green-600">
            {filteredLocations.filter(l => l.Statut === 'Vendu').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Acompte versé</p>
          <p className="text-2xl font-bold text-blue-600">
            {filteredLocations.filter(l => l.Statut === 'Acompte versé').length}
          </p>
        </div>
      </div>

      {/* Tableau */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      ) : (
        renderTable()
      )}

      {/* Modal du formulaire */}
      {isFormOpen && renderForm()}
    </div>
  );
}