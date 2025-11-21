import { NextRequest, NextResponse } from 'next/server';
import { getAllConfigValues, updateConfigProperties, isAdminWallet } from '@/lib/admin';

/**
 * GET /api/admin/config
 * Returns all config values - RESTRICTED TO ADMIN WALLETS ONLY
 */
export async function GET(request: NextRequest) {
  try {
    // Get wallet address from query parameter
    const searchParams = request.nextUrl.searchParams;
    const walletAddress = searchParams.get('walletAddress');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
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

    // CRITICAL: Verify admin status before allowing access
    // This check happens server-side and cannot be bypassed
    const isAdmin = await isAdminWallet(walletAddress);
    if (!isAdmin) {
      console.warn(`[SECURITY] Unauthorized access attempt to admin config from wallet: ${walletAddress}`);
      return NextResponse.json(
        { error: 'Unauthorized: Admin access required' },
        { status: 403 }
      );
    }

    const config = await getAllConfigValues();
    return NextResponse.json({ config_data: config });
  } catch (error: any) {
    console.error('Error fetching admin config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch config' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/config
 * Updates config properties - RESTRICTED TO ADMIN WALLETS ONLY
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, walletAddress } = body;

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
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

    if (!config || typeof config !== 'object') {
      return NextResponse.json(
        { error: 'Config object is required' },
        { status: 400 }
      );
    }

    // CRITICAL: Verify admin status before allowing update
    // This check happens server-side and cannot be bypassed
    const isAdmin = await isAdminWallet(walletAddress);
    if (!isAdmin) {
      console.warn(`[SECURITY] Unauthorized update attempt to admin config from wallet: ${walletAddress}`);
      return NextResponse.json(
        { error: 'Unauthorized: Admin access required' },
        { status: 403 }
      );
    }

    const updated = await updateConfigProperties(config, walletAddress);
    console.log(`[ADMIN] Config updated by admin wallet: ${walletAddress}`);
    return NextResponse.json({ config_data: updated });
  } catch (error: any) {
    console.error('Error updating admin config:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}


