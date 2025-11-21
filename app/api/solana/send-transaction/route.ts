import { NextRequest, NextResponse } from 'next/server';
import { Connection } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';
import { getAllConfigValues } from '@/lib/admin';
import { logger } from '@/lib/logger';

/**
 * POST /api/solana/send-transaction
 * Send a signed transaction to the Solana network
 * Uses server-side RPC endpoint through queue system
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { signedTransaction } = body;

    if (!signedTransaction) {
      return NextResponse.json(
        { success: false, error: 'Signed transaction is required' },
        { status: 400 }
      );
    }

    // Get RPC endpoint from config
    const config = await getAllConfigValues();
    const endpoint = config?.solanaRpcEndpoint || process.env.SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';

    const result = await solanaQueue.enqueue(async () => {
      const connection = new Connection(endpoint, 'confirmed');
      
      // Convert base64 transaction back to Buffer
      const transactionBuffer = Buffer.from(signedTransaction, 'base64');
      
      // Send transaction
      const signature = await connection.sendRawTransaction(transactionBuffer, {
        skipPreflight: false,
        maxRetries: 3,
      });
      
      // Return signature only - no status check to save RPC calls
      return {
        success: true,
        signature,
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    logger.error('Send transaction error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send transaction' },
      { status: 500 }
    );
  }
}

