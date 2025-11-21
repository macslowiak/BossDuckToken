'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BalanceDisplay from '@/components/BalanceDisplay';
import ScrollSection from '@/components/ScrollSection';
import ParallaxBackground from '@/components/ParallaxBackground';
import ProtectedFeature from '@/components/ProtectedFeature';
import { Feature } from '@/lib/feature-access';
import { useFeatureAccess } from '@/hooks/useFeatureAccess';
import { useConfig } from '@/contexts/ConfigContext';
import DexScreenerChart from '@/components/DexScreenerChart';
import SharedBalances from '@/components/SharedBalances';

// Dynamically import WalletMultiButton with SSR disabled
const WalletMultiButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function MyDuckPage() {
  const { publicKey, connected } = useWallet();
  const { isLoggedIn } = useFeatureAccess();
  const { config } = useConfig();
  const [balance, setBalance] = useState<number>(0);
  const [solBalance, setSolBalance] = useState<number>(0);
  const [tokenPriceUsd, setTokenPriceUsd] = useState<number | null>(null);
  const [solPriceUsd, setSolPriceUsd] = useState<number | null>(null);
  const [tokenSymbol, setTokenSymbol] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const fetchingRef = useRef(false); // Prevent multiple simultaneous calls
  const [refreshCooldown, setRefreshCooldown] = useState<number>(0);
  const cooldownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  
  // Additional token price data
  const [priceData, setPriceData] = useState<{
    priceChange?: { h24?: number; h6?: number; h1?: number; m5?: number };
    volume?: { h24?: number; h6?: number; h1?: number; m5?: number };
    liquidity?: { usd?: number; base?: number; quote?: number };
    marketCap?: number;
    fdv?: number;
    txns?: {
      h24?: { buys?: number; sells?: number };
      h6?: { buys?: number; sells?: number };
      h1?: { buys?: number; sells?: number };
      m5?: { buys?: number; sells?: number };
    };
    dexId?: string;
    pairUrl?: string;
  } | null>(null);


  // Handle refresh button click
  const handleRefresh = () => {
    if (refreshCooldown > 0 || fetchingRef.current) return; // Prevent refresh if on cooldown or already fetching
    
    // Set 30 second cooldown
    setRefreshCooldown(30);
    
    // Start countdown timer
    if (cooldownIntervalRef.current) {
      clearInterval(cooldownIntervalRef.current);
    }
    
    cooldownIntervalRef.current = setInterval(() => {
      setRefreshCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownIntervalRef.current) {
            clearInterval(cooldownIntervalRef.current);
            cooldownIntervalRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // Fetch data
    fetchAllData();
  };

  // Handle share balance
  const handleShareBalance = async () => {
    if (!publicKey || !balance || !tokenPriceUsd || sharing) return;
    
    setSharing(true);
    setShareSuccess(false);
    setShareError(null);
    setError(null);
    
    try {
      const usdValueAtShare = balance * tokenPriceUsd;
      
      const response = await fetch('/api/shared-balances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: publicKey.toString(),
          tokenAmount: balance,
          usdValueAtShare: usdValueAtShare,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setShareSuccess(true);
        setShareError(null);
        setTimeout(() => setShareSuccess(false), 3000);
      } else {
        // Handle rate limit error specifically
        if (response.status === 429 && result.rateLimitExceeded) {
          const errorMessage = result.error || 'Rate limit exceeded. Please wait before sharing again.';
          setShareError(errorMessage);
          // Don't set global error - we have dedicated display in Share Balance section
        } else {
          const errorMessage = result.error || 'Failed to share balance';
          setShareError(errorMessage);
          // Don't set global error - we have dedicated display in Share Balance section
        }
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Error sharing balance';
      setShareError(errorMessage);
      // Don't set global error - we have dedicated display in Share Balance section
    } finally {
      setSharing(false);
    }
  };

  // Fetch all data (balance only - single call)
  const fetchAllData = async () => {
    if (!publicKey || fetchingRef.current) return; // Prevent multiple calls
    
    // Check if token address is configured
    const tokenMintAddress = config?.tokenAddress;
    if (!tokenMintAddress) {
      // Token address not configured - set error but don't throw
      setError('Token address not configured. Please configure it in the admin panel.');
      setBalance(0);
      setSolBalance(0);
      return;
    }
    
    fetchingRef.current = true;
    
    try {
      setError(null);
      
      // Show loading circle for 3 seconds minimum
      setInitialLoading(true);
      const loadingStartTime = Date.now();
      
      // Single call to balances endpoint with tokenMintAddress from config
      const balanceResult = await fetch('/api/solana/balances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: publicKey.toString(),
          tokenMintAddress: tokenMintAddress,
        }),
      }).then(res => res.json());
      
      // Handle balance result
      if (balanceResult.success) {
        setBalance(balanceResult.tokenBalance || 0);
        setSolBalance(balanceResult.solBalance || 0);
      } else {
        // Set error state instead of throwing
        const errorMessage = balanceResult.error || 'Failed to fetch balances';
        setError(errorMessage);
        setBalance(0);
        setSolBalance(0);
        // Ensure minimum 3 second loading time before showing error
        const elapsedTime = Date.now() - loadingStartTime;
        const remainingTime = Math.max(0, 3000 - elapsedTime);
        if (remainingTime > 0) {
          await new Promise(resolve => setTimeout(resolve, remainingTime));
        }
        setInitialLoading(false);
        fetchingRef.current = false;
        return;
      }

      // Fetch token price from DB (for token balance USD conversion and additional data)
      try {
        const tokenPriceResponse = await fetch('/api/dexscreener/price');
        if (tokenPriceResponse.ok) {
          const tokenPriceData = await tokenPriceResponse.json();
          if (tokenPriceData.success) {
            if (tokenPriceData.priceUsd) {
              setTokenPriceUsd(parseFloat(tokenPriceData.priceUsd));
            }
            // Store additional price data
            setPriceData({
              priceChange: tokenPriceData.priceChange,
              volume: tokenPriceData.volume,
              liquidity: tokenPriceData.liquidity,
              marketCap: tokenPriceData.marketCap,
              fdv: tokenPriceData.fdv,
              txns: tokenPriceData.txns,
              dexId: tokenPriceData.dexId,
              pairUrl: tokenPriceData.pairUrl,
            });
          }
        }
      } catch (err) {
        console.warn('Failed to fetch token price:', err);
        // Don't throw - price fetch failure shouldn't block the page
      }

      // Fetch WSOL price from database (for SOL balance USD conversion)
      try {
        const wsolPriceResponse = await fetch('/api/dexscreener/wsol-price');
        if (wsolPriceResponse.ok) {
          const wsolPriceData = await wsolPriceResponse.json();
          if (wsolPriceData.success && wsolPriceData.priceUsd) {
            setSolPriceUsd(parseFloat(wsolPriceData.priceUsd));
          }
        }
      } catch (err) {
        console.warn('Failed to fetch WSOL price:', err);
        // Don't throw - price fetch failure shouldn't block the page
      }

      // Fetch token symbol from database
      try {
        const tokenSymbolResponse = await fetch('/api/dexscreener/token-symbol');
        if (tokenSymbolResponse.ok) {
          const tokenSymbolData = await tokenSymbolResponse.json();
          if (tokenSymbolData.success && tokenSymbolData.symbol) {
            setTokenSymbol(tokenSymbolData.symbol);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch token symbol:', err);
        // Don't throw - symbol fetch failure shouldn't block the page
      }
      
      // Ensure minimum 3 second loading time
      const elapsedTime = Date.now() - loadingStartTime;
      const remainingTime = Math.max(0, 3000 - elapsedTime);
      if (remainingTime > 0) {
        await new Promise(resolve => setTimeout(resolve, remainingTime));
      }
      
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to fetch data. Please try again.';
      setError(errorMessage);
      console.error('Fetch all data error:', error);
    } finally {
      setInitialLoading(false);
      fetchingRef.current = false;
    }
  };

  // Separate effect to fetch data only when user is actually logged in
  useEffect(() => {
    if (connected && publicKey && isLoggedIn) {
      // User is logged in - fetch all data (only once)
      // Only fetch if config is loaded (config?.tokenAddress might be undefined initially)
      if (config !== undefined) {
        fetchAllData();
      }
    } else {
      // User not logged in or wallet disconnected - clear data
      setBalance(0);
      setSolBalance(0);
      setTokenPriceUsd(null);
      setSolPriceUsd(null);
      setTokenSymbol(null);
      setPriceData(null);
      setError(null);
      setRefreshCooldown(0);
      fetchingRef.current = false; // Reset fetch flag
      
      // Clear cooldown interval
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
        cooldownIntervalRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, publicKey, isLoggedIn, config?.tokenAddress]); // React to login status changes and config changes

  // Cleanup cooldown interval on unmount
  useEffect(() => {
    return () => {
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, []);


  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        <ProtectedFeature 
          feature={Feature.VIEW_BALANCE}
          fallback={
            <section className="min-h-screen relative z-10 flex items-center justify-center py-20 px-4 md:px-6 mb-40 md:mb-0">
              <div className="max-w-md w-full">
                <div className="bg-yellow-500/10 border-2 border-yellow-400/50 rounded-2xl p-8 text-center backdrop-blur-sm shadow-2xl">
                  <div className="mb-6">
                    <svg className="w-16 h-16 text-yellow-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-3">Sign In Required</h2>
                    <p className="text-white/80 text-sm md:text-base mb-6">
                      Please connect your wallet and sign in to view your balance and token information.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <WalletMultiButton />
                  </div>
                </div>
              </div>
            </section>
          }
        >
          {/* Wallet Section */}
          <section className="min-h-screen relative z-10 py-20 px-4 md:px-6 pb-[calc(20%+60vh+20rem)] md:pb-20 mb-40 md:mb-0">
            {/* Loading Circle Overlay */}
            {initialLoading && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-yellow-400/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <p className="text-yellow-400 font-semibold">Loading your wallet data...</p>
                </div>
              </div>
            )}
            
            <div className="max-w-[1920px] mx-auto h-full relative">
              {/* Balance - Below Chart on Mobile, Right Side on Desktop - Same Height as Chart */}
              <div className="absolute top-[calc(20%+60vh+2rem)] md:top-[150%] right-4 md:right-8 left-4 md:left-[calc(8%+48%+2rem)] z-20 md:w-[calc(100%-8%-48%-4rem)] md:max-w-none">
                <ScrollSection direction="left" delay={100}>
                  <BalanceDisplay 
                    balance={balance} 
                    solBalance={solBalance} 
                    loading={initialLoading}
                    tokenPriceUsd={tokenPriceUsd}
                    solPriceUsd={solPriceUsd}
                    tokenSymbol={tokenSymbol}
                    priceData={priceData}
                    onRefresh={handleRefresh}
                    canRefresh={!!(connected && publicKey && isLoggedIn)}
                    refreshCooldown={refreshCooldown}
                  />
                </ScrollSection>
              </div>


              {/* Error Message Display - Top Center */}
              {error && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 max-w-md">
                  <div className="bg-red-500/10 border-2 border-red-500/50 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-red-400 font-semibold mb-1">Error</p>
                        <p className="text-red-300 text-sm">{error}</p>
                      </div>
                      <button
                        onClick={() => setError(null)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                        aria-label="Dismiss error"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Chart - Moved Up on Mobile, Bottom of Page on Desktop */}
              {config?.tokenAddress && (
                <div className="absolute left-[5%] md:left-[8%] top-[20%] md:top-[150%] z-10 w-[90%] md:w-[48%] max-w-[1000px] h-[60vh] md:h-[80vh] max-h-[600px] md:max-h-[900px] overflow-visible">
                  <div className="bg-black/90 backdrop-blur-sm border-2 border-yellow-400/50 rounded-xl shadow-2xl w-full h-full flex flex-col overflow-visible">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 md:px-6 py-3 bg-yellow-400/10 border-b border-yellow-400/30 flex-shrink-0">
                      <h2 className="text-lg md:text-xl font-bold text-yellow-400">Price Chart</h2>
                    </div>

                    {/* Chart content */}
                    <div className="flex-1 min-h-0 overflow-visible relative">
                      <DexScreenerChart tokenAddress={config.tokenAddress} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Share Balance Section - Separate from balance display to avoid conflicts */}
          {connected && publicKey && isLoggedIn && (
            <section className="relative z-10 py-12 px-4 md:px-6">
              <div className="max-w-7xl mx-auto">
                <ScrollSection direction="up" delay={150}>
                  <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-yellow-400 mb-2">Share Your Balance</h3>
                      <p className="text-sm text-gray-400 mb-2">
                        Share your current token balance publicly. You can share once every 5 minutes. Your balance will be visible to others in the shared balances section below.
                      </p>
                      <p className="text-sm font-bold text-yellow-400">
                        ⚠️ You must hold at least {config?.minTokensToShare ? parseInt(config.minTokensToShare).toLocaleString() : '100,000'} tokens to share your balance.
                      </p>
                    </div>
                    
                    {/* Share Error Message */}
                    {shareError && (
                      <div className="mb-4 p-3 bg-red-500/10 border-2 border-red-500/50 rounded-lg">
                        <div className="flex items-start gap-2">
                          <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div className="flex-1">
                            <p className="text-red-400 font-semibold text-sm">{shareError}</p>
                          </div>
                          <button
                            onClick={() => setShareError(null)}
                            className="text-red-400 hover:text-red-300 transition-colors flex-shrink-0"
                            aria-label="Dismiss error"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                    
                    <button
                      onClick={handleShareBalance}
                      disabled={sharing || !balance || !tokenPriceUsd || (config?.minTokensToShare && balance < parseInt(config.minTokensToShare))}
                      className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 hover:from-yellow-500/30 hover:to-yellow-600/30 border border-yellow-400/50 rounded-lg text-yellow-400 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {sharing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                          <span>Sharing...</span>
                        </>
                      ) : shareSuccess ? (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Shared!</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                          </svg>
                          <span>Share Balance</span>
                        </>
                      )}
                    </button>
                  </div>
                </ScrollSection>
              </div>
            </section>
          )}

          {/* Shared Balances Section */}
          <section className="relative z-10 py-12 px-4 md:px-6">
            <div className="max-w-7xl mx-auto">
              <ScrollSection direction="up" delay={200}>
                <SharedBalances 
                  tokenAddress={config?.tokenAddress || null}
                  tokenPriceUsd={tokenPriceUsd}
                  tokenSymbol={tokenSymbol}
                  userBalance={balance}
                  minTokensToShare={config?.minTokensToShare ? parseInt(config.minTokensToShare) : null}
                />
              </ScrollSection>
            </div>
          </section>
        </ProtectedFeature>

        {/* Footer Section */}
        <section className="relative z-10 py-12">
          <div className="max-w-6xl mx-auto px-6">
            <ScrollSection direction="up" delay={0}>
              <Footer />
            </ScrollSection>
          </div>
        </section>
      </main>
    </>
  );
}

