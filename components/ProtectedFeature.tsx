'use client';

import { useFeatureAccess } from '@/hooks/useFeatureAccess';
import { Feature } from '@/lib/feature-access';
import { useWallet } from '@solana/wallet-adapter-react';
import { ReactNode, useEffect } from 'react';

interface ProtectedFeatureProps {
  feature: Feature;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component that wraps features requiring login
 * Shows fallback content if user is not logged in
 */
export default function ProtectedFeature({ 
  feature, 
  children, 
  fallback 
}: ProtectedFeatureProps) {
  const { getAccessDeniedMessage, setRequestedFeature, isLoggedIn } = useFeatureAccess();
  const { connected } = useWallet();

  // Set requested feature when wallet connects (for modal context)
  // The actual modal showing is handled by useWalletLogin hook
  useEffect(() => {
    if (connected && !isLoggedIn) {
      setRequestedFeature(feature);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feature, connected, isLoggedIn]);

  // STRICT: Only show children if user is actually logged in
  // This ensures the "Sign In Required" message stays visible until sign-in is complete
  // The message and UI stay EXACTLY the same whether wallet is connected or not
  // Only changes after successful sign-in when isLoggedIn becomes true
  if (!isLoggedIn) {
    // User doesn't have access - show fallback or default message
    if (fallback) {
      return <>{fallback}</>;
    }

    // CONSISTENT: Always show the exact same "Sign In Required" message
    // The message, styling, and layout stay EXACTLY identical until sign-in is complete
    // Login modal is shown automatically when wallet connects (handled in useEffect above)
    // No button needed - modal appears automatically
    return (
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 text-center">
        <div className="mb-4">
          <svg className="w-12 h-12 text-yellow-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h3 className="text-xl font-bold text-yellow-400 mb-2">Sign In Required (Connect Wallet)</h3>
          <p className="text-white/80 text-sm mb-4">
            {getAccessDeniedMessage(feature)}
          </p>
        </div>
      </div>
    );
  }

  // User is logged in - show the protected content
  return <>{children}</>;
}

