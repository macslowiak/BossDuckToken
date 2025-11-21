'use client';

import { useWalletLogin } from '@/hooks/useWalletLogin';
import { FeatureAccessContext } from '@/hooks/useFeatureAccess';
import LoginModal from '@/components/LoginModal';
import { FEATURE_NAMES, Feature } from '@/lib/feature-access';
import { useWallet } from '@solana/wallet-adapter-react';
import { useState, useEffect } from 'react';
import AutoConnectWallet from '@/components/AutoConnectWallet';

export default function WalletLoginProvider({ children }: { children: React.ReactNode }) {
  const { showLoginModal, handleLoginSuccess, setShowLoginModal } = useWalletLogin();
  const { disconnect, connected, publicKey } = useWallet();
  const [requestedFeature, setRequestedFeature] = useState<Feature | null>(null);

  const handleClose = async () => {
    // When user cancels/closes modal, disconnect wallet and mark as canceled
    setShowLoginModal(false);
    sessionStorage.setItem('canceled_login', 'true'); // Mark that user canceled
    await disconnect();
  };
  
  // handleLoginSuccess already closes the modal via setShowLoginModal(false)
  // So we don't need to pass onClose to LoginModal for successful logins

  return (
    <FeatureAccessContext.Provider value={{ 
      requestedFeature,
      setRequestedFeature
    }}>
      <AutoConnectWallet />
      {children}
      <LoginModal
        isOpen={showLoginModal}
        onClose={handleClose} // Disconnect wallet when user cancels
        onLoginSuccess={handleLoginSuccess}
        requestedFeature={requestedFeature ? FEATURE_NAMES[requestedFeature] : null}
      />
    </FeatureAccessContext.Provider>
  );
}

