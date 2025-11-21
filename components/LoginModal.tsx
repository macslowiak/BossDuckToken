'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useState, useEffect } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  requestedFeature?: string | null;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess, requestedFeature }: LoginModalProps) {
  const { publicKey, signMessage, connected } = useWallet();
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset error when modal opens
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  const handleSignIn = async () => {
    if (!publicKey || !signMessage) {
      setError('Wallet not connected or does not support message signing');
      return;
    }

    setIsSigning(true);
    setError(null);

    try {
      // Create a login message with timestamp
      const message = `Welcome to BossDuck!\n\nPlease sign this message to verify your wallet ownership.\n\nThis is completely free and does not require any transaction fees.\n\nTimestamp: ${Date.now()}`;
      const messageBytes = new TextEncoder().encode(message);

      // Request signature from wallet
      // signMessage returns Uint8Array
      const signature = await signMessage(messageBytes);

      // Verify signature on backend
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: publicKey.toString(),
          message: message,
          signature: Array.from(signature),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to verify signature');
      }

      const data = await response.json();
      
      // Store login session
      if (data.success) {
        const sessionData = {
          walletAddress: publicKey.toString(),
          timestamp: Date.now(),
        };
        localStorage.setItem('wallet_login', JSON.stringify(sessionData));
        
        // Verify session was stored correctly
        const storedSession = localStorage.getItem('wallet_login');
        if (!storedSession) {
          throw new Error('Failed to store login session');
        }
        
        // Clear canceled flag since user successfully signed in
        sessionStorage.removeItem('canceled_login');
        // Set flag to prevent modal from showing again immediately
        sessionStorage.setItem('just_logged_in', 'true');
        
        // Call onLoginSuccess to update state
        onLoginSuccess();
        
        // Reload page to refresh UI and ensure all components pick up the new login state
        // Session is stored, so user will stay logged in after reload
        setTimeout(() => {
          window.location.reload();
        }, 100);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setIsSigning(false);
    }
  };

  if (!isOpen) return null;

  const handleCancel = () => {
    // When user cancels, close modal (which will disconnect wallet)
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-black/95 via-black/98 to-black/95 border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-8 md:p-10 max-w-md w-full mx-4 relative">
        {/* No close button - user must sign in or cancel */}

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-400/20 rounded-full mb-4">
            <svg className="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-2">
            Sign In to Continue
          </h2>
          <p className="text-white/80 text-sm">
            Some features on our site require login. Please sign in with your wallet to access them.
          </p>
        </div>

        {/* Why we need this */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6">
          <h3 className="text-yellow-400 font-semibold mb-2 text-sm">Why do we need this?</h3>
          <ul className="text-white/70 text-xs space-y-1.5 text-left">
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 mt-0.5">✓</span>
              <span><strong>Completely Free:</strong> This is just signing a message, not a transaction. No fees required.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 mt-0.5">✓</span>
              <span><strong>Security:</strong> Verifies that you own the wallet you're connecting with.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 mt-0.5">✓</span>
              <span><strong>Session Duration:</strong> Your login session will be stored for 24 hours. You won't need to sign in again during this time.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 mt-0.5">✓</span>
              <span><strong>Disconnect Notice:</strong> If you disconnect your wallet, your login session will be automatically cleared and you'll need to sign in again.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 mt-0.5">✓</span>
              <span><strong>No Risk:</strong> This message signature cannot be used to authorize transactions or access your funds.</span>
            </li>
          </ul>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleCancel}
            disabled={isSigning}
            className="flex-1 px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors font-semibold"
            title="Cancel - this will disconnect your wallet"
          >
            Cancel
          </button>
          <button
            onClick={handleSignIn}
            disabled={isSigning || !connected || !publicKey}
            className="flex-1 px-6 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-bold"
          >
            {isSigning ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </div>

        {publicKey && (
          <p className="text-xs text-white/50 text-center mt-4">
            Wallet: {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
          </p>
        )}
      </div>
    </div>
  );
}

