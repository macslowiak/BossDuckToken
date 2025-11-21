import { NextRequest, NextResponse } from 'next/server';
import { getAllConfigValues } from '@/lib/admin';
import { query } from '@/lib/db';

/**
 * GET /api/dexscreener/token-symbol
 * Returns only the token symbol (base_token_symbol) from database
 * Uses tokenAddress from config
 */
export async function GET(request: NextRequest) {
  try {
    // Get token address from config
    const config = await getAllConfigValues();
    const tokenAddress = config.tokenAddress;

    if (!tokenAddress) {
      return NextResponse.json(
        { error: 'Token address not configured' },
        { status: 400 }
      );
    }

    // Fetch only token symbol from database
    const result = await query(
      `SELECT base_token_symbol
      FROM token_price_data
      WHERE token_address = $1`,
      [tokenAddress],
      true // silent = true to suppress query logging
    );

    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Token symbol not available yet. Please wait a moment for the first update.',
      }, { status: 404 });
    }

    const symbol = result.rows[0].base_token_symbol || null;

    return NextResponse.json({
      success: true,
      symbol: symbol,
    });
  } catch (error: any) {
    console.error('Token symbol fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch token symbol',
      },
      { status: 500 }
    );
  }
}

