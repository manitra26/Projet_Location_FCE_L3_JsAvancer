/**
 * Types et Interfaces du Backend
 */

// Bailleur (Propriétaire/Structure)
export interface Bailleur {
  Id_bail: string;
  Nom_struct: string;
  Representant?: string;
}

export interface CreateBailleurRequest {
  nom_struct: string;
  representant?: string;
}

export interface UpdateBailleurRequest {
  id: string;
  nom_struct: string;
  representant?: string;
}

// Preneur (Locataire/Organisation)
export interface Preneur {
  Id_pre: string;
  Nom_org: string;
  Representant?: string;
  Adresse?: string;
}

export interface CreatePreneurRequest {
  nom_org: string;
  representant?: string;
  adresse?: string;
}

export interface UpdatePreneurRequest {
  id: string;
  nom_org: string;
  representant?: string;
  adresse?: string;
}

// Location (Contrat de location)
export interface Location {
  Id_loc: string;
  Type?: string;
  Objet?: string;
  Place?: string;
  Date_deb?: Date;
  Date_fin?: Date;
  Montant?: number;
  Statut?: string;
  Id_pre: string;
  Id_bail: string;
  Id_con?: string;
  Nom_org?: string;
  Nom_struct?: string;
  Representant?: string;
}

export interface CreateLocationRequest {
  type?: string;
  objet?: string;
  place?: string;
  date_deb: string;
  date_fin?: string;
  montant?: number;
  statut?: string;
  id_pre: string;
  id_bail: string;
}

export interface UpdateLocationRequest {
  id: string;
  type?: string;
  objet?: string;
  place?: string;
  date_deb?: string;
  date_fin?: string;
  montant?: number;
  statut?: string;
  id_pre?: string;
  id_bail?: string;
}

// Facture (Facture/Invoice)
export interface Facture {
  Id_fact: string;
  Id_loc: string;
  Montant_avance?: number;
  Montant_reste?: number;
  Date_emission?: Date;
  Date_echeance?: Date;
  Statut_paiement?: string;
  [key: string]: any;
}

export interface CreateFactureRequest {
  id_loc: string;
  montant_avance?: number;
  montant_reste?: number;
  date_emission?: string;
  date_echeance?: string;
  statut_paiement?: string;
  [key: string]: any;
}

export interface UpdateFactureRequest {
  id: string;
  [key: string]: any;
}

// Conditions
export interface Conditions {
  Id_con: number;
  Id_loc: string;
  Delai_des?: string;
  Penalites?: string;
}

// Corbeille (Trash)
export interface Corbeille {
  id: number;
  table_origine: string;
  id_origine: string;
  donnees: any;
  date_suppression: Date;
  supprime_par?: string;
}

// Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  total?: number;
  message?: string;
  error?: string;
}
