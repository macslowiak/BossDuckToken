'use client';

import { useWalletLogin } from './useWalletLogin';
import { Feature, requiresLogin, FEATURE_NAMES } from '@/lib/feature-access';
import { useState, createContext, useContext } from 'react';

// Create context to share requested feature across components
export const FeatureAccessContext = createContext<{
  requestedFeature: Feature | null;
  setRequestedFeature: (feature: Feature | null) => void;
}>({
  requestedFeature: null,
  setRequestedFeature: () => {},
});

export function useFeatureAccessContext() {
  return useContext(FeatureAccessContext);
}

export function useFeatureAccess() {
  const { isLoggedIn, showLoginModal, setShowLoginModal } = useWalletLogin();
  const context = useFeatureAccessContext();
  const requestedFeature = context.requestedFeature;
  const setRequestedFeature = context.setRequestedFeature;

  /**
   * Check if user can access a feature
   * Returns true if feature is accessible, false if login is required
   */
  const canAccess = (feature: Feature): boolean => {
    if (!requiresLogin(feature)) {
      return true; // Feature doesn't require login
    }
    return isLoggedIn; // Feature requires login, check if user is logged in
  };

  /**
   * Request access to a feature
   * If login is required and user is not logged in, shows login modal
   * Returns true if access is granted, false if login is required
   */
  const requestAccess = (feature: Feature): boolean => {
    if (canAccess(feature)) {
      return true; // Access granted
    }

    // Login required - show modal
    setRequestedFeature(feature);
    setShowLoginModal(true);
    return false; // Access denied, login required
  };

  /**
   * Get a message explaining why access is denied
   */
  const getAccessDeniedMessage = (feature: Feature): string => {
    const featureName = FEATURE_NAMES[feature];
    return `Please sign in to access ${featureName}. This is a free operation that only requires signing a message.`;
  };

  return {
    canAccess,
    requestAccess,
    getAccessDeniedMessage,
    isLoggedIn,
    requestedFeature,
    showLoginModal,
    setShowLoginModal,
    setRequestedFeature,
  };
}
