"use client";

import { useState, useEffect } from "react";
import { FiSave, FiX } from "react-icons/fi";

interface BailleurFormProps {
  onSubmit: (data: { nom_struct: string; representant: string; id?: string }) => Promise<void>;
  initialData?: { id: string; nom_struct: string; representant: string } | null;
  isLoading?: boolean;
  isEditing?: boolean;
}

export default function BailleurForm({
  onSubmit,
  initialData,
  isLoading = false,
  isEditing = false,
}: BailleurFormProps) {
  const [formData, setFormData] = useState({
    nom_struct: initialData?.nom_struct || "",
    representant: initialData?.representant || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nom_struct: initialData.nom_struct,
        representant: initialData.representant,
      });
    } else {
      setFormData({ nom_struct: "", representant: "" });
    }
    setErrors({});
  }, [initialData]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nom_struct.trim()) {
      newErrors.nom_struct = "Le nom de la structure est requis";
    } else if (formData.nom_struct.trim().length < 2) {
      newErrors.nom_struct = "Le nom doit contenir au moins 2 caractères";
    } else if (!/^[A-Za-zÀ-ÿ0-9\s'()-]+$/.test(formData.nom_struct)) {
      newErrors.nom_struct =
        "Caractères non autorisés (lettres, chiffres, espaces, tirets, apostrophes)";
    }

    if (!formData.representant.trim()) {
      newErrors.representant = "Le nom du représentant est requis";
    } else if (formData.representant.trim().length < 2) {
      newErrors.representant = "Le nom doit contenir au moins 2 caractères";
    } else if (!/^[A-Za-zÀ-ÿ0-9\s'()-]+$/.test(formData.representant)) {
      newErrors.representant =
        "Caractères non autorisés (lettres, chiffres, espaces, tirets, apostrophes)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        ...formData,
        id: initialData?.id,
      });
      if (!isEditing) {
        setFormData({ nom_struct: "", representant: "" });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      <div className="space-y-6">
        <div>
          <label htmlFor="nom_struct" className="block text-sm font-medium text-gray-700 mb-2">
            Nom Structure
          </label>
          <input
            type="text"
            id="nom_struct"
            value={formData.nom_struct}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                nom_struct: e.target.value,
              }))
            }
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              errors.nom_struct
                ? "border-red-500 focus:ring-red-500"
                : "border-gray-300 focus:ring-blue-500"
            }`}
            placeholder="Entrez le nom de la structure"
          />
          {errors.nom_struct && (
            <p className="mt-1 text-sm text-red-500">{errors.nom_struct}</p>
          )}
        </div>

        <div>
          <label htmlFor="representant" className="block text-sm font-medium text-gray-700 mb-2">
            Représentant
          </label>
          <input
            type="text"
            id="representant"
            value={formData.representant}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                representant: e.target.value,
              }))
            }
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              errors.representant
                ? "border-red-500 focus:ring-red-500"
                : "border-gray-300 focus:ring-blue-500"
            }`}
            placeholder="Entrez le nom du représentant"
          />
          {errors.representant && (
            <p className="mt-1 text-sm text-red-500">{errors.representant}</p>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 transition"
          >
            <FiSave /> {isLoading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </form>
  );
}
