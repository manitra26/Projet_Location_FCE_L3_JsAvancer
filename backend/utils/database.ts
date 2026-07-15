/**
 * Utilitaires de Base de Données
 * Gestion centralisée de la connexion MySQL
 */

import mysql from "mysql2/promise";
import type { Connection } from "mysql2/promise";

export const dbConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "Manuel",
  password: process.env.DB_PASSWORD || "$0381923081$",
  database: process.env.DB_NAME || "location_fce",
  port: parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

/**
 * Crée une connexion MySQL
 */
export const getConnection = async (): Promise<Connection> => {
  try {
    return await mysql.createConnection(dbConfig);
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
};

/**
 * Effectue une requête SELECT
 */
export const executeSelect = async (
  query: string,
  params: any[] = []
): Promise<any[]> => {
  const connection = await getConnection();
  try {
    const [results] = await connection.execute(query, params);
    return results as any[];
  } finally {
    await connection.end();
  }
};

/**
 * Effectue une requête INSERT
 */
export const executeInsert = async (
  query: string,
  params: any[] = []
): Promise<any> => {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(query, params);
    return result;
  } finally {
    await connection.end();
  }
};

/**
 * Effectue une requête UPDATE
 */
export const executeUpdate = async (
  query: string,
  params: any[] = []
): Promise<any> => {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(query, params);
    return result;
  } finally {
    await connection.end();
  }
};

/**
 * Effectue une requête DELETE
 */
export const executeDelete = async (
  query: string,
  params: any[] = []
): Promise<any> => {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(query, params);
    return result;
  } finally {
    await connection.end();
  }
};

/**
 * Génère un ID unique
 */
export const generateId = (prefix: string): string => {
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}_${random}`;
};

/**
 * Formate les données pour la base de données
 */
export const formatForDb = (data: any): any => {
  const formatted = { ...data };
  for (const key in formatted) {
    if (formatted[key] === undefined || formatted[key] === "") {
      formatted[key] = null;
    }
  }
  return formatted;
};
