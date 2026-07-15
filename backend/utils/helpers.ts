/**
 * Fonctions Utilitaires
 */

/**
 * Valide une chaîne de caractères
 */
export const validateString = (
  value: string,
  minLength: number = 2,
  maxLength: number = 255
): boolean => {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
};

/**
 * Valide une date
 */
export const validateDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Valide un nombre
 */
export const validateNumber = (value: any, min: number = 0): boolean => {
  const num = Number(value);
  return !isNaN(num) && num >= min;
};

/**
 * Sanitize une chaîne de caractères
 */
export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, "");
};

/**
 * Crée un message d'erreur standardisé
 */
export const createErrorMessage = (field: string, message: string): string => {
  return `${field}: ${message}`;
};

/**
 * Valide un ID (format: PREFIX_timestamp...)
 */
export const validateId = (id: string): boolean => {
  return typeof id === "string" && id.length > 0;
};

/**
 * Formate une date au format YYYY-MM-DD
 */
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

/**
 * Combine les conditions de recherche
 */
export const buildSearchQuery = (
  baseQuery: string,
  searchFields: string[],
  searchTerm: string
): { query: string; params: any[] } => {
  if (!searchTerm || searchFields.length === 0) {
    return { query: baseQuery, params: [] };
  }

  const conditions = searchFields.map(() => "? LIKE ?").join(" OR ");
  const params = searchFields.flatMap(() => [searchTerm, `%${searchTerm}%`]);

  return {
    query: `${baseQuery} WHERE ${conditions}`,
    params,
  };
};
