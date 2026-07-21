'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FaArrowLeft, FaPrint } from 'react-icons/fa';

type FactureDetail = {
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
  preneur_nom?: string;
  preneur_adresse?: string;
  bailleur_nom?: string;
  objet_location?: string;
  place_location?: string;
  montant_location?: number;
  adresse_preneur?: string;
};

const months = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre'
];

function formatFrenchDate(dateValue?: string): string {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;
  return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function numberToWords(n: number): string {
  if (n === 0) return 'zéro';

  const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
  const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante-dix', 'quatre-vingt', 'quatre-vingt-dix'];

  const convertHundreds = (num: number): string => {
    let result = '';
    const hundred = Math.floor(num / 100);
    const rest = num % 100;

    if (hundred > 0) {
      result += hundred === 1 ? 'cent' : `${units[hundred]} cent`;
      if (rest > 0) result += ' ';
    }

    if (rest >= 20) {
      const ten = Math.floor(rest / 10);
      const unit = rest % 10;
      if (rest < 70 || rest >= 80) {
        result += tens[ten];
        if (unit > 0) result += `-${units[unit]}`;
      } else {
        result += 'soixante';
        const remainder = rest - 60;
        if (remainder > 0) result += `-${teens[remainder - 10] || units[remainder]}`;
      }
    } else if (rest >= 10) {
      result += teens[rest - 10];
    } else if (rest > 0) {
      result += units[rest];
    }

    return result.trim();
  };

  let result = '';
  const millions = Math.floor(n / 1000000);
  const thousands = Math.floor((n % 1000000) / 1000);
  const rest = n % 1000;

  if (millions > 0) {
    result += `${convertHundreds(millions)} million${millions > 1 ? 's' : ''}`;
  }

  if (thousands > 0) {
    if (result) result += ' ';
    result += thousands === 1 ? 'mille' : `${convertHundreds(thousands)} mille`;
  }

  if (rest > 0) {
    if (result) result += ' ';
    result += convertHundreds(rest);
  }

  return result.trim();
}

export default function FacturePrintPage() {
  const params = useParams();
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const [facture, setFacture] = useState<FactureDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const id = params.id as string;

  useEffect(() => {
    const loadFacture = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/factures?id_fact=${encodeURIComponent(id)}`);

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error || 'Erreur lors du chargement de la facture');
        }

        const data = await response.json();
        setFacture(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadFacture();
    }
  }, [id]);

  useEffect(() => {
    if (!facture || loading) return;
    const timer = window.setTimeout(() => window.print(), 350);
    return () => window.clearTimeout(timer);
  }, [facture, loading]);

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto" />
          <p className="mt-4 text-gray-600">Chargement de la facture...</p>
        </div>
      </div>
    );
  }

  if (error || !facture) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl text-red-500 mb-4">⚠️</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">Erreur</h1>
          <p className="text-gray-600">{error || 'Facture introuvable'}</p>
          <button
            onClick={() => router.push('/factures')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FaArrowLeft />
            Retour aux factures
          </button>
        </div>
      </div>
    );
  }

  const montantTotal = facture.montant_location ?? facture.Montant_hors_taxe ?? 0;
  const montantHT = facture.Montant_hors_taxe ?? 0;
  const tva = facture.TVA_20 ?? 0;
  const frais = facture.Frais_banquaires ?? 0;
  const montantAvance = facture.Montant_avance ?? 0;
  const montantReste = facture.Montant_reste ?? 0;
  const dateEmission = formatFrenchDate(facture.Date_emission);
  const destination = facture.Destination || facture.place_location || 'N/A';

  return (
    <div className="min-h-screen bg-gray-100 py-4 print:bg-white print:py-0 print:m-0">
      <div className="max-w-4xl mx-auto px-4 print:px-0 print:max-w-full">
        <div className="flex justify-end gap-3 mb-4 print:hidden">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md"
          >
            <FaPrint />
            Imprimer
          </button>
          <button
            onClick={() => router.push(`/factures?locationId=${encodeURIComponent(facture.Id_loc)}`)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
          >
            <FaArrowLeft />
            Retour
          </button>
        </div>

        <div
          ref={printRef}
          className="bg-white shadow-lg rounded-lg print:shadow-none print:rounded-none print:w-full"
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            padding: '24px 28px',
            fontFamily: "'Times New Roman', Times, serif",
            color: '#000',
            fontSize: '11.5px',
            lineHeight: 1.45,
            printColorAdjust: 'exact',
            WebkitPrintColorAdjust: 'exact'
          }}
        >
          <div className="flex items-start justify-between pb-4 mb-4" style={{ borderBottom: '2px solid #2980b9' }}>
            <div className="flex-shrink-0 mr-4">
              <div style={{ width: '70px', height: '70px', backgroundColor: '#f8f9fa', padding: '4px' }}>
                <img src="/images/Image2.png" alt="Logo FCE" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            </div>
            <div className="flex-1 text-center">
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>RESEAU NATIONAL DES CHEMINS</p>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>DE FER MALAGASY</p>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: 700 }}>DIRECTION DE LA F.C.E</p>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', fontWeight: 700 }}>LIGNE FERROVIAIRE FIANARANTSOA COTE_EST</p>
            </div>
            <div className="text-right" style={{ minWidth: '180px' }}>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700 }}>DM : {facture.DM || 'N/A'}</p>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700 }}>Facture N° : {facture.Id_fact}</p>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700 }}>Exercice : {facture.Exercice || new Date().getFullYear()}</p>
              <p style={{ margin: 0, fontSize: '12px', fontWeight: 700 }}>Mois : {facture.Mois || 'N/A'}</p>
            </div>
          </div>

          <table className="w-full border-collapse mb-4" style={{ fontSize: '11.5px' }}>
            <tbody>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50" style={{ width: '30%' }}>Compte à débuter</th>
                <td className="border border-black px-2 py-2">{facture.Compte_A_Debuter || 'N/A'}</td>
                <td className="border border-black px-2 py-2 text-right" style={{ width: '25%' }}>{montantTotal.toLocaleString()} Ar</td>
                <td className="border border-black px-2 py-2" rowSpan={5} style={{ width: '25%', verticalAlign: 'top' }}>
                  <strong>{facture.preneur_nom || 'N/A'}</strong>
                  <div className="mt-1">{facture.preneur_adresse || facture.adresse_preneur || 'N/A'}</div>
                </td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Convention N°</th>
                <td className="border border-black px-2 py-2" colSpan={2}>{facture.Id_loc}</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Code gare</th>
                <td className="border border-black px-2 py-2" colSpan={2}>{facture.Code_gare || 'N/A'}</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Départ</th>
                <td className="border border-black px-2 py-2" colSpan={2}>{facture.Depart || 'N/A'}</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Destination</th>
                <td className="border border-black px-2 py-2" colSpan={2}>{destination}</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Compte à créditer</th>
                <td className="border border-black px-2 py-2" colSpan={3}>Ambalapaiso FIA FIANARANTSOA</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Montant hors taxe</th>
                <td className="border border-black px-2 py-2" colSpan={3}>{montantHT.toLocaleString()} Ar</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">TVA 20%</th>
                <td className="border border-black px-2 py-2" colSpan={3}>{tva.toLocaleString()} Ar</td>
              </tr>
              <tr>
                <th className="border border-black px-2 py-2 text-left bg-gray-50">Frais bancaire</th>
                <td className="border border-black px-2 py-2" colSpan={3}>{frais.toLocaleString()} Ar</td>
              </tr>
            </tbody>
          </table>

          <div className="space-y-2" style={{ fontSize: '11.5px' }}>
            <p className="font-bold">RÉFÉRENCE</p>
            <p className="font-bold">LIBELLES</p>
            <p>Location Parking VU FIA</p>
            <p>Mois de {facture.Mois || 'N/A'}</p>
            <p className="font-bold">Location : LIBELLES</p>
            <p>Montant (Ar) : {montantTotal.toLocaleString()}</p>
            <p>A régulariser avant dix (10) jours après la réception de la présente facture</p>

            <p className="mt-4">
              <strong>{facture.preneur_nom || 'N/A'}</strong>
              <br />
              {facture.preneur_adresse || facture.adresse_preneur || 'N/A'}
            </p>

            <p className="mt-4">Fait à Fianarantsoa, le {dateEmission}</p>

            <div className="flex justify-between mt-8">
              <div className="w-[45%] text-center">
                <p className="mb-0">Le Directeur Adjoint de la F.C.E</p>
                <div className="mt-12 border-t border-black mx-auto w-48 pt-1" />
                <p className="mt-1">{facture.bailleur_nom || 'RAJAOBELISON Rova'}</p>
              </div>
              <div className="w-[45%] text-center">
                <p className="mb-0">Le Chef de Service Patrimoine</p>
                <div className="mt-12 border-t border-black mx-auto w-48 pt-1" />
                <p className="mt-1">{facture.Nom_Responsable_Patrimoine || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-2 text-center border-t-2 border-blue-700" style={{ fontSize: '10px', lineHeight: 1.2 }}>
            <p className="m-0">1, Avenue du Général Leclerc Ampasambazaha Fianarantsoa 301 - BP 1003</p>
            <p className="m-0">Tel: 020 85 001 27 - 038 92 932 14 - 034 55 499 17</p>
            <p className="m-0">Email: contact.fce@fce.mg</p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          html, body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            font-family: 'Times New Roman', Times, serif !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .bg-gray-100 {
            background: white !important;
          }
          @page {
            size: A4;
            margin: 8mm;
          }
        }
      `}</style>
    </div>
  );
}
