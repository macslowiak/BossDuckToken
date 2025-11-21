'use client';

import { useConfig } from '@/contexts/ConfigContext';
import ComingSoon from './ComingSoon';

interface SiteGateProps {
  children: React.ReactNode;
}

/**
 * SiteGate component - Shows coming soon page for all routes when siteEnabled is false
 * This ensures that when the site is in "coming soon" mode, all pages redirect to coming soon
 */
export default function SiteGate({ children }: SiteGateProps) {
  const { config, loading } = useConfig();

  // Show loading state while config is loading to prevent flash
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  // Check if site is enabled
  const siteEnabledValue = config?.siteEnabled;
  const isSiteEnabled = siteEnabledValue === 'true' || siteEnabledValue === true;

  // Show coming soon for all routes if site is not enabled
  if (!config || !isSiteEnabled) {
    return <ComingSoon />;
  }

  // Site is enabled, show normal content
  return <>{children}</>;
}

