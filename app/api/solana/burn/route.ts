import { NextRequest, NextResponse } from 'next/server';
import { PublicKey } from '@solana/web3.js';
import { logger } from '@/lib/logger';

/**
 * POST /api/solana/burn
 * Validates burn request parameters
 * Note: Actual transaction creation and signing happens client-side
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, tokenAccountAddress, mintAddress, amount } = body;

    // Validate required fields
    if (!walletAddress || !tokenAccountAddress || !mintAddress || !amount) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: walletAddress, tokenAccountAddress, mintAddress, and amount are required' },
        { status: 400 }
      );
    }

    // Validate amount
    const burnAmount = parseFloat(amount);
    if (isNaN(burnAmount) || burnAmount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    // Validate addresses
    try {
      new PublicKey(walletAddress);
      new PublicKey(tokenAccountAddress);
      new PublicKey(mintAddress);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid address format' },
        { status: 400 }
      );
    }

    // Return success - actual transaction will be created and signed client-side
    return NextResponse.json({
      success: true,
      message: 'Burn request validated. Transaction should be created and signed client-side.',
      data: {
        walletAddress,
        tokenAccountAddress,
        mintAddress,
        amount: burnAmount,
      },
    });
  } catch (error: any) {
    logger.error('Burn validation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to validate burn request' },
      { status: 500 }
    );
  }
}

