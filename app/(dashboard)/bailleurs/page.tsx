"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FiArrowLeft, FiRefreshCw, FiSearch, FiPlus } from "react-icons/fi";
import BailleurForm from "@/components/BailleurForm";
import BailleurTable from "@/components/BailleurTable";

interface Bailleur {
  Id_bail: string;
  Nom_struct: string;
  Representant: string;
}

export default function BailleursPage() {
  const [bailleurs, setBailleurs] = useState<Bailleur[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [editingBailleur, setEditingBailleur] = useState<Bailleur | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch bailleurs
  const fetchBailleurs = async (searchQuery = "") => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);

      const response = await fetch(`/api/bailleurs?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch");

      const data = await response.json();
      setBailleurs(data);
    } catch (error) {
      console.error("Error fetching bailleurs:", error);
      setErrorMessage("Erreur lors du chargement des bailleurs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBailleurs();
  }, []);

  // Handle form submit
  const handleFormSubmit = async (data: {
    nom_struct: string;
    representant: string;
    id?: string;
  }) => {
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      if (data.id) {
        // Update
        const response = await fetch("/api/bailleurs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: data.id,
            nom_struct: data.nom_struct,
            representant: data.representant,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || "Erreur lors de la mise a jour");
        }
        setSuccessMessage("Bailleur mis à jour avec succès");
      } else {
        // Create
        const response = await fetch("/api/bailleurs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nom_struct: data.nom_struct,
            representant: data.representant,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || "Erreur lors de la creation");
        }
        setSuccessMessage("Bailleur créé avec succès");
      }

      setEditingBailleur(null);
      await fetchBailleurs(search);

      // Hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error submitting form:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Erreur lors de l'enregistrement du bailleur"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch("/api/bailleurs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error("Failed to delete");

      setSuccessMessage("Bailleur supprimé avec succès");
      await fetchBailleurs(search);

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error deleting:", error);
      setErrorMessage("Erreur lors de la suppression du bailleur");
    }
  };

  // Handle search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchBailleurs(search);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div
        className="bg-cover bg-center h-64 flex items-center justify-center relative"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=400&fit=crop")',
        }}
      >
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="relative z-10 text-center text-white">
          <h1 className="text-4xl font-bold mb-2">Gestion des Bailleurs</h1>
          <p className="text-lg">
            Fianarantsoa Côte-Est - Système de gestion des locations
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header Buttons */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/"
            className="flex items-center gap-2 px-6 py-2.5 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition font-semibold shadow-lg"
          >
            <FiArrowLeft /> Retour
          </Link>
          <button
            onClick={() => fetchBailleurs(search)}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-400 transition font-semibold shadow-lg"
          >
            <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
            Actualiser
          </button>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-lg flex items-center gap-2">
            <span className="text-xl">✓</span> {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg flex items-center gap-2">
            <span className="text-xl">✕</span> {errorMessage}
          </div>
        )}

        {/* Add/Edit Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FiPlus /> {editingBailleur ? "Modifier" : "Ajouter"} un Bailleur
          </h2>
          <BailleurForm
            onSubmit={handleFormSubmit}
            initialData={
              editingBailleur
                ? {
                    id: editingBailleur.Id_bail,
                    nom_struct: editingBailleur.Nom_struct,
                    representant: editingBailleur.Representant,
                  }
                : null
            }
            isLoading={isSubmitting}
            isEditing={!!editingBailleur}
          />
          {editingBailleur && (
            <button
              onClick={() => setEditingBailleur(null)}
              className="mt-4 px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Annuler l'édition
            </button>
          )}
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FiSearch /> Recherche
          </h2>
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom de structure ou représentant..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:bg-gray-400 transition font-semibold flex items-center gap-2"
            >
              <FiSearch /> Rechercher
            </button>
          </form>
        </div>

        {/* Bailleurs Table */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Liste des Bailleurs
          </h2>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin inline-block">
                <FiRefreshCw size={32} />
              </div>
              <p className="text-gray-500 mt-4">Chargement...</p>
            </div>
          ) : (
            <BailleurTable
              bailleurs={bailleurs}
              onEdit={setEditingBailleur}
              onDelete={handleDelete}
              isLoading={isSubmitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
