import { NextRequest, NextResponse } from "next/server";
import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "location_fce",
};

interface DbHealthStatus {
  status: "connected" | "disconnected" | "error";
  message: string;
  timestamp: string;
}

// Database health check
export async function GET(request: NextRequest) {
  const response: DbHealthStatus = {
    status: "connected",
    message: "Database is healthy",
    timestamp: new Date().toISOString(),
  };

  try {
    const connection = await mysql.createConnection(dbConfig);
    await connection.ping();
    await connection.end();
  } catch (error) {
    response.status = "error";
    response.message = `Database connection failed: ${error instanceof Error ? error.message : "Unknown error"}`;
  }

  return NextResponse.json(response, {
    status: response.status === "error" ? 500 : 200,
  });
}
