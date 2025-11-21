/**
 * Token Price Updater Service
 * Fetches token price data from DexScreener API and stores it in the database
 * Runs at configurable interval (configurable via admin panel)
 */

import { getAllConfigValues } from './admin';
import { query } from './db';
import { logger } from './logger';

const DEFAULT_UPDATE_INTERVAL_MS = 30000; // Default interval (configurable)
const MIN_UPDATE_INTERVAL_MS = 10000; // Minimum allowed interval
const MAX_UPDATE_INTERVAL_MS = 300000; // Maximum allowed interval
const DEXSCREENER_API_BASE = 'https://api.dexscreener.com';
// WSOL (Wrapped SOL) contract address on Solana
export const WSOL_ADDRESS = 'So11111111111111111111111111111111111111112';

let updateInterval: NodeJS.Timeout | null = null;
let isUpdating = false;
let currentIntervalMs = DEFAULT_UPDATE_INTERVAL_MS;
let lastIntervalCheckTime = 0;
const INTERVAL_CHECK_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Fetch token price data from DexScreener API
 * Uses the endpoint: GET /tokens/v1/{chainId}/{tokenAddresses}
 * Reference: https://docs.dexscreener.com/api/reference
 */
async function fetchTokenPriceFromDexScreener(
  chainId: string,
  tokenAddress: string
): Promise<any> {
  const url = `${DEXSCREENER_API_BASE}/tokens/v1/${chainId}/${tokenAddress}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`DexScreener API error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

/**
 * Save or update token price data in the database
 * Uses UPSERT (INSERT ... ON CONFLICT UPDATE) to override existing values
 */
async function saveTokenPriceData(tokenAddress: string, chainId: string, priceData: any[]): Promise<void> {
  if (!priceData || priceData.length === 0) {
    logger.warn(`[PriceUpdater] No price data returned for token ${tokenAddress}`);
    return;
  }

  // Get the first (most liquid) pair
  const pair = priceData[0];

  // Extract all the data we need
  const priceUsd = pair.priceUsd || null;
  const priceNative = pair.priceNative || null;
  
  const priceChange = pair.priceChange || {};
  const priceChangeH24 = priceChange.h24 ? parseFloat(priceChange.h24) : null;
  const priceChangeH6 = priceChange.h6 ? parseFloat(priceChange.h6) : null;
  const priceChangeH1 = priceChange.h1 ? parseFloat(priceChange.h1) : null;
  const priceChangeM5 = priceChange.m5 ? parseFloat(priceChange.m5) : null;
  
  const volume = pair.volume || {};
  const volumeH24 = volume.h24 ? parseFloat(volume.h24) : null;
  const volumeH6 = volume.h6 ? parseFloat(volume.h6) : null;
  const volumeH1 = volume.h1 ? parseFloat(volume.h1) : null;
  const volumeM5 = volume.m5 ? parseFloat(volume.m5) : null;
  
  const liquidity = pair.liquidity || {};
  const liquidityUsd = liquidity.usd ? parseFloat(liquidity.usd) : null;
  const liquidityBase = liquidity.base ? parseFloat(liquidity.base) : null;
  const liquidityQuote = liquidity.quote ? parseFloat(liquidity.quote) : null;
  
  const fdv = pair.fdv ? parseFloat(pair.fdv) : null;
  const marketCap = pair.marketCap ? parseFloat(pair.marketCap) : null;
  
  const baseToken = pair.baseToken || {};
  const quoteToken = pair.quoteToken || {};
  
  const txns = pair.txns || {};
  const txnsH24 = txns.h24 || {};
  const txnsH6 = txns.h6 || {};
  const txnsH1 = txns.h1 || {};
  const txnsM5 = txns.m5 || {};
  
  // Store additional metadata as JSONB
  const metadata = {
    labels: pair.labels || [],
    url: pair.url || null,
    info: pair.info || {},
    boosts: pair.boosts || {},
  };

  // Build the SQL query with UPSERT
  const sql = `
    INSERT INTO token_price_data (
      token_address, chain_id,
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
    ) VALUES (
      $1, $2,
      $3, $4,
      $5, $6, $7, $8,
      $9, $10, $11, $12,
      $13, $14, $15,
      $16, $17,
      $18, $19, $20,
      $21, $22, $23,
      $24, $25, $26, $27,
      $28, $29,
      $30, $31,
      $32, $33,
      $34, $35,
      $36,
      NOW()
    )
    ON CONFLICT (token_address) 
    DO UPDATE SET
      chain_id = EXCLUDED.chain_id,
      price_usd = EXCLUDED.price_usd,
      price_native = EXCLUDED.price_native,
      price_change_h24 = EXCLUDED.price_change_h24,
      price_change_h6 = EXCLUDED.price_change_h6,
      price_change_h1 = EXCLUDED.price_change_h1,
      price_change_m5 = EXCLUDED.price_change_m5,
      volume_h24 = EXCLUDED.volume_h24,
      volume_h6 = EXCLUDED.volume_h6,
      volume_h1 = EXCLUDED.volume_h1,
      volume_m5 = EXCLUDED.volume_m5,
      liquidity_usd = EXCLUDED.liquidity_usd,
      liquidity_base = EXCLUDED.liquidity_base,
      liquidity_quote = EXCLUDED.liquidity_quote,
      fdv = EXCLUDED.fdv,
      market_cap = EXCLUDED.market_cap,
      base_token_address = EXCLUDED.base_token_address,
      base_token_name = EXCLUDED.base_token_name,
      base_token_symbol = EXCLUDED.base_token_symbol,
      quote_token_address = EXCLUDED.quote_token_address,
      quote_token_name = EXCLUDED.quote_token_name,
      quote_token_symbol = EXCLUDED.quote_token_symbol,
      pair_address = EXCLUDED.pair_address,
      dex_id = EXCLUDED.dex_id,
      pair_url = EXCLUDED.pair_url,
      pair_created_at = EXCLUDED.pair_created_at,
      txns_buys_h24 = EXCLUDED.txns_buys_h24,
      txns_sells_h24 = EXCLUDED.txns_sells_h24,
      txns_buys_h6 = EXCLUDED.txns_buys_h6,
      txns_sells_h6 = EXCLUDED.txns_sells_h6,
      txns_buys_h1 = EXCLUDED.txns_buys_h1,
      txns_sells_h1 = EXCLUDED.txns_sells_h1,
      txns_buys_m5 = EXCLUDED.txns_buys_m5,
      txns_sells_m5 = EXCLUDED.txns_sells_m5,
      metadata = EXCLUDED.metadata,
      last_updated = NOW()
  `;

  await query(sql, [
    tokenAddress,
    chainId,
    priceUsd,
    priceNative,
    priceChangeH24,
    priceChangeH6,
    priceChangeH1,
    priceChangeM5,
    volumeH24,
    volumeH6,
    volumeH1,
    volumeM5,
    liquidityUsd,
    liquidityBase,
    liquidityQuote,
    fdv,
    marketCap,
    baseToken.address || null,
    baseToken.name || null,
    baseToken.symbol || null,
    quoteToken.address || null,
    quoteToken.name || null,
    quoteToken.symbol || null,
    pair.pairAddress || null,
    pair.dexId || null,
    pair.url || null,
    pair.pairCreatedAt || null,
    txnsH24.buys || null,
    txnsH24.sells || null,
    txnsH6.buys || null,
    txnsH6.sells || null,
    txnsH1.buys || null,
    txnsH1.sells || null,
    txnsM5.buys || null,
    txnsM5.sells || null,
    JSON.stringify(metadata),
  ], true); // silent = true to suppress query logging
}

/**
 * Update WSOL price data
 * Fetches WSOL price from DexScreener and saves to database
 */
async function updateWSOLPrice(): Promise<void> {
  try {
    const chainId = 'solana';
    
    // Fetch WSOL price data from DexScreener
    // Use the /latest/dex/tokens endpoint for WSOL
    const url = `${DEXSCREENER_API_BASE}/latest/dex/tokens/${WSOL_ADDRESS}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`DexScreener API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Find the pair with highest liquidity (usually SOL/USDC or SOL/USDT)
    if (!data.pairs || data.pairs.length === 0) {
      logger.warn('[PriceUpdater] No WSOL pairs found');
      return;
    }

    // Sort by liquidity and get the most liquid pair
    const sortedPairs = data.pairs
      .filter((pair: any) => pair.priceUsd && parseFloat(pair.priceUsd) > 0)
      .sort((a: any, b: any) => {
        const liquidityA = parseFloat(a.liquidity?.usd || '0');
        const liquidityB = parseFloat(b.liquidity?.usd || '0');
        return liquidityB - liquidityA;
      });

    if (sortedPairs.length === 0) {
      logger.warn('[PriceUpdater] No valid WSOL price data found');
      return;
    }

    // Use the same saveTokenPriceData function - it works with the pair structure
    // We need to convert the single pair to an array format
    await saveTokenPriceData(WSOL_ADDRESS, chainId, sortedPairs);

    logger.log(`[PriceUpdater] Successfully updated WSOL price data`);
  } catch (error: any) {
    logger.error('[PriceUpdater] Error updating WSOL price:', error?.message || error);
    // Don't throw - WSOL price failure shouldn't block token price updates
  }
}

/**
 * Update token price data for the configured token
 * Also updates WSOL price
 * Returns the config so it can be reused for interval checking
 */
async function updateTokenPrice(): Promise<{ config: any; shouldCheckInterval: boolean }> {
  if (isUpdating) {
    logger.log('[PriceUpdater] Update already in progress, skipping...');
    return { config: null, shouldCheckInterval: false };
  }

  isUpdating = true;

  try {
    // Get config once - will be reused for interval checking
    const config = await getAllConfigValues();
    const tokenAddress = config.tokenAddress;

    // Update WSOL price (always, regardless of token address config)
    await updateWSOLPrice();

    if (!tokenAddress) {
      logger.log('[PriceUpdater] No token address configured, skipping token update (WSOL updated)');
      return { config, shouldCheckInterval: true };
    }

    // Fetch price data from DexScreener for configured token
    const chainId = 'solana'; // Solana chain
    const response = await fetchTokenPriceFromDexScreener(chainId, tokenAddress);

    // Save to database
    await saveTokenPriceData(tokenAddress, chainId, response);

    logger.log(`[PriceUpdater] Successfully updated price data for token ${tokenAddress}`);
    return { config, shouldCheckInterval: true };
  } catch (error: any) {
    logger.error('[PriceUpdater] Error updating token price:', error?.message || error);
    return { config: null, shouldCheckInterval: false };
  } finally {
    isUpdating = false;
  }
}

/**
 * Get the update interval from config
 * Can optionally use cached config to avoid duplicate queries
 */
function getUpdateIntervalFromConfig(config: any): number {
  try {
    const intervalStr = config?.priceUpdateInterval || String(DEFAULT_UPDATE_INTERVAL_MS);
    const interval = parseInt(intervalStr, 10);
    
    // Validate and clamp to min/max
    if (isNaN(interval) || interval < MIN_UPDATE_INTERVAL_MS) {
      logger.warn(`[PriceUpdater] Invalid interval ${intervalStr}, using minimum ${MIN_UPDATE_INTERVAL_MS}ms`);
      return MIN_UPDATE_INTERVAL_MS;
    }
    if (interval > MAX_UPDATE_INTERVAL_MS) {
      logger.warn(`[PriceUpdater] Interval ${intervalStr} exceeds maximum, using ${MAX_UPDATE_INTERVAL_MS}ms`);
      return MAX_UPDATE_INTERVAL_MS;
    }
    
    return interval;
  } catch (error) {
    logger.warn('[PriceUpdater] Failed to parse interval from config, using default:', error);
    return DEFAULT_UPDATE_INTERVAL_MS;
  }
}

/**
 * Get the update interval from config (with database query)
 */
async function getUpdateInterval(): Promise<number> {
  try {
    const config = await getAllConfigValues();
    return getUpdateIntervalFromConfig(config);
  } catch (error) {
    logger.warn('[PriceUpdater] Failed to read interval from config, using default:', error);
    return DEFAULT_UPDATE_INTERVAL_MS;
  }
}

/**
 * Check and restart the interval with new timing if needed
 * Uses cached config to avoid duplicate queries
 * Only checks if 30 minutes have passed since last check
 */
function checkAndRestartInterval(cachedConfig: any): void {
  if (!cachedConfig) {
    // No cached config available, skip check
    return;
  }
  
  const now = Date.now();
  
  // Only check interval every 30 minutes
  if (lastIntervalCheckTime > 0 && (now - lastIntervalCheckTime) < INTERVAL_CHECK_INTERVAL_MS) {
    // Not time to check yet
    return;
  }
  
  // Update last check time
  lastIntervalCheckTime = now;
  
  const newInterval = getUpdateIntervalFromConfig(cachedConfig);
  
  if (newInterval === currentIntervalMs && updateInterval) {
    // Interval hasn't changed, no need to restart
    return;
  }
  
  // Stop current interval
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
  }
  
  // Update current interval
  currentIntervalMs = newInterval;
  
  // Start new interval
  updateInterval = setInterval(() => {
    updateTokenPrice().then(({ config, shouldCheckInterval }) => {
      if (shouldCheckInterval && config) {
        // Check interval only if 30 minutes have passed since last check
        checkAndRestartInterval(config);
      }
    }).catch(error => {
      logger.error('[PriceUpdater] Scheduled update failed:', error);
    });
  }, currentIntervalMs);
  
  logger.log(`[PriceUpdater] Interval updated to ${currentIntervalMs / 1000} seconds`);
}

/**
 * Start the price updater service
 * Runs at configurable interval
 */
export function startTokenPriceUpdater(): void {
  // Skip if already running
  if (updateInterval) {
    logger.log('[PriceUpdater] Already running');
    return;
  }

  // Run immediately on startup
  updateTokenPrice().catch(error => {
    logger.error('[PriceUpdater] Initial update failed:', error);
  });

  // Start interval (will get interval from config)
  getUpdateInterval().then(interval => {
    currentIntervalMs = interval;
    lastIntervalCheckTime = Date.now(); // Initialize check time
    updateInterval = setInterval(() => {
      updateTokenPrice().then(({ config, shouldCheckInterval }) => {
        if (shouldCheckInterval && config) {
          // Check interval only if 30 minutes have passed since last check
          checkAndRestartInterval(config);
        }
      }).catch(error => {
        logger.error('[PriceUpdater] Scheduled update failed:', error);
      });
    }, currentIntervalMs);
    
    logger.log(`[PriceUpdater] Started - updating every ${currentIntervalMs / 1000} seconds, interval check every 30 minutes`);
  }).catch(error => {
    logger.error('[PriceUpdater] Failed to get update interval:', error);
    // Fallback to default
    currentIntervalMs = DEFAULT_UPDATE_INTERVAL_MS;
    lastIntervalCheckTime = Date.now(); // Initialize check time
    updateInterval = setInterval(() => {
      updateTokenPrice().then(({ config, shouldCheckInterval }) => {
        if (shouldCheckInterval && config) {
          // Check interval only if 30 minutes have passed since last check
          checkAndRestartInterval(config);
        }
      }).catch(err => {
        logger.error('[PriceUpdater] Scheduled update failed:', err);
      });
    }, currentIntervalMs);
    logger.log(`[PriceUpdater] Started with default interval - updating every ${currentIntervalMs / 1000} seconds, interval check every 30 minutes`);
  });
}

/**
 * Stop the price updater service
 */
export function stopTokenPriceUpdater(): void {
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
    logger.log('[PriceUpdater] Stopped');
  }
}

