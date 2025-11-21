import { NextRequest, NextResponse } from 'next/server';
import { Connection } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';
import { getAllConfigValues } from '@/lib/admin';
import { logger } from '@/lib/logger';

/**
 * POST /api/solana/confirm-transaction
 * Confirm a transaction on the Solana network
 * Uses server-side RPC endpoint through queue system
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { signature, blockhash, lastValidBlockHeight } = body;

    if (!signature || !blockhash || !lastValidBlockHeight) {
      return NextResponse.json(
        { success: false, error: 'Signature, blockhash, and lastValidBlockHeight are required' },
        { status: 400 }
      );
    }

    // Get RPC endpoint from config
    const config = await getAllConfigValues();
    const endpoint = config?.solanaRpcEndpoint || process.env.SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';

    const result = await solanaQueue.enqueue(async () => {
      const connection = new Connection(endpoint, 'confirmed');
      
      // Use polling instead of WebSocket subscription (works with free tier RPC)
      // Poll for transaction confirmation instead of using confirmTransaction which uses WebSocket
      const maxAttempts = 30; // 30 attempts
      const pollInterval = 1000; // 1 second between attempts
      
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const status = await connection.getSignatureStatus(signature);
        
        if (status?.value) {
          if (status.value.err) {
            // Transaction failed
            return {
              success: false,
              error: `Transaction failed: ${JSON.stringify(status.value.err)}`,
            };
          }
          
          // Transaction confirmed
          return {
            success: true,
            confirmation: {
              signature,
              slot: status.value.slot,
              confirmations: status.value.confirmations,
              err: status.value.err,
            },
          };
        }
        
        // Wait before next poll (except on last attempt)
        if (attempt < maxAttempts - 1) {
          await new Promise(resolve => setTimeout(resolve, pollInterval));
        }
      }
      
      // Timeout - transaction might still be processing
      return {
        success: true,
        confirmation: {
          signature,
          slot: null,
          confirmations: null,
          err: null,
        },
        note: 'Transaction sent but confirmation timed out. Please check on explorer.',
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    logger.error('Confirm transaction error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to confirm transaction' },
      { status: 500 }
    );
  }
}

