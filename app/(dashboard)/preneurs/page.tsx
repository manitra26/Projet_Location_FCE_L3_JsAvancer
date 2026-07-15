// app/(dashboard)/preneurs/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch, 
  FaSave, 
  FaTimes, 
  FaSync, 
  FaUsers,
  FaArrowLeft,
  FaUserTie,
  FaBuilding,
  FaMapMarkerAlt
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
      setPreneurs(data);
      setFilteredPreneurs(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  // Charger au montage et quand la recherche change
  useEffect(() => {
    fetchPreneurs();
  }, [searchTerm]);

  // Filtrer en temps réel
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredPreneurs(preneurs);
    } else {
      const filtered = preneurs.filter(p =>
        p.Nom_org.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.Representant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.Id_pre.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPreneurs(filtered);
    }
  }, [searchTerm, preneurs]);

  // Validation du formulaire
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof PreneurFormData, string>> = {};

    // Validation Nom Organisation
    if (!formData.Nom_org.trim()) {
      errors.Nom_org = 'Le nom de l\'organisation est requis';
    } else if (formData.Nom_org.length < 2) {
      errors.Nom_org = 'Le nom doit contenir au moins 2 caractères';
    } else if (!/^[A-Za-zÀ-ÿ0-9\s'-,.]+$/.test(formData.Nom_org.trim())) {
      errors.Nom_org = 'Caractères non autorisés';
    } else if (/^\d+$/.test(formData.Nom_org.trim())) {
      errors.Nom_org = 'Le nom ne peut pas être uniquement des chiffres';
    }

    // Validation Représentant
    if (!formData.Representant.trim()) {
      errors.Representant = 'Le nom du représentant est requis';
    } else if (formData.Representant.length < 2) {
      errors.Representant = 'Le nom doit contenir au moins 2 caractères';
    } else if (!/^[A-Za-zÀ-ÿ0-9\s'-,.]+$/.test(formData.Representant.trim())) {
      errors.Representant = 'Caractères non autorisés';
    }

    // Validation Adresse
    if (!formData.Adresse.trim()) {
      errors.Adresse = 'L\'adresse est requise';
    } else if (formData.Adresse.length < 5) {
      errors.Adresse = 'L\'adresse doit contenir au moins 5 caractères';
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

      // Effacer le message après 3 secondes
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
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

  // Rendu du formulaire
  const renderForm = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c3e50] flex items-center gap-2">
              {isEdit ? <FaEdit className="text-blue-500" /> : <FaPlus className="text-green-500" />}
              {isEdit ? 'Modifier le preneur' : 'Ajouter un preneur'}
            </h2>
            <button
              onClick={handleCloseForm}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaTimes className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaBuilding className="inline mr-2" />
              Nom de l'organisation *
            </label>
            <input
              type="text"
              value={formData.Nom_org}
              onChange={(e) => setFormData({ ...formData, Nom_org: e.target.value })}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                ${formErrors.Nom_org ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
              placeholder="Ex: Evennement TAFITASOA"
            />
            {formErrors.Nom_org && (
              <p className="mt-1 text-sm text-red-600">{formErrors.Nom_org}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaUserTie className="inline mr-2" />
              Représentant *
            </label>
            <input
              type="text"
              value={formData.Representant}
              onChange={(e) => setFormData({ ...formData, Representant: e.target.value })}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                ${formErrors.Representant ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
              placeholder="Ex: RAKOTONIRINA Tahiry Niaina"
            />
            {formErrors.Representant && (
              <p className="mt-1 text-sm text-red-600">{formErrors.Representant}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaMapMarkerAlt className="inline mr-2" />
              Adresse *
            </label>
            <textarea
              value={formData.Adresse}
              onChange={(e) => setFormData({ ...formData, Adresse: e.target.value })}
              rows={3}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none
                ${formErrors.Adresse ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
              placeholder="Ex: FIA Fianarantsoa"
            />
            {formErrors.Adresse && (
              <p className="mt-1 text-sm text-red-600">{formErrors.Adresse}</p>
            )}
          </div>

          <input type="hidden" name="Id_pre" value={formData.Id_pre || ''} />

          <div className="flex gap-3 pt-4 border-t border-gray-200">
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
              <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wider">Organisation</th>
              <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">Représentant</th>
              <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">Adresse</th>
              <th className="px-6 py-3 font-semibold text-xs uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredPreneurs.map((preneur) => (
              <tr key={preneur.Id_pre} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg text-xs font-mono">
                    {preneur.Id_pre}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-[#2c3e50]">
                  {preneur.Nom_org}
                </td>
                <td className="px-6 py-4 text-gray-600 hidden md:table-cell">
                  {preneur.Representant || 'N/A'}
                </td>
                <td className="px-6 py-4 text-gray-500 text-sm hidden lg:table-cell max-w-[200px] truncate">
                  {preneur.Adresse || 'N/A'}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleEdit(preneur)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <FaEdit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(preneur.Id_pre)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <FaTrash size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredPreneurs.length === 0 && !loading && (
        <div className="text-center py-12">
          <FaUsers className="text-4xl text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Aucun preneur trouvé</p>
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
            <FaUsers className="text-blue-600" />
            Preneurs
          </h1>
          <p className="text-gray-500 mt-1">Gestion des organisations preneuses</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchPreneurs}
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
            Nouveau preneur
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, représentant ou adresse..."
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
          <p className="text-sm text-gray-500">Total preneurs</p>
          <p className="text-2xl font-bold text-[#2c3e50]">{filteredPreneurs.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Résultats trouvés</p>
          <p className="text-2xl font-bold text-blue-600">{filteredPreneurs.length}</p>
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