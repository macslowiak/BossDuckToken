import { NextResponse } from 'next/server';
import { getTokenMetadata } from '@/lib/solana';
import { getAllConfigValues } from '@/lib/admin';

/**
 * GET /api/config/token-metadata
 * Returns token name and symbol fetched from blockchain
 */
export async function GET() {
  try {
    const config = await getAllConfigValues();
    const tokenAddress = config.tokenAddress || '';
    
    if (!tokenAddress) {
      return NextResponse.json({
        tokenName: null,
        tokenSymbol: null,
      });
    }

    const metadata = await getTokenMetadata(tokenAddress);
    
    return NextResponse.json({
      tokenName: metadata.name,
      tokenSymbol: metadata.symbol,
    });
  } catch (error: any) {
    console.error('Error fetching token metadata:', error);
    return NextResponse.json({
      tokenName: null,
      tokenSymbol: null,
    });
  }
}

