'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useState, useEffect, useRef } from 'react';

interface LoginSession {
  walletAddress: string;
  timestamp: number;
}

const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function useWalletLogin() {
  const { publicKey, connected } = useWallet();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const hasShownModalRef = useRef<string | null>(null);
  const wasConnectedRef = useRef<boolean>(false);

  useEffect(() => {
    // Check if user just logged in (to prevent modal from showing immediately after login)
    const justLoggedIn = sessionStorage.getItem('just_logged_in');
    
    if (!connected || !publicKey) {
      // Wallet disconnected
      // Check if this is a page refresh (wallet wasn't connected before) or explicit disconnect
      const loginData = localStorage.getItem('wallet_login');
      
      if (wasConnectedRef.current) {
        // Wallet was connected and now disconnected - this is an explicit disconnect
        // Delete session and log out
        localStorage.removeItem('wallet_login');
        sessionStorage.removeItem('canceled_login');
        sessionStorage.removeItem('just_logged_in');
        setIsLoggedIn(false);
        setShowLoginModal(false);
        wasConnectedRef.current = false;
        // Note: hasShownModalRef is reset in separate useEffect below
        return;
      } else if (justLoggedIn === 'true' && loginData) {
        // User just logged in and page might be reloading - preserve session
        // Don't clear session - it will be validated when wallet reconnects
        sessionStorage.removeItem('canceled_login');
        setIsLoggedIn(false);
        setShowLoginModal(false);
        // Note: hasShownModalRef is reset in separate useEffect below
        return;
      } else if (loginData) {
        // Wallet disconnected but wasn't connected before (likely page refresh)
        // Preserve session - it will be validated when wallet reconnects
        sessionStorage.removeItem('canceled_login');
        sessionStorage.removeItem('just_logged_in');
        setIsLoggedIn(false);
        setShowLoginModal(false);
        // Note: hasShownModalRef is reset in separate useEffect below
        return;
      } else {
        // No session - just clear flags
        sessionStorage.removeItem('canceled_login');
        sessionStorage.removeItem('just_logged_in');
        setIsLoggedIn(false);
        setShowLoginModal(false);
        // Note: hasShownModalRef is reset in separate useEffect below
        return;
      }
    }
    
    // Wallet is connected - mark that it was connected
    wasConnectedRef.current = true;

    // Reset ref when wallet connects to ensure modal can show
    // This is important for fresh connections - clear it BEFORE checking session
    hasShownModalRef.current = null;

    // Get login data once - we'll use it for multiple checks
    const loginData = localStorage.getItem('wallet_login');
    
    // When wallet connects, FIRST check if there's a session for a DIFFERENT wallet
    // If so, clear it immediately - user switched wallets
    if (loginData) {
      try {
        const session: LoginSession = JSON.parse(loginData);
        const isSameWallet = session.walletAddress && session.walletAddress.toLowerCase() === publicKey.toString().toLowerCase();
        
        if (!isSameWallet) {
          // Session is for a different wallet - clear it immediately
          localStorage.removeItem('wallet_login');
          // Clear all session storage flags when switching wallets
          sessionStorage.removeItem('canceled_login');
          sessionStorage.removeItem('just_logged_in');
        }
      } catch (error) {
        // Invalid session - clear it
        localStorage.removeItem('wallet_login');
        sessionStorage.removeItem('canceled_login');
        sessionStorage.removeItem('just_logged_in');
      }
    }

    // Clear any stale session storage flags
    // This ensures fresh connections always trigger the login flow if needed
    sessionStorage.removeItem('canceled_login');
    
    // Check if user just logged in - validate session and handle accordingly
    if (justLoggedIn === 'true' && loginData) {
      try {
        const session: LoginSession = JSON.parse(loginData);
        const now = Date.now();
        const isSameWallet = session.walletAddress && session.walletAddress.toLowerCase() === publicKey.toString().toLowerCase();
        const isNotExpired = (now - session.timestamp) < SESSION_DURATION;
        
        if (isSameWallet && isNotExpired && session.walletAddress && session.timestamp) {
          // Valid session exists for current wallet - user is logged in, don't show modal
          setIsLoggedIn(true);
          setShowLoginModal(false);
          hasShownModalRef.current = publicKey.toString();
          sessionStorage.removeItem('just_logged_in');
          return; // Exit early - user is logged in
        } else {
          // Session invalid or for different wallet - clear flag
          sessionStorage.removeItem('just_logged_in');
        }
      } catch (error) {
        // Invalid session - clear flag
        sessionStorage.removeItem('just_logged_in');
      }
    } else if (justLoggedIn === 'true') {
      // No session but flag exists - clear it
      sessionStorage.removeItem('just_logged_in');
    }

    // Check if user has a valid login session (if we haven't already validated it above)
    if (loginData && justLoggedIn !== 'true') {
      try {
        const session: LoginSession = JSON.parse(loginData);
        const now = Date.now();
        
        // Verify session has required fields
        if (!session.walletAddress || !session.timestamp) {
          localStorage.removeItem('wallet_login');
        } else {
          // Check if session is for the current wallet and not expired
          const isSameWallet = session.walletAddress.toLowerCase() === publicKey.toString().toLowerCase();
          const isNotExpired = (now - session.timestamp) < SESSION_DURATION;
          
          if (isSameWallet && isNotExpired) {
            // Valid session found - set logged in and prevent modal from showing
            setIsLoggedIn(true);
            setShowLoginModal(false);
            // Set ref to current wallet to prevent modal from showing
            hasShownModalRef.current = publicKey.toString();
            return; // Exit early - don't show modal
          } else {
            // Session expired or different wallet - clear it
            localStorage.removeItem('wallet_login');
          }
        }
      } catch (error) {
        // Invalid session data - clear it
        localStorage.removeItem('wallet_login');
      }
    }
    
    // If we reach here, there's no valid session - modal MUST show
    // Clear any remaining session storage flags that might block the modal
    sessionStorage.removeItem('just_logged_in');
    
    // No valid session found - user needs to log in
    setIsLoggedIn(false);
    
    const walletAddress = publicKey.toString();
    
    // ALWAYS show modal when wallet connects without a valid session
    // Since we reset hasShownModalRef to null above, this condition will always be true
    // for a fresh connection, ensuring the modal always shows
    if (hasShownModalRef.current !== walletAddress) {
      // Set ref immediately to prevent duplicate modals from being triggered
      hasShownModalRef.current = walletAddress;
      
      // Show modal after a short delay to ensure wallet adapter modal closes first
      const timer = setTimeout(() => {
        // Double-check: wallet still connected and matches current address
        if (connected && publicKey && publicKey.toString() === walletAddress) {
          // Show the modal - ref is already set so this won't trigger again
          setShowLoginModal(true);
        } else {
          // Wallet changed or disconnected - reset ref so modal can show again
          hasShownModalRef.current = null;
        }
      }, 200); // Short delay to ensure wallet adapter modal closes
      
      return () => {
        clearTimeout(timer);
      };
    } else if (!showLoginModal) {
      // Edge case: ref matches but modal isn't showing - force it to show immediately
      setShowLoginModal(true);
    }
  }, [connected, publicKey]); // Only depend on connected and publicKey
  
  // Reset the ref when wallet disconnects
  useEffect(() => {
    if (!connected || !publicKey) {
      hasShownModalRef.current = null;
    }
  }, [connected, publicKey]);

  const handleLoginSuccess = () => {
    // Session is already stored in localStorage by LoginModal
    // Page will reload, so just update state briefly
    setIsLoggedIn(true);
    setShowLoginModal(false);
    if (publicKey) {
      hasShownModalRef.current = publicKey.toString();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('wallet_login');
    setIsLoggedIn(false);
  };

  return {
    isLoggedIn,
    showLoginModal,
    setShowLoginModal,
    handleLoginSuccess,
    handleLogout,
  };
}

