'use client';

import { useEffect, useRef } from 'react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

/**
 * Component that adds blur effect to the website when wallet modal is open
 */
export default function WalletModalBlur() {
  const { visible } = useWalletModal();
  const lastStateRef = useRef<boolean>(false);

  useEffect(() => {
    // Only update if state changed to avoid unnecessary DOM updates
    if (visible !== lastStateRef.current) {
      lastStateRef.current = visible;
      if (visible) {
        document.body.classList.add('wallet-modal-open');
      } else {
        document.body.classList.remove('wallet-modal-open');
      }
    }
  }, [visible]);

  return null;
}

