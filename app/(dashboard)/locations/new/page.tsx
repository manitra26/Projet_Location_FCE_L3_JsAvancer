import Link from 'next/link';
import { FaArrowLeft, FaPlus } from 'react-icons/fa';

export default function NewLocationPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center gap-3 mb-4 text-[#2c3e50]">
          <FaPlus className="text-blue-600" />
          <h1 className="text-2xl font-bold">Nouvelle location</h1>
        </div>
        <p className="text-gray-600 mb-6">
          Cette page est disponible pour satisfaire le routage Next.js. La création
          des locations se fait actuellement depuis la page principale des locations.
        </p>
        <Link
          href="/locations"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          <FaArrowLeft />
          Retour aux locations
        </Link>
      </div>
    </div>
  );
}
