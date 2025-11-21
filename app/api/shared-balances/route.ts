import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logger } from '@/lib/logger';
import { getAllConfigValues } from '@/lib/admin';

// POST /api/shared-balances - Share a balance
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, tokenAmount, usdValueAtShare } = body;

    // Get token address from config (always the same)
    const config = await getAllConfigValues();
    const tokenAddress = config.tokenAddress;

    if (!tokenAddress) {
      return NextResponse.json(
        { success: false, error: 'Token address not configured' },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!walletAddress || tokenAmount === undefined || usdValueAtShare === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: walletAddress, tokenAmount, usdValueAtShare' },
        { status: 400 }
      );
    }

    // Validate tokenAmount and usdValueAtShare are numbers
    const tokenAmountNum = Number(tokenAmount);
    const usdValueNum = Number(usdValueAtShare);
    
    if (isNaN(tokenAmountNum) || isNaN(usdValueNum)) {
      return NextResponse.json(
        { success: false, error: 'tokenAmount and usdValueAtShare must be valid numbers' },
        { status: 400 }
      );
    }

    // Check minimum token requirement
    const minTokensToShare = config.minTokensToShare ? parseInt(config.minTokensToShare) : 100000;
    if (tokenAmountNum < minTokensToShare) {
      return NextResponse.json(
        { 
          success: false, 
          error: `You must hold at least ${minTokensToShare.toLocaleString()} tokens to share your balance.` 
        },
        { status: 400 }
      );
    }

    // Check rate limit: 5 minutes per wallet
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentShare = await query(
      `SELECT created_at FROM shared_balances 
       WHERE wallet_address = $1 AND token_address = $2 AND created_at > $3 
       ORDER BY created_at DESC LIMIT 1`,
      [walletAddress, tokenAddress, fiveMinutesAgo]
    );

    if (recentShare.rows.length > 0) {
      const lastShareTime = new Date(recentShare.rows[0].created_at);
      const timeUntilNext = Math.ceil((5 * 60 * 1000 - (Date.now() - lastShareTime.getTime())) / 1000);
      const minutes = Math.floor(timeUntilNext / 60);
      const seconds = timeUntilNext % 60;
      
      return NextResponse.json(
        { 
          success: false, 
          error: `You can only share your balance once every 5 minutes. Please wait ${minutes}m ${seconds}s.`,
          rateLimitExceeded: true,
          timeUntilNext: timeUntilNext
        },
        { status: 429 }
      );
    }

    // Insert shared balance
    const result = await query(
      `INSERT INTO shared_balances (wallet_address, token_address, token_amount, usd_value_at_share)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [walletAddress, tokenAddress, tokenAmountNum, usdValueNum]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Failed to share balance' },
        { status: 500 }
      );
    }

    logger.log('Balance shared:', {
      id: result.rows[0].id,
      walletAddress,
      tokenAddress,
      tokenAmount: tokenAmountNum,
      usdValueAtShare: usdValueNum,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: result.rows[0].id,
        createdAt: result.rows[0].created_at,
      },
    });
  } catch (error: any) {
    logger.error('Error sharing balance:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/shared-balances - Fetch shared balances with filters
export async function GET(request: NextRequest) {
  try {
    // Get token address from config (always the same)
    const config = await getAllConfigValues();
    const tokenAddress = config.tokenAddress;

    if (!tokenAddress) {
      return NextResponse.json(
        { success: false, error: 'Token address not configured' },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const walletAddress = searchParams.get('walletAddress');
    const minTokenAmount = searchParams.get('minTokenAmount');
    const maxTokenAmount = searchParams.get('maxTokenAmount');
    const sharedFrom = searchParams.get('sharedFrom'); // Start date filter (timestamp in milliseconds)
    const sharedUntil = searchParams.get('sharedUntil'); // End date filter (timestamp in milliseconds)
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get('limit') || '20', 10))); // Max 20 records per request
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build query with filters - always filter by configured token address
    let queryText = `
      SELECT 
        id,
        wallet_address,
        token_address,
        token_amount,
        usd_value_at_share,
        created_at
      FROM shared_balances
      WHERE token_address = $1
    `;
    const queryParams: any[] = [tokenAddress];
    let paramIndex = 2;

    if (walletAddress) {
      queryText += ` AND wallet_address = $${paramIndex}`;
      queryParams.push(walletAddress);
      paramIndex++;
    }

    if (minTokenAmount) {
      const minAmount = Number(minTokenAmount);
      if (!isNaN(minAmount)) {
        queryText += ` AND token_amount >= $${paramIndex}`;
        queryParams.push(minAmount);
        paramIndex++;
      }
    }

    if (maxTokenAmount) {
      const maxAmount = Number(maxTokenAmount);
      if (!isNaN(maxAmount)) {
        queryText += ` AND token_amount <= $${paramIndex}`;
        queryParams.push(maxAmount);
        paramIndex++;
      }
    }

    if (sharedFrom) {
      // Filter by start date/time - convert timestamp (milliseconds) to Date
      const fromTimestamp = parseInt(sharedFrom);
      if (!isNaN(fromTimestamp)) {
        const fromDate = new Date(fromTimestamp);
        queryText += ` AND created_at >= $${paramIndex}`;
        queryParams.push(fromDate.toISOString());
        paramIndex++;
      }
    }

    if (sharedUntil) {
      // Filter by end date/time - convert timestamp (milliseconds) to Date
      const untilTimestamp = parseInt(sharedUntil);
      if (!isNaN(untilTimestamp)) {
        const untilDate = new Date(untilTimestamp);
        queryText += ` AND created_at <= $${paramIndex}`;
        queryParams.push(untilDate.toISOString());
        paramIndex++;
      }
    }

    // Get total count for pagination (before limit/offset)
    // Build count query with same filters but no limit/offset
    const countQuery = queryText.replace(
      /SELECT[\s\S]*?FROM/,
      'SELECT COUNT(*) as total FROM'
    );
    
    // Use the same queryParams (without limit/offset which haven't been added yet)
    const countResult = await query(countQuery, queryParams);
    const totalCount = parseInt(countResult.rows[0]?.total || '0');

    // Order by created_at DESC (newest first) - add this after count query
    queryText += ` ORDER BY created_at DESC`;

    // Add limit and offset
    queryText += ` LIMIT $${paramIndex}`;
    queryParams.push(limit);
    paramIndex++;

    queryText += ` OFFSET $${paramIndex}`;
    queryParams.push(offset);

    const result = await query(queryText, queryParams);

    // Add cache headers for GET requests
    const response = NextResponse.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
      total: totalCount,
      limit,
      offset,
    });

    // Set cache headers - cache for 30 seconds
    response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');

    return response;
  } catch (error: any) {
    logger.error('Error fetching shared balances:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

