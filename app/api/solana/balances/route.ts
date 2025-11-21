import { NextRequest, NextResponse } from 'next/server';
import { Connection, PublicKey } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';
import { getAllConfigValues } from '@/lib/admin';
import { logger } from '@/lib/logger';

const BUSY_ERROR_MESSAGE = 'Server is very busy with requests. Please try refreshing later.';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000; // 1 second delay between retries

/**
 * Checks if an error is a 408 Request Timeout error
 */
function is408TimeoutError(error: any): boolean {
  if (!error) return false;
  
  // Check for error code 30 (drpc timeout error)
  if (error.code === 30) return true;
  
  // Check error message for timeout indicators
  const errorMessage = error.message || error.toString() || '';
  if (errorMessage.includes('408') || 
      errorMessage.includes('Request timeout') || 
      errorMessage.includes('timeout on the free tier') ||
      errorMessage.includes('Request Timeout')) {
    return true;
  }
  
  // Check for JSON-RPC error format (nested error object)
  if (error.error?.code === 30) return true;
  if (error.error?.message?.includes('Request timeout') || 
      error.error?.message?.includes('timeout on the free tier')) {
    return true;
  }
  
  // Check if error message contains JSON with error code 30
  try {
    const messageStr = errorMessage;
    // Try to parse JSON from the error message if it contains JSON
    const jsonMatch = messageStr.match(/\{.*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.error?.code === 30 || 
          parsed.error?.message?.includes('Request timeout') ||
          parsed.error?.message?.includes('timeout on the free tier')) {
        return true;
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }
  
  return false;
}

/**
 * Retries an RPC call up to MAX_RETRIES times if it fails with a 408 timeout error
 */
async function retryRpcCall<T>(
  rpcCall: () => Promise<T>,
  retryCount: number = 0
): Promise<T> {
  try {
    return await rpcCall();
  } catch (error: any) {
    // Only retry on 408 timeout errors
    if (is408TimeoutError(error) && retryCount < MAX_RETRIES) {
      const nextRetry = retryCount + 1;
      logger.log(`[Retry] 408 timeout error, retrying (${nextRetry}/${MAX_RETRIES})...`);
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
      
      // Retry the call
      return retryRpcCall(rpcCall, nextRetry);
    }
    
    // Not a 408 error or max retries reached - throw the error
    throw error;
  }
}

/**
 * POST /api/solana/balances
 * Fetches both SOL balance and token balance in a single request
 * Uses drpc RPC endpoint configured via environment variable
 * Uses global queue (configurable via admin panel, shared across all endpoints)
 * Retries on 408 Request Timeout errors
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, tokenMintAddress } = body;

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Use drpc endpoint from environment variable
    const endpoint = process.env.SOLANA_RPC_ENDPOINT;
    if (!endpoint) {
      logger.error('RPC endpoint not configured');
      return NextResponse.json(
        { error: 'RPC endpoint not configured. Please contact the administrator.' },
        { status: 500 }
      );
    }

    // Update queue rate limit from config (allows dynamic configuration via admin panel)
    try {
      const config = await getAllConfigValues();
      const rateLimitRequests = parseInt(config.rateLimitRequests || '30', 10);
      if (!isNaN(rateLimitRequests) && rateLimitRequests > 0) {
        solanaQueue.updateMaxRequests(rateLimitRequests);
      }
    } catch (error) {
      // If config read fails, continue with current queue settings
      logger.warn('[Queue] Failed to read rate limit config, using current settings:', error);
    }

    // Check queue status before processing
    const queueStatus = solanaQueue.getQueueStatus();
    
    // If queue is full, reject immediately (most important check)
    if (queueStatus.queueLength >= queueStatus.maxQueueSize) {
      return NextResponse.json(
        {
          success: false,
          error: BUSY_ERROR_MESSAGE,
        },
        { status: 503 }
      );
    }

    // Check if we would exceed the rate limit by adding this request
    // Total capacity = queue length + recent requests processed
    // We should never have more than maxRequests (30) total
    const totalCapacity = queueStatus.queueLength + queueStatus.recentRequests;
    if (totalCapacity >= queueStatus.maxRequests) {
      return NextResponse.json(
        {
          success: false,
          error: BUSY_ERROR_MESSAGE,
        },
        { status: 503 }
      );
    }

    // Queue the request (global queue - shared across all endpoints)
    const result = await solanaQueue.enqueue(async () => {
      const connection = new Connection(endpoint, 'confirmed');
      
      // Validate wallet address
      let publicKey: PublicKey;
      try {
        publicKey = new PublicKey(walletAddress);
      } catch (error: any) {
        throw new Error(`Invalid wallet address: ${error.message}`);
      }

      // Make RPC calls sequentially with a delay between them
      let solBalanceLamports: number;
      let tokenAccountsResult: { value: any[] };
      
      try {
        // First RPC call: getBalance (with retry logic for 408 errors)
        solBalanceLamports = await retryRpcCall(() => 
          connection.getBalance(publicKey)
        );

        // Delay between RPC calls to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 100));

        // Second RPC call: getParsedTokenAccountsByOwner (if tokenMintAddress provided)
        if (tokenMintAddress) {
          try {
            const tokenMint = new PublicKey(tokenMintAddress);
            // Retry logic for 408 errors
            tokenAccountsResult = await retryRpcCall(() =>
              connection.getParsedTokenAccountsByOwner(publicKey, {
                mint: tokenMint,
              })
            );
          } catch (error: any) {
            // For non-408 errors, return empty result
            // 408 errors will be retried by retryRpcCall, so if we get here it's a different error
            tokenAccountsResult = { value: [] };
          }
        } else {
          tokenAccountsResult = { value: [] };
        }
      } catch (error: any) {
        // Any RPC error (after retries) - throw to return 503
        throw error;
      }

      // Convert SOL balance
      const solBalance = solBalanceLamports / 1e9;

      // Find token balance
      let tokenBalance = 0;
      if (tokenMintAddress && tokenAccountsResult.value.length > 0) {
        tokenBalance = tokenAccountsResult.value[0].account.data.parsed.info.tokenAmount.uiAmount || 0;
      }

      return {
        success: true,
        solBalance,
        tokenBalance,
        lamports: solBalanceLamports
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    logger.error('Solana balances error:', error);
    
    // Check if it's a queue full error - return 503
    if (error.message?.includes('very busy')) {
      return NextResponse.json(
        {
          success: false,
          error: BUSY_ERROR_MESSAGE,
        },
        { status: 503 }
      );
    }
    
    // Any RPC error - return 503
    return NextResponse.json({
      success: false,
      error: BUSY_ERROR_MESSAGE,
      solBalance: 0,
      tokenBalance: 0
    }, { status: 503 });
  }
}

