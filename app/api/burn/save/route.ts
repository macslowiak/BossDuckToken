import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logger } from '@/lib/logger';

/**
 * POST /api/burn/save
 * Save a burn transaction to the database
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, walletAddress, tokenMintAddress, amount, rawAmount, decimals } = body;

    // Validate required fields
    if (!transactionId || !walletAddress || !tokenMintAddress || amount === undefined || !rawAmount || decimals === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Insert burn transaction
    const result = await query(
      `INSERT INTO burn_transactions 
       (transaction_id, wallet_address, token_mint_address, amount, raw_amount, decimals)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (transaction_id) DO NOTHING
       RETURNING id, created_at`,
      [transactionId, walletAddress, tokenMintAddress, amount, rawAmount, decimals]
    );

    if (result.rows.length === 0) {
      // Transaction already exists
      return NextResponse.json({
        success: true,
        message: 'Transaction already exists',
      });
    }

    return NextResponse.json({
      success: true,
      id: result.rows[0].id,
      createdAt: result.rows[0].created_at,
    });
  } catch (error: any) {
    logger.error('Save burn transaction error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save burn transaction' },
      { status: 500 }
    );
  }
}

