// app/(dashboard)/locations/contrat/[id]/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FaPrint, FaArrowLeft } from 'react-icons/fa';

interface ContractData {
  Id_loc: string;
  Type: string;
  Objet: string;
  Place: string;
  Date_deb: string;
  Date_fin: string;
  Montant: number;
  Statut: string;
  Id_pre: string;
  Id_bail: string;
  Delai_des?: string;
  Penalites?: string;
  Id_fact?: string;
  Montant_avance?: number;
  Montant_reste?: number;
  preneur_nom?: string;
  preneur_org?: string;
  bailleur_nom?: string;
  bailleur_struct?: string;
}

export default function ContractPage() {
  const params = useParams();
  const router = useRouter();
  const contractRef = useRef<HTMLDivElement>(null);
  const [contract, setContract] = useState<ContractData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const id = params.id as string;

  useEffect(() => {
    const fetchContract = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/contract/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Contrat non trouvé');
          }
          throw new Error('Erreur lors du chargement du contrat');
        }
        const data = await response.json();
        setContract(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchContract();
    }
  }, [id]);

  // Fonction pour formater les dates en français
  const formatDateFrench = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = [
      'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
      'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Calculer la durée en jours
  const calculateDuration = (date_deb: string, date_fin: string): number => {
    if (!date_deb || !date_fin) return 0;
    const start = new Date(date_deb);
    const end = new Date(date_fin);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  };

  // Fonction pour convertir les nombres en lettres
  const nombreEnLettres = (nombre: number): string => {
    if (nombre === 0) return 'zéro';
    
    const unites = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    const dizaines = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante-dix', 'quatre-vingt', 'quatre-vingt-dix'];
    
    if (nombre < 100) {
      if (nombre < 20) {
        const specials: Record<number, string> = {
          10: 'dix', 11: 'onze', 12: 'douze', 13: 'treize',
          14: 'quatorze', 15: 'quinze', 16: 'seize'
        };
        return specials[nombre] || `${dizaines[Math.floor(nombre / 10)]}-${unites[nombre % 10]}`;
      }
      const d = Math.floor(nombre / 10);
      const u = nombre % 10;
      return u === 0 ? dizaines[d] : `${dizaines[d]}-${unites[u]}`;
    }
    
    if (nombre < 1000) {
      const c = Math.floor(nombre / 100);
      const r = nombre % 100;
      return `${c === 1 ? 'cent' : `${unites[c]} cent`}${r > 0 ? ` ${nombreEnLettres(r)}` : ''}`;
    }
    
    if (nombre < 1000000) {
      const m = Math.floor(nombre / 1000);
      const r = nombre % 1000;
      return `${m === 1 ? 'mille' : `${nombreEnLettres(m)} mille`}${r > 0 ? ` ${nombreEnLettres(r)}` : ''}`;
    }
    
    return 'nombre trop grand';
  };

  // Fonction pour imprimer
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du contrat...</p>
        </div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Erreur</h2>
          <p className="text-gray-600">{error || 'Contrat non trouvé'}</p>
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

  const duree = calculateDuration(contract.Date_deb, contract.Date_fin);
  const montantAvance = contract.Montant_avance || 0;
  const montantReste = contract.Montant_reste || contract.Montant;

  return (
    <div className="min-h-screen bg-gray-100 py-4 print:bg-white print:py-0 print:m-0 print:overflow-hidden print:h-screen">
      <div className="max-w-4xl mx-auto px-4 print:px-0 print:max-w-full print:mx-0">
        {/* Boutons d'action */}
        <div className="flex justify-end gap-3 mb-4 print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <FaPrint />
            Imprimer
          </button>
          <button
            onClick={() => router.push('/locations')}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            <FaArrowLeft />
            Retour
          </button>
        </div>

        {/* Contrat - Version optimisée pour une seule page */}
        <div 
          ref={contractRef} 
          className="bg-white shadow-lg rounded-lg print:shadow-none print:rounded-none print:w-full print:max-w-full print:mx-0"
          style={{ 
            maxWidth: '800px',
            margin: '0 auto',
            padding: '20px 25px',
            background: 'white',
            fontFamily: "'Times New Roman', Times, serif",
            lineHeight: '1.5',
            color: '#000',
            fontSize: '11.5px',
            printColorAdjust: 'exact',
            WebkitPrintColorAdjust: 'exact'
          }}
        >
          {/* En-tête */}
          <div className="flex justify-between items-start mb-4 pb-3" style={{ borderBottom: '2px solid #2980b9' }}>
            <div className="flex-shrink-0 mr-4">
              <div style={{ 
                width: '60px', 
                height: '60px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: '#f8f9fa',
                padding: '3px'
              }}>
                <img src="/images/Image2.png" alt="Logo FCE" style={{ maxWidth: '100%', maxHeight: '100%' }} />
              </div>
            </div>
            <div className="flex-1 text-right">
              <p style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>LA DIRECTION DE LA F.C.E</p>
              <p style={{ fontSize: '12px', fontWeight: 'bold', margin: 0 }}>FIANARANTSOA</p>
              <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '2px 0 0 0' }}>Convention de location de demi-parking</p>
              <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '2px 0 0 0' }}>N° {contract.Id_loc}</p>
            </div>
          </div>

          {/* Contenu - Taille réduite pour tenir sur une page */}
          <div style={{ fontSize: '10.5px', lineHeight: '1.4', textAlign: 'justify' }}>
            <p style={{ margin: '4px 0' }}>Entre les soussignés :</p>
            
            <p style={{ margin: '4px 0', paddingLeft: '20px' }}>
              D'une part, la Ligne Ferroviaire Fianarantsoa Côte Est (FCE), représentée par Monsieur {contract.bailleur_nom || 'RAJAOBELISON Rova'}, ci-après dénommée le "Bailleur",
            </p>
            
            <p style={{ margin: '4px 0', paddingLeft: '20px' }}>
              D'autre part, L'organisateur du {contract.Objet || 'événement'}, représenté par Madame ou Monsieur {contract.preneur_nom || 'non spécifié'}, ci-après dénommé le "Preneur".
            </p>
            
            <p style={{ margin: '6px 0', fontWeight: 'bold' }}>Il est convenu ce qui suit :</p>
            
            <p style={{ margin: '4px 0', fontWeight: 'bold' }}>Article 01 : Objet de la location</p>
            <p style={{ margin: '2px 0 4px 0' }}>
              Le Bailleur loue au Preneur {contract.Place || 'l\'espace'} pour une durée de {duree} jour(s), 
              du {formatDateFrench(contract.Date_deb)} au {formatDateFrench(contract.Date_fin)}, 
              en vue de l'organisation d'un {contract.Objet || 'événement'}.
            </p>
            
            <p style={{ margin: '4px 0', fontWeight: 'bold' }}>Article 02 : Tarif de location</p>
            <p style={{ margin: '2px 0 4px 0' }}>
              Le montant de la location est fixé à {contract.Montant.toLocaleString()} Ar 
              ({nombreEnLettres(contract.Montant)} Ariary).
            </p>
            
            <p style={{ margin: '4px 0', fontWeight: 'bold' }}>Article 03 : Modalités de paiement</p>
            <p style={{ margin: '2px 0 4px 0' }}>
              Le preneur s'engage à payer une avance de {montantAvance.toLocaleString()} Ar 
              ({nombreEnLettres(montantAvance)} Ariary) et le reste avant l'exploitation du lieu, 
              soit {montantReste.toLocaleString()} Ar ({nombreEnLettres(montantReste)} Ariary).
            </p>

            

            <p style={{ margin: '4px 0', fontWeight: 'bold' }}>Article 04 : Conditions d'utilisation</p>
            <p style={{ margin: '2px 0 2px 0' }}>
              Le Preneur s'engage à respecter strictement les conditions d'utilisation de l'espace mises en place par le Bailleur. 
              Ces conditions incluent, mais ne sont pas limitées à :
            </p>
            <ul style={{ margin: '2px 0 2px 0', paddingLeft: '30px', listStyle: 'disc' }}>
              <li style={{ margin: '1px 0' }}>L'entretien, le nettoyage et la remise en état du parking après utilisation.</li>
              <li style={{ margin: '1px 0' }}>Le respect des consignes de sécurité et des réglementations en vigueur.</li>
            </ul>
            <p style={{ margin: '2px 0 2px 0' }}>
              Le preneur aura {contract.Delai_des || 'la demi-journée du lendemain de l\'utilisation'} pour faire la désinstallation de leurs matériels.
            </p>
            <p style={{ margin: '2px 0 4px 0' }}>
              Tout manquement à ces obligations entraînera des sanctions prévues par la loi et pourra faire l'objet 
              de réclamations financières pour couvrir les éventuels dommages.
            </p>

            <p style={{ margin: '4px 0', fontWeight: 'bold' }}>Article 05 : Tribunal compétent</p>
            <p style={{ margin: '2px 0 4px 0' }}>
              En cas de litige relatif à l'exécution ou à l'interprétation du présent contrat, 
              les parties conviennent que le Tribunal de Première Instance de Fianarantsoa sera seul compétent.
            </p>

            <p style={{ margin: '4px 0' }}>Le présent contrat est rédigé en trois (03) exemplaires,</p>

            <p style={{ margin: '2px 0', textAlign: 'right' }}>
              Fianarantsoa le {formatDateFrench(new Date().toISOString())},
            </p>

            {/* Signatures */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginTop: '15px'
            }}>
              <div style={{ width: '45%', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '10px' }}>Le Président du</p>
                <p style={{ margin: 0, fontSize: '10px' }}>(Lu et approuvé)</p>
                <div style={{ borderTop: '1px solid #000', marginTop: '20px', paddingTop: '3px', width: '150px', marginLeft: 'auto', marginRight: 'auto' }}></div>
              </div>
              <div style={{ width: '45%', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '10px', fontWeight: 'bold' }}>LE DIRECTEUR ADJOINT</p>
                <p style={{ margin: 0, fontSize: '10px', fontWeight: 'bold' }}>DE LA FCE</p>
                <div style={{ borderTop: '1px solid #000', marginTop: '20px', paddingTop: '3px', width: '150px', marginLeft: 'auto', marginRight: 'auto' }}></div>
                <p style={{ margin: '5px 0 0 0', fontSize: '10px' }}>{contract.bailleur_nom || 'RAJAOBELISON Rova'}</p>
              </div>
            </div>
          </div>

          {/* Pied de page */}
          <div style={{ 
            marginTop: '15px',
            paddingTop: '3px',
            textAlign: 'center',
            fontSize: '9px',
            borderTop: '2px solid #2980b9',
            lineHeight: '1.2'
          }}>
            <p style={{ margin: 0, fontWeight: '500' }}>
              1, Avenue du Général Leclerc Ampasambazaha Fianarantsoa 301 – BP 1003
            </p>
            <p style={{ margin: 0, fontWeight: '500' }}>
              Tel: 020 85 001 27 – 038 92 932 14 – 034 55 499 17
            </p>
            <p style={{ margin: 0, fontWeight: '500' }}>
              Email: contact.fce@fce.mg
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          /* Cacher le header et la sidebar */
          header,
          .header,
          .sidebar,
          nav,
          aside,
          .main-header,
          .app-header,
          [class*="Header"],
          [class*="Sidebar"],
          [class*="sidebar"],
          [class*="navbar"],
          [class*="topbar"],
          .fa-bars,
          .hamburger,
          .menu-icon,
          .burger,
          .toggle-sidebar,
          button:has(svg),
          .print\\:hidden {
            display: none !important;
          }
          
          /* Reset pour l'impression */
          html, body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            font-family: 'Times New Roman', Times, serif !important;
            font-size: 10px !important;
            line-height: 1.4 !important;
            height: 100% !important;
            overflow: hidden !important;
          }
          
          .min-h-screen {
            min-height: 100% !important;
            height: 100% !important;
            overflow: hidden !important;
          }
          
          .bg-gray-100 {
            background: white !important;
          }
          
          .py-4 {
            padding-top: 0 !important;
            padding-bottom: 0 !important;
          }
          
          .max-w-4xl {
            max-width: 100% !important;
          }
          
          .px-4 {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          
          .print\\:px-0 {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          
          .print\\:py-0 {
            padding-top: 0 !important;
            padding-bottom: 0 !important;
          }
          
          .print\\:max-w-full {
            max-width: 100% !important;
          }
          
          .print\\:mx-0 {
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          
          .print\\:m-0 {
            margin: 0 !important;
          }
          
          .print\\:overflow-hidden {
            overflow: hidden !important;
          }
          
          .print\\:h-screen {
            height: 100vh !important;
          }
          
          .shadow-lg {
            box-shadow: none !important;
          }
          
          .rounded-lg {
            border-radius: 0 !important;
          }
          
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          
          .print\\:rounded-none {
            border-radius: 0 !important;
          }
          
          .print\\:bg-white {
            background: white !important;
          }
          
          .print\\:w-full {
            width: 100% !important;
          }
          
          .print\\:max-w-full {
            max-width: 100% !important;
          }
          
          /* Forcer une seule page */
          .contract-container {
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }
          
          p, ul, li, div {
            page-break-inside: avoid !important;
          }
          
          @page {
            margin: 5mm 8mm;
            size: A4;
          }
        }
      `}</style>
    </div>
  );
}