import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logger } from '@/lib/logger';
import { getAllConfigValues } from '@/lib/admin';
import { Connection, PublicKey } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';

/**
 * GET /api/burn/history
 * Fetch burn transaction history with pagination and filtering
 * Query params:
 * - page: page number (default: 1)
 * - limit: items per page (default: 20, max: 20)
 * - walletAddress: REQUIRED - wallet address of the requesting user (for validation)
 * - filterWalletAddress: optional - filter by wallet address in results
 * - tokenMintAddress: filter by token mint address
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get('limit') || '20', 10))); // Max 20 records per request
    const walletAddress = searchParams.get('walletAddress'); // REQUIRED - user's wallet for validation
    const filterWalletAddress = searchParams.get('filterWalletAddress') || null; // Optional filter for results
    const tokenMintAddress = searchParams.get('tokenMintAddress') || null;

    // Require walletAddress for validation
    if (!walletAddress) {
      return NextResponse.json(
        { success: false, error: 'Wallet address is required for authentication' },
        { status: 400 }
      );
    }

    // Validate wallet address format
    try {
      new PublicKey(walletAddress);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid wallet address format' },
        { status: 400 }
      );
    }

    // Get config to check minimum tokens requirement
    const config = await getAllConfigValues();
    const minTokensToBurn = config.minTokensToBurn ? parseInt(config.minTokensToBurn) : 100000;

    // Validate user has minimum tokens by checking their token accounts
    // Skip validation if minTokensToBurn is 0 (no requirement)
    if (minTokensToBurn > 0) {
      try {
        const endpoint = config?.solanaRpcEndpoint || process.env.SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';
        const publicKey = new PublicKey(walletAddress);
        
        const hasMinTokens = await solanaQueue.enqueue(async () => {
          const connection = new Connection(endpoint, 'confirmed');
          const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
          const TOKEN_2022_PROGRAM_ID = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb');

          // Get token accounts from both programs
          const [tokenAccounts, token2022Accounts] = await Promise.all([
            connection.getParsedTokenAccountsByOwner(publicKey, {
              programId: TOKEN_PROGRAM_ID,
            }),
            connection.getParsedTokenAccountsByOwner(publicKey, {
              programId: TOKEN_2022_PROGRAM_ID,
            }),
          ]);

          // Check if user has any token with minimum balance
          const allAccounts = [...tokenAccounts.value, ...token2022Accounts.value];
          return allAccounts.some((account) => {
            const parsedInfo = account.account.data.parsed?.info;
            if (!parsedInfo) return false;
            const tokenAmount = parsedInfo.tokenAmount;
            const uiAmount = tokenAmount.uiAmount || 0;
            return uiAmount >= minTokensToBurn;
          });
        });

        if (!hasMinTokens) {
          return NextResponse.json(
            { 
              success: false, 
              error: `You must hold at least ${minTokensToBurn.toLocaleString()} tokens to view burn history.` 
            },
            { status: 403 }
          );
        }
      } catch (error: any) {
        logger.error('Error validating user tokens:', error);
        return NextResponse.json(
          { success: false, error: 'Failed to validate token balance' },
          { status: 500 }
        );
      }
    }

    const offset = (page - 1) * limit;

    // Build WHERE clause
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (filterWalletAddress) {
      conditions.push(`wallet_address = $${paramIndex}`);
      params.push(filterWalletAddress);
      paramIndex++;
    }

    if (tokenMintAddress) {
      conditions.push(`token_mint_address = $${paramIndex}`);
      params.push(tokenMintAddress);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM burn_transactions ${whereClause}`;
    const countResult = await query(countQuery, params);
    const total = parseInt(countResult.rows[0].total, 10);

    // Get paginated results
    params.push(limit, offset);
    const dataQuery = `
      SELECT 
        id,
        transaction_id,
        wallet_address,
        token_mint_address,
        amount,
        raw_amount,
        decimals,
        created_at
      FROM burn_transactions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    const dataResult = await query(dataQuery, params);

    // Add cache headers for GET requests - cache for 30 seconds
    const response = NextResponse.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

    // Set cache headers - cache for 30 seconds, stale-while-revalidate for 60 seconds
    response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');

    return response;
  } catch (error: any) {
    logger.error('Fetch burn history error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch burn history' },
      { status: 500 }
    );
  }
}

