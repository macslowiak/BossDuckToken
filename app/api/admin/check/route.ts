import { NextRequest, NextResponse } from 'next/server';
import { isAdminWallet } from '@/lib/admin';

/**
 * API route to check if a wallet is an admin
 * This must be a server-side API route since it uses database
 * SECURITY: Returns boolean only, no sensitive information
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const walletAddress = searchParams.get('walletAddress');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'walletAddress parameter is required' },
        { status: 400 }
      );
    }

    // Validate wallet address format (basic Solana address validation)
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(walletAddress)) {
      return NextResponse.json(
        { error: 'Invalid wallet address format' },
        { status: 400 }
      );
    }

    const isAdmin = await isAdminWallet(walletAddress);
    
    // SECURITY: Only return boolean, no additional information
    return NextResponse.json({ isAdmin });
  } catch (error: any) {
    console.error('Error checking admin status:', error);
    // SECURITY: Don't expose internal errors to client
    return NextResponse.json(
      { error: 'Failed to check admin status' },
      { status: 500 }
    );
  }
}

