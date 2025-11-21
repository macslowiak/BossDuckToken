'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useConfig } from '@/contexts/ConfigContext';

export default function BossToolsDashboard() {
  const [isEnabled, setIsEnabled] = useState<boolean | null>(null);
  const [showBottomButton, setShowBottomButton] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState('SOL');
  const [viewMode, setViewMode] = useState<'your-analyses' | 'shared'>('your-analyses');
  const [activeSection, setActiveSection] = useState<'overview' | 'pre-pump' | 'narrative' | 'wallet'>('overview');
  const [expandedAnalysisId, setExpandedAnalysisId] = useState<number | null>(null);
  const [itemsPerPage] = useState(5);
  const [showCreateAnalysisModal, setShowCreateAnalysisModal] = useState(false);
  const [contractAddress, setContractAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [genesisFilterAddress, setGenesisFilterAddress] = useState('');
  const [genesisFilterTicker, setGenesisFilterTicker] = useState('');
  const router = useRouter();
  const { config, loading } = useConfig();

  useEffect(() => {
    if (!loading && config) {
      const enabled = config.bossToolsEnabled === 'true';
      setIsEnabled(enabled);
      if (!enabled) {
        router.push('/');
      }
    } else if (!loading && !config) {
      setIsEnabled(false);
      router.push('/');
    }
  }, [config, loading, router]);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollPercentage = (scrollTop + windowHeight) / documentHeight;
      
      // Show button when user is near the bottom (within 100px or 95% scrolled)
      // Only show if user has actually scrolled (not at top on initial load)
      if (scrollTop > 100 && (scrollTop + windowHeight >= documentHeight - 100 || scrollPercentage >= 0.95)) {
        setShowBottomButton(true);
      } else {
        setShowBottomButton(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Show loading state while checking
  if (isEnabled === null) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-white/80">Loading Dashboard...</p>
          </div>
        </main>
      </>
    );
  }

  // If disabled, don't render (will redirect)
  if (!isEnabled) {
    return null;
  }

  // Mock coins data
  const availableCoins = ['SOL', 'BONK', 'BDUCK'];

  // Mock data for selected coin
  const getCoinData = (coin: string) => {
    const data: Record<string, any> = {
      SOL: {
        price: 145.32,
        priceChange24h: 5.2,
        volume24h: 2840000000,
        marketCap: 68000000000,
        signals: { score: 87, timeWindow: '2h 34m', accumulation: 'High', trend: 'up' },
        sentiment: { overall: 68, twitter: 72, reddit: 64, discord: 70, news: 65, hypeStage: 'Peak Hype' },
        onChain: {
          newWallets: 12450,
          activeWallets: 892340,
          largeTransactions: 234,
          whaleActivity: 'High',
        },
        priceHistory: [140, 142, 141, 143, 144, 145, 145.32],
        volumeHistory: [1.2, 1.5, 1.8, 2.1, 2.4, 2.0, 1.9, 2.3, 2.6, 2.8, 3.1, 2.9, 2.7, 2.5, 2.8, 3.0, 3.2, 2.95, 2.7, 2.4, 2.6, 2.9, 2.85, 2.84],
        twitterPosts: [
          { author: '@SolanaMaxi', content: 'SOL breaking resistance at $145! This is just the beginning 🚀', views: 125000, likes: 8900, time: '2h ago' },
          { author: '@CryptoWhale', content: 'Institutional money flowing into SOL. The charts don\'t lie 📈', views: 98000, likes: 7200, time: '5h ago' },
          { author: '@DeFiGuru', content: 'SOL ecosystem expanding rapidly. This is the future of blockchain ⚡', views: 156000, likes: 11200, time: '8h ago' },
        ],
        newsArticles: [
          { title: 'Solana Price Surges 5% as Institutional Interest Grows', source: 'CoinDesk', time: '3h ago', url: '#' },
          { title: 'Solana Network Sees Record Transaction Volume', source: 'The Block', time: '6h ago', url: '#' },
          { title: 'Major DeFi Protocol Launches on Solana', source: 'Decrypt', time: '12h ago', url: '#' },
        ],
        prePumpData: {
          stealthWallets: 47,
          accumulationRate: 'High',
          buyPressure: 89,
          sellPressure: 12,
          correlationScore: 0.87,
          patternMatch: 'Strong',
        },
      },
      BONK: {
        price: 0.0000234,
        priceChange24h: -2.1,
        volume24h: 89000000,
        marketCap: 1500000000,
        signals: { score: 72, timeWindow: '5h 12m', accumulation: 'Medium', trend: 'up' },
        sentiment: { overall: 65, twitter: 68, reddit: 62, discord: 66, news: 64, hypeStage: 'Rising' },
        onChain: {
          newWallets: 8230,
          activeWallets: 456780,
          largeTransactions: 156,
          whaleActivity: 'Medium',
        },
        priceHistory: [0.000024, 0.0000238, 0.0000236, 0.0000235, 0.0000234, 0.0000233, 0.0000234],
        volumeHistory: [0.45, 0.52, 0.58, 0.65, 0.72, 0.68, 0.75, 0.82, 0.88, 0.85, 0.78, 0.82, 0.89, 0.92, 0.88, 0.85, 0.91, 0.89, 0.86, 0.90, 0.93, 0.91, 0.89, 0.89],
        twitterPosts: [
          { author: '@MemeCoinKing', content: 'BONK community is on fire! 🐕 The memes are strong with this one', views: 89000, likes: 5600, time: '1h ago' },
          { author: '@CryptoMemes', content: 'BONK holders know what\'s up. Diamond hands only 💎', views: 67000, likes: 4200, time: '4h ago' },
          { author: '@DeFiDegen', content: 'BONK showing resilience in this market. Not your average meme coin', views: 112000, likes: 7800, time: '7h ago' },
        ],
        newsArticles: [
          { title: 'BONK Token Gains Traction in Solana Ecosystem', source: 'CryptoSlate', time: '2h ago', url: '#' },
          { title: 'Meme Coin BONK Sees Increased Trading Activity', source: 'U.Today', time: '5h ago', url: '#' },
          { title: 'BONK Community Celebrates Milestone Achievement', source: 'CoinTelegraph', time: '10h ago', url: '#' },
        ],
        prePumpData: {
          stealthWallets: 32,
          accumulationRate: 'Medium',
          buyPressure: 72,
          sellPressure: 28,
          correlationScore: 0.65,
          patternMatch: 'Moderate',
        },
      },
      BDUCK: {
        price: 2.34,
        priceChange24h: 8.7,
        volume24h: 120000000,
        marketCap: 2300000000,
        signals: { score: 65, timeWindow: '8h 45m', accumulation: 'Low', trend: 'down' },
        sentiment: { overall: 58, twitter: 61, reddit: 55, discord: 59, news: 57, hypeStage: 'Declining' },
        onChain: {
          newWallets: 5670,
          activeWallets: 234560,
          largeTransactions: 89,
          whaleActivity: 'Low',
        },
        priceHistory: [2.15, 2.18, 2.20, 2.25, 2.28, 2.32, 2.34],
        volumeHistory: [0.65, 0.72, 0.78, 0.85, 0.92, 0.88, 0.95, 1.02, 1.08, 1.15, 1.12, 1.05, 1.10, 1.18, 1.22, 1.15, 1.08, 1.12, 1.19, 1.16, 1.13, 1.18, 1.20, 1.20],
        twitterPosts: [
          { author: '@BDuckOfficial', content: 'BossDuck is building something special 🦆 The community is incredible!', views: 45000, likes: 3200, time: '3h ago' },
          { author: '@CryptoBuilder', content: 'BDUCK showing real utility beyond just a meme. Watch this space 👀', views: 38000, likes: 2800, time: '6h ago' },
          { author: '@TokenHunter', content: 'BDUCK holders are in for a treat. The roadmap is solid 🎯', views: 52000, likes: 4100, time: '9h ago' },
        ],
        newsArticles: [
          { title: 'BossDuck Token Announces New Features', source: 'CryptoNews', time: '4h ago', url: '#' },
          { title: 'BDUCK Community Grows Rapidly', source: 'BlockchainReporter', time: '8h ago', url: '#' },
          { title: 'BossDuck Project Gains Developer Interest', source: 'TheDefiant', time: '14h ago', url: '#' },
        ],
        prePumpData: {
          stealthWallets: 18,
          accumulationRate: 'Low',
          buyPressure: 45,
          sellPressure: 55,
          correlationScore: 0.42,
          patternMatch: 'Weak',
        },
      },
    };
    return data[coin] || data.SOL;
  };

  const coinData = getCoinData(selectedCoin);
  
  // Get wallet-specific stats for the selected coin
  const getWalletStatsForCoin = (coin: string) => {
    const stats: Record<string, any> = {
      SOL: {
        totalTrades: 247,
        winRate: 68.5,
        avgHoldPeriod: '12.3 days',
        mostProfitable: coin,
        trophies: ['Diamond Hands', 'Whale Hunter', 'DeFi Master'],
        firstTrade: '2024-01-15',
        totalVolume: '$1,245,000',
        bestTrade: '+$45,200',
        worstTrade: '-$8,500',
        tradingHistory: [
          { date: '2024-01-15', action: 'First Buy', amount: '100 SOL', price: '$98.50', result: 'Active' },
          { date: '2024-02-20', action: 'Sell', amount: '50 SOL', price: '$125.30', result: '+$1,340' },
          { date: '2024-03-10', action: 'Buy', amount: '75 SOL', price: '$132.00', result: 'Active' },
          { date: '2024-04-05', action: 'Sell', amount: '25 SOL', price: '$142.50', result: '+$2,625' },
        ],
      },
      BONK: {
        totalTrades: 189,
        winRate: 72.3,
        avgHoldPeriod: '8.5 days',
        mostProfitable: coin,
        trophies: ['Meme Master', 'Early Adopter', 'Community Builder'],
        firstTrade: '2024-02-01',
        totalVolume: '$125,000',
        bestTrade: '+$12,800',
        worstTrade: '-$3,200',
        tradingHistory: [
          { date: '2024-02-01', action: 'First Buy', amount: '50M BONK', price: '$0.000018', result: 'Active' },
          { date: '2024-02-15', action: 'Sell', amount: '20M BONK', price: '$0.000022', result: '+$800' },
          { date: '2024-03-01', action: 'Buy', amount: '30M BONK', price: '$0.000020', result: 'Active' },
        ],
      },
      BDUCK: {
        totalTrades: 156,
        winRate: 65.8,
        avgHoldPeriod: '15.2 days',
        mostProfitable: coin,
        trophies: ['Boss Trader', 'Long Term Holder', 'Community Leader'],
        firstTrade: '2024-01-20',
        totalVolume: '$89,500',
        bestTrade: '+$8,900',
        worstTrade: '-$2,100',
        tradingHistory: [
          { date: '2024-01-20', action: 'First Buy', amount: '5,000 BDUCK', price: '$1.85', result: 'Active' },
          { date: '2024-02-10', action: 'Buy', amount: '3,000 BDUCK', price: '$2.10', result: 'Active' },
          { date: '2024-03-05', action: 'Sell', amount: '2,000 BDUCK', price: '$2.45', result: '+$1,200' },
        ],
      },
    };
    return stats[coin] || stats.SOL;
  };

  const mockWalletStats = getWalletStatsForCoin(selectedCoin);

  // Mock analyses data
  const mockAnalyses = [
    { id: 1, coin: 'SOL', date: '2024-01-15', status: 'completed', signalScore: 87, price: 145.32, priceChange: 5.2 },
    { id: 2, coin: 'BONK', date: '2024-01-10', status: 'completed', signalScore: 72, price: 0.0000234, priceChange: -2.1 },
    { id: 3, coin: 'BDUCK', date: '2024-01-05', status: 'completed', signalScore: 65, price: 2.34, priceChange: 8.7 },
  ];

  const yourAnalyses = mockAnalyses.filter(a => a.status === 'completed');
  const yourAnalysesCount = yourAnalyses.length;

  // Format number helper
  const formatNumberWithCommas = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Dashboard Header */}
        <section className="relative z-10 py-6 md:py-12 border-b border-yellow-500/20">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 bg-clip-text text-transparent">
                  Boss Tools Mock Dashboard
                </h1>
                <p className="text-white/70 text-sm md:text-base">Mock analytics and insights demonstration</p>
              </div>
              <Link
                href="/boss-tools"
                className="px-4 md:px-6 py-2 md:py-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg hover:bg-yellow-500/30 transition-all text-yellow-400 font-semibold text-sm md:text-base w-full md:w-auto text-center"
              >
                ← Back to Description
              </Link>
            </div>

            {/* View Mode Toggle */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
              <div className="flex flex-wrap gap-2 md:gap-3">
                <button
                  onClick={() => setViewMode('your-analyses')}
                  className={`px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-all relative text-sm md:text-base ${
                    viewMode === 'your-analyses'
                      ? 'bg-yellow-500/30 border-2 border-yellow-500 text-yellow-400'
                      : 'bg-black/50 border border-yellow-500/30 text-white/70 hover:border-yellow-500/50 hover:text-yellow-400'
                  }`}
                >
                  Your Analyses
                  {yourAnalysesCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {yourAnalysesCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setViewMode('shared')}
                  className={`px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-all text-sm md:text-base ${
                    viewMode === 'shared'
                      ? 'bg-blue-500/30 border-2 border-blue-500 text-blue-400'
                      : 'bg-black/50 border border-blue-500/30 text-white/70 hover:border-blue-500/50 hover:text-blue-400'
                  }`}
                >
                  Shared Genesis
                </button>
              </div>
              <button
                onClick={() => setShowCreateAnalysisModal(true)}
                className="px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-lg hover:from-yellow-500/30 hover:to-yellow-600/30 transition-all text-yellow-400 font-semibold flex items-center justify-center gap-2 text-sm md:text-base w-full md:w-auto"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Create New Analysis</span>
                <span className="sm:hidden">New Analysis</span>
              </button>
            </div>

            {/* Your Analyses Mode - Coin Selector and Section Buttons */}
            {viewMode === 'your-analyses' && (
            <>
            <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-3 md:p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div className="flex-1 w-full md:w-auto">
                  <label className="text-white/70 text-sm mb-2 block">Select Coin to Analyze</label>
                  <div className="flex flex-wrap gap-2">
                    {availableCoins.map((coin) => (
                      <button
                        key={coin}
                        onClick={() => setSelectedCoin(coin)}
                        className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-sm md:text-base ${
                          selectedCoin === coin
                            ? 'bg-yellow-500/30 border-2 border-yellow-500 text-yellow-400'
                            : 'bg-black/50 border border-yellow-500/30 text-white/70 hover:border-yellow-500/50 hover:text-yellow-400'
                        }`}
                      >
                        {coin}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-purple-500/10 border border-yellow-500/30 rounded-lg p-3 md:p-4 w-full md:flex-1 md:max-w-2xl">
                  <div>
                    <h4 className="text-yellow-400 font-semibold mb-2 text-xs md:text-sm">Analysis Process</h4>
                    <ol className="text-white/70 text-xs space-y-1.5 list-decimal list-inside">
                      <li>Pay analysis fee to initiate</li>
                      <li>Wait for processing (analysis runs in background)</li>
                      <li>View personalized results in your account</li>
                    </ol>
                    <p className="text-yellow-400/80 text-xs mt-2 italic">
                      Results are private and exclusive to your account
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section Buttons with Reload */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div className="flex flex-wrap gap-2 md:gap-3">
                <button
                  onClick={() => setActiveSection('overview')}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-xs md:text-sm ${
                    activeSection === 'overview'
                      ? 'bg-yellow-500/30 border-2 border-yellow-500 text-yellow-400'
                      : 'bg-black/50 border border-yellow-500/30 text-white/70 hover:border-yellow-500/50 hover:text-yellow-400'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveSection('pre-pump')}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-xs md:text-sm ${
                    activeSection === 'pre-pump'
                      ? 'bg-yellow-500/30 border-2 border-yellow-500 text-yellow-400'
                      : 'bg-black/50 border border-yellow-500/30 text-white/70 hover:border-yellow-500/50 hover:text-yellow-400'
                  }`}
                >
                  Pre-Pump Signal
                </button>
                <button
                  onClick={() => setActiveSection('narrative')}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-xs md:text-sm ${
                    activeSection === 'narrative'
                      ? 'bg-pink-500/30 border-2 border-pink-500 text-pink-400'
                      : 'bg-black/50 border border-pink-500/30 text-white/70 hover:border-pink-500/50 hover:text-pink-400'
                  }`}
                >
                  Narrative Analyzer
                </button>
                <button
                  onClick={() => setActiveSection('wallet')}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-semibold transition-all text-xs md:text-sm ${
                    activeSection === 'wallet'
                      ? 'bg-cyan-500/30 border-2 border-cyan-500 text-cyan-400'
                      : 'bg-black/50 border border-cyan-500/30 text-white/70 hover:border-cyan-500/50 hover:text-cyan-400'
                  }`}
                >
                  Wallet Genesis
                </button>
              </div>
              <button
                className="px-3 md:px-4 py-1.5 md:py-2 bg-cyan-500/20 border border-cyan-500/50 rounded-lg hover:bg-cyan-500/30 transition-all text-cyan-400 font-semibold flex items-center justify-center gap-2 text-xs md:text-sm w-full sm:w-auto"
                title="Reload analysis (pay less)"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reload
              </button>
            </div>
            </>
            )}
          </div>
        </section>

        {/* Coin Overview Section */}
        {viewMode === 'your-analyses' && activeSection === 'overview' && (
        <section className="relative z-10 py-6 md:py-8">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-4 md:p-6 lg:p-8 shadow-2xl shadow-yellow-500/20">
                <div className="mb-4 md:mb-6">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-yellow-400">{selectedCoin} Overview</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
                  <div className="bg-black/50 rounded-xl p-3 md:p-4 border border-yellow-500/30">
                    <div className="text-white/70 text-xs md:text-sm mb-1">Price</div>
                    <div className="text-lg md:text-2xl font-bold text-yellow-400">${coinData.price.toLocaleString()}</div>
                    <div className={`text-xs md:text-sm mt-1 ${coinData.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {coinData.priceChange24h >= 0 ? '↑' : '↓'} {Math.abs(coinData.priceChange24h)}%
                    </div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 md:p-4 border border-yellow-500/30">
                    <div className="text-white/70 text-xs md:text-sm mb-1">24h Volume</div>
                    <div className="text-lg md:text-2xl font-bold text-cyan-400">${(coinData.volume24h / 1000000).toFixed(1)}M</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 md:p-4 border border-yellow-500/30">
                    <div className="text-white/70 text-xs md:text-sm mb-1">Market Cap</div>
                    <div className="text-lg md:text-2xl font-bold text-purple-400">${(coinData.marketCap / 1000000000).toFixed(1)}B</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 md:p-4 border border-yellow-500/30">
                    <div className="text-white/70 text-xs md:text-sm mb-1">Signal Score</div>
                    <div className="text-lg md:text-2xl font-bold text-yellow-400">{coinData.signals.score}</div>
                    <div className="text-xs md:text-sm mt-1 text-yellow-400/70">{coinData.signals.accumulation}</div>
                  </div>
                </div>

                {/* Price Chart */}
                <div className="mb-4 md:mb-6">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Price Chart (24h)</h3>
                  <div className="bg-black/50 rounded-xl p-3 md:p-6 border border-yellow-500/30 overflow-x-auto">
                    <div className="h-48 md:h-64 min-w-[400px] md:min-w-0 relative">
                      <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="rgb(250, 204, 21)" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="rgb(250, 204, 21)" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <polyline
                          points={coinData.priceHistory.map((price: number, idx: number) => {
                            const x = (idx / (coinData.priceHistory.length - 1)) * 600;
                            const minPrice = Math.min(...coinData.priceHistory);
                            const maxPrice = Math.max(...coinData.priceHistory);
                            const range = maxPrice - minPrice || 1;
                            const y = 200 - ((price - minPrice) / range) * 180;
                            return `${x},${y}`;
                          }).join(' ')}
                          fill="none"
                          stroke="rgb(250, 204, 21)"
                          strokeWidth="2"
                          className="animate-pulse"
                        />
                        <polygon
                          points={`0,200 ${coinData.priceHistory.map((price: number, idx: number) => {
                            const x = (idx / (coinData.priceHistory.length - 1)) * 600;
                            const minPrice = Math.min(...coinData.priceHistory);
                            const maxPrice = Math.max(...coinData.priceHistory);
                            const range = maxPrice - minPrice || 1;
                            const y = 200 - ((price - minPrice) / range) * 180;
                            return `${x},${y}`;
                          }).join(' ')} 600,200`}
                          fill="url(#priceGradient)"
                        />
                      </svg>
                    </div>
                    <div className="flex justify-between text-xs text-white/50 mt-2 overflow-x-auto">
                      <span className="whitespace-nowrap">24h ago</span>
                      <span className="whitespace-nowrap">12h ago</span>
                      <span className="whitespace-nowrap">6h ago</span>
                      <span className="whitespace-nowrap">3h ago</span>
                      <span className="whitespace-nowrap">1h ago</span>
                      <span className="whitespace-nowrap">30m ago</span>
                      <span className="whitespace-nowrap">Now</span>
                    </div>
                  </div>
                </div>

                {/* Volume Chart */}
                <div>
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Volume (24h)</h3>
                  <div className="bg-black/50 rounded-xl p-3 md:p-6 border border-yellow-500/30 overflow-x-auto">
                    <div className="h-48 md:h-64 flex items-end justify-between gap-0.5 md:gap-1.5 pb-2 min-w-[400px] md:min-w-0">
                      {(() => {
                        const maxVol = Math.max(...coinData.volumeHistory);
                        const minVol = Math.min(...coinData.volumeHistory);
                        const range = maxVol - minVol || 1;
                        const chartHeight = 192; // h-48 = 192px on mobile, h-64 = 256px on desktop
                        const minBarHeight = 15; // Minimum 15px for visibility
                        const maxBarHeight = chartHeight - 8; // Leave some padding
                        
                        return coinData.volumeHistory.map((vol: number, idx: number) => {
                          const normalized = range > 0 ? (vol - minVol) / range : 0.5;
                          const barHeight = minBarHeight + (normalized * (maxBarHeight - minBarHeight));
                          
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center group min-w-[2px]">
                              <div
                                className="w-full bg-gradient-to-t from-cyan-500 to-cyan-400 rounded-t transition-all duration-500 hover:from-cyan-400 hover:to-cyan-300 cursor-pointer"
                                style={{ height: `${barHeight}px` }}
                                title={`${vol.toFixed(2)}M - ${idx === 0 ? '24h ago' : idx === coinData.volumeHistory.length - 1 ? 'Now' : `${Math.floor((coinData.volumeHistory.length - idx - 1) / (coinData.volumeHistory.length / 24))}h ago`}`}
                              ></div>
                              <div className="text-[10px] md:text-xs text-white/30 mt-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap hidden md:block">
                                {vol.toFixed(2)}M
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                    <div className="flex justify-between text-xs text-white/50 mt-2 overflow-x-auto">
                      <span className="whitespace-nowrap">24h ago</span>
                      <span className="whitespace-nowrap">12h ago</span>
                      <span className="whitespace-nowrap">6h ago</span>
                      <span className="whitespace-nowrap">3h ago</span>
                      <span className="whitespace-nowrap">1h ago</span>
                      <span className="whitespace-nowrap">Now</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Pre-Pump Signal Monitor Section */}
        {viewMode === 'your-analyses' && activeSection === 'pre-pump' && (
        <section className="relative z-10 py-6 md:py-12">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <ScrollSection direction="up" delay={100}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-4 md:p-6 lg:p-8 shadow-2xl shadow-yellow-500/20 mb-6 md:mb-8">
                <div className="mb-4 md:mb-6">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-yellow-400">Pre-Pump Signal Monitor - {selectedCoin}</h2>
                </div>

                {/* Signal Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
                  {/* Momentum Meter */}
                  <div>
                    <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Momentum Meter</h3>
                    <div className="bg-black/50 rounded-xl p-6 border border-yellow-500/30">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-white/70">Accumulation Intensity</span>
                        <span className="text-yellow-400 font-bold text-lg">{coinData.signals.accumulation}</span>
                      </div>
                      <div className="w-full bg-black/50 rounded-full h-4 mb-2 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 rounded-full transition-all duration-1000"
                          style={{ width: `${coinData.signals.score}%` }}
                        >
                          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-white/50">
                        <span>Low</span>
                        <span>Medium</span>
                        <span>High</span>
                      </div>
                    </div>
                  </div>

                  {/* Signal Score Card */}
                  <div>
                    <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Signal Analysis</h3>
                    <div className="bg-black/50 rounded-xl p-6 border border-yellow-500/30">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Signal Score</span>
                          <span className="text-yellow-400 font-bold text-3xl">{coinData.signals.score}/100</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Time Window</span>
                          <span className="text-purple-400 font-semibold text-xl">{coinData.signals.timeWindow}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Trend</span>
                          <span className={`px-3 py-1 rounded text-sm font-semibold ${
                            coinData.signals.trend === 'up' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {coinData.signals.trend === 'up' ? '↑ Bullish' : '↓ Bearish'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* On-Chain Metrics */}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">On-Chain Metrics</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">New Wallets (24h)</div>
                      <div className="text-2xl font-bold text-green-400">{coinData.onChain.newWallets.toLocaleString()}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Active Wallets</div>
                      <div className="text-2xl font-bold text-cyan-400">{(coinData.onChain.activeWallets / 1000).toFixed(0)}K</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Large Transactions</div>
                      <div className="text-2xl font-bold text-purple-400">{coinData.onChain.largeTransactions}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Whale Activity</div>
                      <div className="text-2xl font-bold text-yellow-400">{coinData.onChain.whaleActivity}</div>
                    </div>
                  </div>
                </div>

                {/* Advanced Signal Metrics */}
                <div>
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Advanced Signal Metrics</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Stealth Wallets Detected</div>
                      <div className="text-2xl font-bold text-yellow-400">{coinData.prePumpData.stealthWallets}</div>
                      <div className="text-xs text-yellow-400/70 mt-1">Coordinated accumulation</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Buy/Sell Pressure</div>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 bg-black/50 rounded-full h-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-green-500 to-green-400" style={{ width: `${coinData.prePumpData.buyPressure}%` }}></div>
                        </div>
                        <span className="text-green-400 font-bold text-sm">{coinData.prePumpData.buyPressure}%</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-black/50 rounded-full h-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-red-500 to-red-400" style={{ width: `${coinData.prePumpData.sellPressure}%` }}></div>
                        </div>
                        <span className="text-red-400 font-bold text-sm">{coinData.prePumpData.sellPressure}%</span>
                      </div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-sm mb-1">Pattern Correlation</div>
                      <div className="text-2xl font-bold text-purple-400">{(coinData.prePumpData.correlationScore * 100).toFixed(0)}%</div>
                      <div className="text-xs text-purple-400/70 mt-1">{coinData.prePumpData.patternMatch} match</div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Narrative Analyzer Section */}
        {viewMode === 'your-analyses' && activeSection === 'narrative' && (
        <section className="relative z-10 py-6 md:py-12">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <ScrollSection direction="up" delay={200}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-pink-500/40 rounded-2xl p-4 md:p-6 lg:p-8 shadow-2xl shadow-pink-500/20 mb-6 md:mb-8">
                <div className="mb-4 md:mb-6">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-pink-400">Narrative Analyzer - {selectedCoin}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
                  {/* Overall Sentiment */}
                  <div>
                    <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Overall Sentiment Score</h3>
                    <div className="bg-black/50 rounded-xl p-6 border border-pink-500/30">
                      <div className="flex items-center justify-center mb-4">
                        <div className="relative w-32 h-32">
                          <svg className="transform -rotate-90 w-32 h-32">
                            <circle
                              cx="64"
                              cy="64"
                              r="56"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="none"
                              className="text-black/30"
                            />
                            <circle
                              cx="64"
                              cy="64"
                              r="56"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="none"
                              strokeDasharray={`${2 * Math.PI * 56}`}
                              strokeDashoffset={`${2 * Math.PI * 56 * (1 - coinData.sentiment.overall / 100)}`}
                              className="text-pink-400 transition-all duration-1000"
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl font-bold text-pink-400">{coinData.sentiment.overall}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-pink-400 font-semibold text-lg">{coinData.sentiment.hypeStage}</p>
                        <p className="text-white/60 text-sm mt-1">Current Hype Stage</p>
                      </div>
                    </div>
                  </div>

                  {/* Hype Cycle Visualization */}
                  <div>
                    <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Hype Cycle</h3>
                    <div className="bg-black/50 rounded-xl p-6 border border-pink-500/30">
                      <div className="h-48 relative">
                        <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="hypeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="rgb(236, 72, 153)" stopOpacity="0.3" />
                              <stop offset="50%" stopColor="rgb(236, 72, 153)" stopOpacity="0.8" />
                              <stop offset="100%" stopColor="rgb(236, 72, 153)" stopOpacity="0.3" />
                            </linearGradient>
                          </defs>
                          <polyline
                            points="0,180 80,120 160,60 240,80 320,140 400,180"
                            fill="none"
                            stroke="rgb(236, 72, 153)"
                            strokeWidth="3"
                          />
                          <polygon
                            points="0,180 80,120 160,60 240,80 320,140 400,180 400,200 0,200"
                            fill="url(#hypeGradient)"
                          />
                          <circle cx="160" cy="60" r="6" fill="rgb(236, 72, 153)" className="animate-pulse" />
                          <text x="160" y="50" textAnchor="middle" className="text-xs fill-pink-400 font-semibold">Peak</text>
                        </svg>
                      </div>
                      <div className="flex justify-between text-xs text-white/50 mt-2">
                        <span>Inception</span>
                        <span>Rising</span>
                        <span>Peak</span>
                        <span>Declining</span>
                        <span>Fatigue</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Platform Breakdown */}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">Platform Sentiment Breakdown</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {[
                      { name: 'Twitter/X', score: coinData.sentiment.twitter, color: 'blue', icon: '🐦' },
                      { name: 'Reddit', score: coinData.sentiment.reddit, color: 'orange', icon: '💬' },
                      { name: 'Discord', score: coinData.sentiment.discord, color: 'purple', icon: '💬' },
                      { name: 'News', score: coinData.sentiment.news, color: 'green', icon: '📰' },
                    ].map((platform, idx) => (
                      <div key={idx} className="bg-black/50 rounded-xl p-4 border border-pink-500/30">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{platform.icon}</span>
                          <div className="text-white/70 text-sm">{platform.name}</div>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex-1 bg-black/50 rounded-full h-3">
                            <div
                              className={`h-full bg-${platform.color}-400 rounded-full transition-all duration-1000`}
                              style={{ width: `${platform.score}%` }}
                            ></div>
                          </div>
                          <span className="text-pink-400 font-bold text-sm">{platform.score}</span>
                        </div>
                        <div className="text-xs text-white/50 mt-1">
                          {platform.score >= 70 ? 'Very Positive' : platform.score >= 50 ? 'Neutral' : 'Negative'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Twitter Posts */}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">🔥 Most Viewed Twitter Posts</h3>
                  <div className="space-y-3">
                    {coinData.twitterPosts?.map((post: any, idx: number) => (
                      <div key={idx} className="bg-black/50 rounded-xl p-4 border border-pink-500/30 hover:border-pink-500/60 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🐦</span>
                            <span className="text-pink-400 font-semibold text-sm">{post.author}</span>
                            <span className="text-white/50 text-xs">{post.time}</span>
                          </div>
                          <div className="text-white/50 text-xs">{post.views.toLocaleString()} views</div>
                        </div>
                        <p className="text-white/80 text-sm mb-2">{post.content}</p>
                        <div className="flex items-center gap-4 text-xs text-white/50">
                          <span>❤️ {post.likes.toLocaleString()}</span>
                          <span>👁️ {post.views.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Latest News */}
                <div>
                  <h3 className="text-xl font-semibold text-white/90 mb-4">📰 Latest News from Google</h3>
                  <div className="space-y-3">
                    {coinData.newsArticles?.map((article: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-black/50 rounded-xl p-4 border border-pink-500/30"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="text-white/90 font-semibold text-sm flex-1 pr-4">
                            {article.title}
                          </h4>
                          <span className="text-white/50 text-xs whitespace-nowrap">{article.time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-white/50">
                          <span className="text-xl">📰</span>
                          <span>{article.source}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Wallet Genesis Story Section */}
        {viewMode === 'your-analyses' && activeSection === 'wallet' && (
        <section className="relative z-10 py-6 md:py-12">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <ScrollSection direction="up" delay={200}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-cyan-500/40 rounded-2xl p-4 md:p-6 lg:p-8 shadow-2xl shadow-cyan-500/20 mb-6 md:mb-8">
                <div className="mb-4 md:mb-6">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-cyan-400">Wallet Genesis Story</h2>
                </div>

                {/* Wallet Address & Coin Info */}
                <div className="mb-6 md:mb-8">
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4 md:p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <div className="text-white/70 text-sm mb-1">Your Wallet</div>
                        <div className="text-cyan-400 font-mono text-sm">9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM</div>
                      </div>
                      <div className="text-right">
                        <div className="text-white/70 text-sm mb-1">Analyzing</div>
                        <div className="text-yellow-400 font-bold text-lg">{selectedCoin}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated Trading History */}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">📜 Trading History - {selectedCoin}</h3>
                  <div className="bg-black/50 rounded-xl p-6 border border-cyan-500/30">
                    <div className="space-y-4">
                      {mockWalletStats.tradingHistory?.map((trade: any, idx: number) => (
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pb-4 border-b border-cyan-500/20 last:border-0">
                          <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full flex items-center justify-center border border-cyan-500/50">
                            <span className="text-cyan-400 font-bold text-sm sm:text-base">{idx + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-white/90 font-semibold text-sm sm:text-base">{trade.action}</span>
                              <span className="text-white/50 text-xs">{trade.date}</span>
                            </div>
                            <div className="text-white/70 text-xs sm:text-sm break-words">
                              {trade.amount} @ {trade.price}
                            </div>
                          </div>
                          <div className={`font-bold text-sm sm:text-base ${trade.result === 'Active' ? 'text-yellow-400' : trade.result.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                            {trade.result}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Trophies */}
                <div className="mb-6 md:mb-8">
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">🏆 Virtual Trophies - {selectedCoin}</h3>
                  <div className="flex flex-wrap gap-4">
                    {mockWalletStats.trophies.map((trophy: string, idx: number) => (
                      <div key={idx} className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/50 rounded-xl px-4 md:px-6 py-3 md:py-4 flex items-center gap-2 md:gap-3 hover:scale-105 transition-transform">
                        <span className="text-2xl md:text-3xl">🏅</span>
                        <span className="text-cyan-400 font-semibold text-sm md:text-base">{trophy}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Report Card */}
                <div>
                  <h3 className="text-lg md:text-xl font-semibold text-white/90 mb-3 md:mb-4">📊 Trading Report Card - {selectedCoin}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                    <div className="bg-black/50 rounded-xl p-6 border border-cyan-500/30">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Total Trades</span>
                          <span className="text-cyan-400 font-bold text-xl">{mockWalletStats.totalTrades}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Win Rate</span>
                          <span className="text-green-400 font-bold text-xl">{mockWalletStats.winRate}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/70">Avg Hold Period</span>
                          <span className="text-yellow-400 font-bold text-xl">{mockWalletStats.avgHoldPeriod}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-cyan-500/20">
                          <span className="text-white/70">First Trade</span>
                          <span className="text-cyan-400 font-semibold text-sm">{mockWalletStats.firstTrade}</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-6 border border-cyan-500/30">
                      <div className="space-y-4">
                        <div>
                          <span className="text-white/70 text-sm block mb-2">Total Volume Traded</span>
                          <span className="text-cyan-400 font-bold text-2xl">{mockWalletStats.totalVolume}</span>
                        </div>
                        <div className="pt-4 border-t border-cyan-500/20">
                          <div className="mb-3">
                            <span className="text-white/70 text-sm block mb-1">Best Trade</span>
                            <span className="text-green-400 font-bold text-xl">{mockWalletStats.bestTrade}</span>
                          </div>
                          <div>
                            <span className="text-white/70 text-sm block mb-1">Worst Trade</span>
                            <span className="text-red-400 font-bold text-xl">{mockWalletStats.worstTrade}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Share Genesis Button */}
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4 md:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h4 className="text-cyan-400 font-semibold mb-1 text-sm md:text-base">Share Your Genesis</h4>
                        <p className="text-white/70 text-xs md:text-sm">Share your wallet genesis story with the community</p>
                      </div>
                      <button className="px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/50 rounded-lg hover:from-cyan-500/30 hover:to-blue-500/30 transition-all text-cyan-400 font-semibold text-sm md:text-base w-full sm:w-auto">
                        Share Genesis
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Shared Genesis Section */}
        {viewMode === 'shared' && (
        <section className="relative z-10 py-6 md:py-8">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <ScrollSection direction="up" delay={0}>
              <div className="mb-4 md:mb-6">
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-cyan-400 mb-2">Shared Genesis</h2>
                <p className="text-white/70 text-xs md:text-sm">Wallet genesis stories shared by users in the community</p>
              </div>

              {/* Filter Section */}
              <div className="bg-black/50 border border-cyan-500/30 rounded-xl p-3 md:p-4 mb-4 md:mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="text-white/90 font-semibold text-sm mb-2 block">
                      Filter by Address
                    </label>
                    <input
                      type="text"
                      value={genesisFilterAddress}
                      onChange={(e) => setGenesisFilterAddress(e.target.value)}
                      placeholder="Enter wallet address..."
                      className="w-full px-4 py-2 bg-black/50 border border-cyan-500/30 rounded-lg text-white/90 placeholder-white/40 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-white/90 font-semibold text-sm mb-2 block">
                      Filter by Ticker
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['', 'SOL', 'BONK', 'BDUCK'].map((ticker) => (
                        <button
                          key={ticker || 'all'}
                          type="button"
                          onClick={() => setGenesisFilterTicker(ticker)}
                          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                            genesisFilterTicker === ticker
                              ? 'bg-cyan-500/30 border-2 border-cyan-500 text-cyan-400'
                              : 'bg-black/50 border border-cyan-500/30 text-white/70 hover:border-cyan-500/50 hover:text-cyan-400'
                          }`}
                        >
                          {ticker || 'All'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shared Genesis Grid - Compressed View */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                {[
                  { 
                    wallet: '0x3A2...7F1', 
                    coin: 'SOL', 
                    totalTrades: 247, 
                    winRate: 68.5, 
                    totalVolume: '$1,245,000',
                    bestTrade: '+$45,200',
                    trophies: ['Diamond Hands', 'Whale Hunter'],
                    sharedBy: '0x3A2...7F1',
                    time: '2h ago' 
                  },
                  { 
                    wallet: '0x9B4...2C8', 
                    coin: 'BONK', 
                    totalTrades: 189, 
                    winRate: 72.3, 
                    totalVolume: '$125,000',
                    bestTrade: '+$12,800',
                    trophies: ['Meme Master', 'Early Adopter'],
                    sharedBy: '0x9B4...2C8',
                    time: '5h ago' 
                  },
                  { 
                    wallet: '0x5E7...9D3', 
                    coin: 'BDUCK', 
                    totalTrades: 156, 
                    winRate: 65.8, 
                    totalVolume: '$89,500',
                    bestTrade: '+$8,900',
                    trophies: ['Boss Trader', 'Long Term Holder'],
                    sharedBy: '0x5E7...9D3',
                    time: '8h ago' 
                  },
                  { 
                    wallet: '0x1F8...6A4', 
                    coin: 'SOL', 
                    totalTrades: 312, 
                    winRate: 71.2, 
                    totalVolume: '$2,100,000',
                    bestTrade: '+$78,500',
                    trophies: ['DeFi Master', 'Diamond Hands'],
                    sharedBy: '0x1F8...6A4',
                    time: '12h ago' 
                  },
                  { 
                    wallet: '0x7C3...9A1', 
                    coin: 'BONK', 
                    totalTrades: 201, 
                    winRate: 69.5, 
                    totalVolume: '$156,000',
                    bestTrade: '+$15,200',
                    trophies: ['Community Builder', 'Meme Master'],
                    sharedBy: '0x7C3...9A1',
                    time: '15h ago' 
                  },
                  { 
                    wallet: '0x4B2...8C5', 
                    coin: 'BDUCK', 
                    totalTrades: 178, 
                    winRate: 67.3, 
                    totalVolume: '$98,200',
                    bestTrade: '+$9,800',
                    trophies: ['Community Leader', 'Boss Trader'],
                    sharedBy: '0x4B2...8C5',
                    time: '18h ago' 
                  },
                ]
                .filter((genesis) => {
                  // Filter by address
                  if (genesisFilterAddress.trim()) {
                    const filterLower = genesisFilterAddress.toLowerCase();
                    const walletMatch = genesis.wallet.toLowerCase().includes(filterLower);
                    const sharedByMatch = genesis.sharedBy.toLowerCase().includes(filterLower);
                    if (!walletMatch && !sharedByMatch) {
                      return false;
                    }
                  }
                  // Filter by ticker
                  if (genesisFilterTicker) {
                    if (genesis.coin !== genesisFilterTicker) {
                      return false;
                    }
                  }
                  return true;
                })
                .map((genesis, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-cyan-500/30 rounded-xl p-4 hover:border-cyan-500/50 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-cyan-400">{genesis.coin}</h3>
                        <span className="text-cyan-400/70 text-sm">{genesis.totalTrades} trades</span>
                      </div>
                      <span className="text-white/50 text-xs">{genesis.time}</span>
                    </div>
                    <div className="mb-3">
                      <div className="text-white/50 text-xs mb-1">Wallet</div>
                      <div className="text-cyan-400 font-mono text-xs">{genesis.wallet}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <div className="text-white/50 text-xs mb-1">Win Rate</div>
                        <div className="text-green-400 font-semibold text-sm">{genesis.winRate}%</div>
                      </div>
                      <div>
                        <div className="text-white/50 text-xs mb-1">Best Trade</div>
                        <div className="text-green-400 font-semibold text-sm">{genesis.bestTrade}</div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="text-white/50 text-xs mb-1">Total Volume</div>
                      <div className="text-cyan-400 font-semibold text-sm">{genesis.totalVolume}</div>
                    </div>
                    <div className="mb-3">
                      <div className="text-white/50 text-xs mb-1">Trophies</div>
                      <div className="flex flex-wrap gap-1">
                        {genesis.trophies.map((trophy, tIdx) => (
                          <span key={tIdx} className="px-2 py-0.5 bg-cyan-500/20 border border-cyan-500/50 rounded text-cyan-400 text-xs">
                            {trophy}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-cyan-500/20">
                      <div className="text-white/50 text-xs">Shared by</div>
                      <div className="text-cyan-400 font-mono text-xs">{genesis.sharedBy}</div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Footer Section */}
        <section className="relative z-10 py-12">
          <div className="max-w-6xl mx-auto px-6">
            <ScrollSection direction="up" delay={0}>
              <Footer />
            </ScrollSection>
          </div>
        </section>

        {/* Blur Overlay - Covers whole site except header/footer, appears immediately */}
        {showBottomButton && (
          <div className="fixed top-24 md:top-0 md:left-48 bottom-0 right-0 z-40 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/70 to-black/50 backdrop-blur-lg"></div>
          </div>
        )}

        {/* Center Example Button - Only shows when scrolled to bottom */}
        {showBottomButton && (
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-slide-up">
            <div className="text-center mb-4">
              <p className="text-yellow-400 font-semibold text-lg mb-2">You've seen the example!</p>
              <p className="text-white/70 text-sm">This is a mock demonstration of Boss Tools</p>
            </div>
          </div>
        )}

        {/* Create New Analysis Modal */}
        {showCreateAnalysisModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <div className="bg-gradient-to-br from-black/95 via-black/98 to-black/95 border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-4 md:p-6 lg:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto relative">
              {/* Close Button */}
              <button
                onClick={() => setShowCreateAnalysisModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="text-center mb-4 md:mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 bg-yellow-400/20 rounded-full mb-3 md:mb-4">
                  <svg className="w-6 h-6 md:w-8 md:h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">
                  Create New Analysis
                </h2>
                <p className="text-white/80 text-xs md:text-sm">
                  Select a coin and initiate a comprehensive analysis
                </p>
              </div>

              {/* Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!contractAddress.trim()) {
                    return; // Don't submit if address is empty
                  }
                  setIsSubmitting(true);
                  // Simulate API call
                  setTimeout(() => {
                    setIsSubmitting(false);
                    setShowCreateAnalysisModal(false);
                    setContractAddress(''); // Reset form
                    // In real implementation, this would trigger the analysis
                  }, 1500);
                }}
                className="space-y-6"
              >
                {/* Contract Address Input */}
                <div>
                  <label className="text-white/90 font-semibold text-sm mb-2 block">
                    Token Contract Address
                  </label>
                  <input
                    type="text"
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    placeholder="Enter Solana token contract address..."
                    className="w-full px-4 py-3 bg-black/50 border border-yellow-500/30 rounded-lg text-white/90 placeholder-white/40 focus:outline-none focus:border-yellow-500/50 focus:ring-2 focus:ring-yellow-500/20 transition-all font-mono text-sm"
                  />
                  <p className="text-white/50 text-xs mt-2">
                    Enter the contract address of the token you want to analyze
                  </p>
                </div>

                {/* Analysis Details */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <h3 className="text-yellow-400 font-semibold mb-3 text-sm">Analysis Includes:</h3>
                  <ul className="space-y-2 text-white/70 text-xs">
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">▸</span>
                      <span>Price trends and market analysis</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">▸</span>
                      <span>Pre-pump signal monitoring</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">▸</span>
                      <span>Narrative and sentiment analysis</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">▸</span>
                      <span>On-chain metrics and wallet activity</span>
                    </li>
                  </ul>
                </div>

                {/* Payment Info */}
                <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white/70 text-sm">Analysis Fee</span>
                    <span className="text-yellow-400 font-bold text-lg">0.1 SOL</span>
                  </div>
                  <p className="text-white/50 text-xs">
                    Results will be available in your account after processing
                  </p>
                </div>

                {/* Submit Button */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateAnalysisModal(false)}
                    className="flex-1 px-6 py-3 bg-black/50 border border-yellow-500/30 rounded-lg hover:bg-black/70 transition-all text-white/70 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !contractAddress.trim()}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-lg hover:from-yellow-500/30 hover:to-yellow-600/30 transition-all text-yellow-400 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    ) : (
                      'Create Analysis'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

