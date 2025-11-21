import { NextResponse } from 'next/server';
import { getAllConfigValues } from '@/lib/admin';

/**
 * GET /api/config/all
 * Returns all config values (public endpoint)
 * Frontend fetches all configurable values from here
 */
export async function GET() {
  try {
    const config = await getAllConfigValues();
    
    // Add runtime environment variables that should be available to client
    const solanaNetwork = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
    
    return NextResponse.json({
      ...config,
      solanaNetwork, // Add network from runtime environment
    });
  } catch (error: any) {
    console.error('Error fetching all config values:', error);
    return NextResponse.json({}, { status: 500 });
  }
}

