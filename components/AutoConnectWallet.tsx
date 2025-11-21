'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useRef } from 'react';

/**
 * Component that automatically connects a wallet when it's selected
 * This bypasses the "Connect" button step in the wallet adapter modal
 */
export default function AutoConnectWallet() {
  const { wallet, connect, connected, connecting } = useWallet();
  const hasAttemptedConnect = useRef<string | null>(null);

  useEffect(() => {
    // Reset the flag when wallet changes or disconnects
    if (!wallet || !connected) {
      hasAttemptedConnect.current = null;
    }
  }, [wallet, connected]);

  useEffect(() => {
    // If a wallet is selected but not connected, and we haven't tried to connect yet
    if (
      wallet && 
      !connected && 
      !connecting && 
      hasAttemptedConnect.current !== wallet.adapter.name
    ) {
      hasAttemptedConnect.current = wallet.adapter.name;
      
      // Small delay to ensure wallet adapter modal has processed the selection
      const timer = setTimeout(() => {
        // Automatically connect when wallet is selected
        connect().catch(() => {
          hasAttemptedConnect.current = null; // Reset on error so user can try again
        });
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [wallet, connected, connecting, connect]);

  // This component doesn't render anything
  return null;
}

