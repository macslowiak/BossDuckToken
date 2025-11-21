import { NextResponse } from 'next/server';
import { getAllConfigValues } from '@/lib/admin';
import { getTokenMetadata } from '@/lib/solana';

/**
 * GET /api/config/public
 * Returns public-facing configuration (no authentication required)
 * Fetches all config values from config_properties table
 * tokenName and tokenSymbol are fetched from blockchain
 */
export async function GET() {
  try {
    const config = await getAllConfigValues();
    
    // Fetch token metadata from blockchain
    let tokenName = null;
    let tokenSymbol = null;
    if (config.tokenAddress) {
      try {
        const metadata = await getTokenMetadata(config.tokenAddress);
        tokenName = metadata.name;
        tokenSymbol = metadata.symbol;
      } catch (error) {
        console.error('Error fetching token metadata:', error);
      }
    }
    
    // Return public-facing config values only
    // Filter out server-side only configs (rateLimitRequests, priceUpdateInterval)
    return NextResponse.json({
      tokenName,
      tokenSymbol,
      xUrl: config.xUrl || null,
      telegramUrl: config.telegramUrl || null,
      tokenAddress: config.tokenAddress || null,
    });
  } catch (error: any) {
    console.error('Error fetching public config:', error);
    // Return empty config instead of error for public endpoint
    return NextResponse.json({
      tokenName: null,
      tokenSymbol: null,
      xUrl: null,
      telegramUrl: null,
      tokenAddress: null,
    });
  }
}

