import { NextRequest, NextResponse } from 'next/server';
import { Connection, PublicKey } from '@solana/web3.js';
import { solanaQueue } from '@/lib/solanaQueue';
import { getAllConfigValues } from '@/lib/admin';
import { logger } from '@/lib/logger';

/**
 * Get all token accounts for a wallet
 * Returns a list of all SPL tokens the wallet holds
 * Metadata is lazy-loaded when a token is selected
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress } = body;

    if (!walletAddress) {
      return NextResponse.json(
        { success: false, error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Validate wallet address
    let publicKey: PublicKey;
    try {
      publicKey = new PublicKey(walletAddress);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid wallet address' },
        { status: 400 }
      );
    }

    // Get RPC endpoint from config
    const config = await getAllConfigValues();
    const endpoint = config?.solanaRpcEndpoint || process.env.SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';

    const result = await solanaQueue.enqueue(async () => {
      const connection = new Connection(endpoint, 'confirmed');

      // SPL Token Program ID
      const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
      // Token-2022 Program ID
      const TOKEN_2022_PROGRAM_ID = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb');

      // Get token accounts from both programs in parallel (2 RPC calls, but executed concurrently)
      const [tokenAccounts, token2022Accounts] = await Promise.all([
        connection.getParsedTokenAccountsByOwner(publicKey, {
          programId: TOKEN_PROGRAM_ID,
        }),
        connection.getParsedTokenAccountsByOwner(publicKey, {
          programId: TOKEN_2022_PROGRAM_ID,
        }),
      ]);

      // Combine both results
      const allAccounts = [...tokenAccounts.value, ...token2022Accounts.value];

      // Parse token accounts into a more usable format
      const tokensData = allAccounts
        .map((account) => {
          const parsedInfo = account.account.data.parsed?.info;
          if (!parsedInfo) return null;

          const mint = parsedInfo.mint;
          const tokenAmount = parsedInfo.tokenAmount;
          const uiAmount = tokenAmount.uiAmount || 0;
          const decimals = tokenAmount.decimals || 0;
          const rawAmount = tokenAmount.amount || '0';

          // Check if balance is actually > 0 (using raw amount to be more precise)
          const rawAmountBigInt = BigInt(rawAmount);
          if (rawAmountBigInt <= BigInt(0)) return null;

          // Determine which program this token uses
          const programId = account.account.owner.toString();
          const isToken2022 = programId === 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
          
          return {
            mint: mint,
            accountAddress: account.pubkey.toString(),
            balance: uiAmount,
            decimals: decimals,
            rawAmount: rawAmount,
            programId: programId, // Include program ID so we know which one to use
          };
        })
        .filter((token) => token !== null);

      // Return tokens without metadata (lazy load metadata when token is selected)
      return {
        success: true,
        tokens: tokensData,
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    logger.error('Token accounts error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch token accounts' },
      { status: 500 }
    );
  }
}

