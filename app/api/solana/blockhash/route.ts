import { NextRequest, NextResponse } from 'next/server';
import { Connection } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';
import { getAllConfigValues } from '@/lib/admin';
import { logger } from '@/lib/logger';

/**
 * GET /api/solana/blockhash
 * Get recent blockhash for transaction creation
 * Uses server-side RPC endpoint through queue system
 */
export async function GET(request: NextRequest) {
  try {
    // Get RPC endpoint from config
    const config = await getAllConfigValues();
    const endpoint = config?.solanaRpcEndpoint || process.env.SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';

    const result = await solanaQueue.enqueue(async () => {
      const connection = new Connection(endpoint, 'confirmed');
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
      
      return {
        success: true,
        blockhash,
        lastValidBlockHeight,
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    logger.error('Blockhash error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get blockhash' },
      { status: 500 }
    );
  }
}

