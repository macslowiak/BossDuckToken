'use client';

import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { clusterApiUrl } from '@solana/web3.js';
import { useMemo } from 'react';
import { getWallets } from '@/lib/wallet';
import { ErrorBoundary } from './error-boundary';
import ScrollToTop from '@/components/ScrollToTop';
import WalletLoginProvider from '@/components/WalletLoginProvider';
import WalletModalBlur from '@/components/WalletModalBlur';
import { ConfigProvider } from '@/contexts/ConfigContext';
import SiteGate from '@/components/SiteGate';
import TradeOn from '@/components/TradeOn';
import '@solana/wallet-adapter-react-ui/styles.css';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const network = (process.env.NEXT_PUBLIC_SOLANA_NETWORK as WalletAdapterNetwork) || WalletAdapterNetwork.Devnet;
  const endpoint = useMemo(() => {
    // Use direct RPC endpoint so each user makes requests from their own IP
    // This distributes rate limits across users instead of sharing server IP
    // Balance calls go through server-side API routes to manage rate limiting
    return network === WalletAdapterNetwork.Mainnet
      ? 'https://api.mainnet-beta.solana.com'
      : clusterApiUrl(network);
  }, [network]);
  
  const wallets = useMemo(() => getWallets(), []);
  
  // Disable autoConnect if user previously canceled login
  // Use a function to check this on each render
  const shouldAutoConnect = useMemo(() => {
    if (typeof window === 'undefined') return true;
    const canceledLogin = sessionStorage.getItem('canceled_login');
    return canceledLogin !== 'true';
  }, []);

  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect={shouldAutoConnect}>
              <WalletModalProvider>
                <WalletModalBlur />
                <ConfigProvider>
                  <WalletLoginProvider>
                    <SiteGate>
                      <TradeOn />
                      {children}
                    </SiteGate>
                    <ScrollToTop />
                  </WalletLoginProvider>
                </ConfigProvider>
              </WalletModalProvider>
            </WalletProvider>
          </ConnectionProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}


