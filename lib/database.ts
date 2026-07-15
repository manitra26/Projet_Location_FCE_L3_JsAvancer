/**
 * Database Configuration Centralisée
 * Fichier pour gérer la connexion et la configuration de la base de données
 */

import mysql from "mysql2/promise";

export const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "Manuel",
  password: process.env.DB_PASSWORD || "$0381923081",
  database: process.env.DB_NAME || "location_fce",
  port: parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

/**
 * Crée un pool de connexions MySQL
 */
export const createPool = () => {
  return mysql.createPool(dbConfig);
};

/**
 * Crée une connexion unique
 */
export const createConnection = async () => {
  return await mysql.createConnection(dbConfig);
};

/**
 * Effectue une requête avec gestion d'erreur
 */
export const executeQuery = async (
  query: string,
  params: any[] = []
) => {
  const connection = await createConnection();
  try {
    const [result] = await connection.execute(query, params);
    return result;
  } catch (error) {
    throw error;
  } finally {
    await connection.end();
  }
};
