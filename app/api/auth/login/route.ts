import { NextRequest, NextResponse } from 'next/server';
import { PublicKey } from '@solana/web3.js';

/**
 * POST /api/auth/login
 * Verifies wallet signature for login
 * This is a free operation - just message signing, no transaction fees
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, message, signature } = body;

    if (!walletAddress || !message || !signature) {
      return NextResponse.json(
        { error: 'Missing required fields: walletAddress, message, and signature are required' },
        { status: 400 }
      );
    }

    // Validate wallet address format
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(walletAddress)) {
      return NextResponse.json(
        { error: 'Invalid wallet address format' },
        { status: 400 }
      );
    }

    try {
      // Convert signature from array to Uint8Array
      const signatureBytes = new Uint8Array(signature);
      const messageBytes = new TextEncoder().encode(message);
      const publicKey = new PublicKey(walletAddress);

      // Verify the signature using ed25519 (Solana uses ed25519 signatures)
      const nacl = await import('tweetnacl');
      
      const isValid = nacl.sign.detached.verify(
        messageBytes,
        signatureBytes,
        publicKey.toBytes()
      );

      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid signature. Please try signing again.' },
          { status: 401 }
        );
      }

      // Signature is valid - login successful
      // In a production app, you might want to:
      // - Create a session token
      // - Store login timestamp in database
      // - Set HTTP-only cookies
      
      return NextResponse.json({
        success: true,
        walletAddress: walletAddress,
        message: 'Login successful',
      });
    } catch (error: any) {
      console.error('Signature verification error:', error);
      return NextResponse.json(
        { error: 'Failed to verify signature. Please try again.' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { error: 'Failed to process login request. Please try again.' },
      { status: 500 }
    );
  }
}

