import { NextRequest, NextResponse } from 'next/server';
import { getAllConfigValues } from '@/lib/admin';
import { query } from '@/lib/db';

/**
 * GET /api/dexscreener/price
 * Returns token price data from database (updated periodically by background job)
 * Uses tokenAddress from config
 * 
 * Reference: https://docs.dexscreener.com/api/reference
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

    // Fetch price data from database
    const result = await query(
      `SELECT 
        price_usd, price_native,
        price_change_h24, price_change_h6, price_change_h1, price_change_m5,
        volume_h24, volume_h6, volume_h1, volume_m5,
        liquidity_usd, liquidity_base, liquidity_quote,
        fdv, market_cap,
        base_token_address, base_token_name, base_token_symbol,
        quote_token_address, quote_token_name, quote_token_symbol,
        pair_address, dex_id, pair_url, pair_created_at,
        txns_buys_h24, txns_sells_h24,
        txns_buys_h6, txns_sells_h6,
        txns_buys_h1, txns_sells_h1,
        txns_buys_m5, txns_sells_m5,
        metadata,
        last_updated
      FROM token_price_data
      WHERE token_address = $1`,
      [tokenAddress]
    );

    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Price data not available yet. Please wait a moment for the first update.',
      }, { status: 404 });
    }

    const row = result.rows[0];

    return NextResponse.json({
      success: true,
      priceUsd: row.price_usd || '0',
      priceNative: row.price_native || '0',
      priceChange: {
        h24: row.price_change_h24,
        h6: row.price_change_h6,
        h1: row.price_change_h1,
        m5: row.price_change_m5,
      },
      volume: {
        h24: row.volume_h24,
        h6: row.volume_h6,
        h1: row.volume_h1,
        m5: row.volume_m5,
      },
      liquidity: {
        usd: row.liquidity_usd,
        base: row.liquidity_base,
        quote: row.liquidity_quote,
      },
      fdv: row.fdv,
      marketCap: row.market_cap,
      baseToken: {
        address: row.base_token_address,
        name: row.base_token_name,
        symbol: row.base_token_symbol,
      },
      quoteToken: {
        address: row.quote_token_address,
        name: row.quote_token_name,
        symbol: row.quote_token_symbol,
      },
      pairAddress: row.pair_address,
      dexId: row.dex_id,
      pairUrl: row.pair_url,
      pairCreatedAt: row.pair_created_at,
      txns: {
        h24: { buys: row.txns_buys_h24, sells: row.txns_sells_h24 },
        h6: { buys: row.txns_buys_h6, sells: row.txns_sells_h6 },
        h1: { buys: row.txns_buys_h1, sells: row.txns_sells_h1 },
        m5: { buys: row.txns_buys_m5, sells: row.txns_sells_m5 },
      },
      metadata: row.metadata || {},
      lastUpdated: row.last_updated,
    });
  } catch (error: any) {
    console.error('DexScreener price error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch price data',
      },
      { status: 500 }
    );
  }
}

