import { NextRequest, NextResponse } from "next/server";

// Health check endpoint
export async function GET(request: NextRequest) {
  return NextResponse.json(
    {
      status: "ok",
      message: "API is running",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    },
    { status: 200 }
  );
}
