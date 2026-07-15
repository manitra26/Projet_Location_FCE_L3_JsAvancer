"use client";

import { FiEdit2, FiTrash2 } from "react-icons/fi";

interface Bailleur {
  Id_bail: string;
  Nom_struct: string;
  Representant: string;
}

interface BailleurTableProps {
  bailleurs: Bailleur[];
  onEdit: (bailleur: Bailleur) => void;
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export default function BailleurTable({
  bailleurs,
  onEdit,
  onDelete,
  isLoading = false,
}: BailleurTableProps) {
  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce bailleur ?")) {
      try {
        await onDelete(id);
      } catch (error) {
        console.error("Error deleting:", error);
      }
    }
  };

  if (bailleurs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <div className="text-gray-400 text-5xl mb-4">👥</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Aucun bailleur trouvé
        </h3>
        <p className="text-gray-500">Commencez par ajouter un nouveau bailleur</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="px-6 py-4 text-left font-semibold">ID</th>
              <th className="px-6 py-4 text-left font-semibold">Structure</th>
              <th className="px-6 py-4 text-left font-semibold">Représentant</th>
              <th className="px-6 py-4 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bailleurs.map((bailleur, index) => (
              <tr
                key={bailleur.Id_bail}
                className={`${
                  index % 2 === 0 ? "bg-gray-50" : "bg-white"
                } hover:bg-gray-100 border-b border-gray-200 transition`}
              >
                <td className="px-6 py-4 font-semibold text-gray-900">
                  {bailleur.Id_bail}
                </td>
                <td className="px-6 py-4 text-gray-700">{bailleur.Nom_struct}</td>
                <td className="px-6 py-4 text-gray-700">
                  {bailleur.Representant}
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => onEdit(bailleur)}
                      className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
                      title="Modifier"
                    >
                      <FiEdit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(bailleur.Id_bail)}
                      disabled={isLoading}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 disabled:opacity-50 transition"
                      title="Supprimer"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
