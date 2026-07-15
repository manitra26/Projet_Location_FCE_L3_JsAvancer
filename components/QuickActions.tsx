import Link from "next/link";
import { FiEdit3, FiEye, FiTrash2 } from "react-icons/fi";

export default function QuickActions() {
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-6 text-gray-900">Actions rapides</h2>
      <div className="flex flex-wrap gap-4">
        <Link
          href="/locations/new"
          className="btn-primary flex items-center gap-2"
        >
          <FiEdit3 /> Gérer les locations
        </Link>
        <Link
          href="/factures"
          className="btn-primary flex items-center gap-2"
        >
          <FiEye /> Voir les factures
        </Link>
        <button className="btn-danger flex items-center gap-2">
          <FiTrash2 /> Voir la corbeille
        </button>
      </div>
    </div>
  );
}
