'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatNumberWithCommas } from '@/lib/format';

export default function DuckBankExample() {
  const [showBottomButton, setShowBottomButton] = useState(false);
  const [expandedPoolId, setExpandedPoolId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'your-pools'>('list');
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [selectedToken, setSelectedToken] = useState<string>('');
  const [poolName, setPoolName] = useState('');
  const [stakingMode, setStakingMode] = useState('');
  const [maxSeats, setMaxSeats] = useState('');
  const [totalRewards, setTotalRewards] = useState('');
  const [stakingPeriod, setStakingPeriod] = useState('');
  const [walletListPage, setWalletListPage] = useState(1);
  const [participantListPage, setParticipantListPage] = useState<Record<number, number>>({});
  const itemsPerPage = 10;

  // Mock tokens in wallet
  const walletTokens = [
    { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', symbol: 'BDUCK', balance: 1250000, name: 'BossDuck Token' },
    { address: 'So11111111111111111111111111111111111111112', symbol: 'SOL', balance: 45.5, name: 'Solana' },
    { address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', balance: 2500, name: 'USD Coin' },
    { address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', symbol: 'USDT', balance: 1800, name: 'Tether USD' },
    { address: 'SHIBA1111111111111111111111111111111111111111', symbol: 'SHIBA', balance: 500000, name: 'Shiba Inu' },
    { address: 'DOGE1111111111111111111111111111111111111111', symbol: 'DOGE', balance: 10000, name: 'Dogecoin' },
  ];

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

  // Mock data for active staking pools
  const mockPools = [
    {
      id: 1,
      name: 'Community Growth Pool',
      creator: '0x7A3...9F2',
      status: 'active',
      mode: 'With Token Lock',
      totalRewards: 500000,
      rewardsRemaining: 500000,
      maxSeats: 100,
      currentParticipants: 67,
      stakingPeriod: '30 days',
      timeRemaining: '12d 8h 45m',
      createdAt: '2024-01-15',
      tokenSymbol: 'BDUCK',
      isYourPool: false,
      participants: [
        { wallet: '0x3A2...7F1', staked: 5000, stakingSince: '2024-01-15', estimatedReward: 2500 },
        { wallet: '0x9B4...2C8', staked: 12000, stakingSince: '2024-01-16', estimatedReward: 6000 },
        { wallet: '0x5E7...9D3', staked: 8000, stakingSince: '2024-01-17', estimatedReward: 4000 },
      ],
      detailedStats: {
        totalStaked: 25000,
        averageStake: 373.1,
        topStaker: { wallet: '0x9B4...2C8', staked: 12000, estimatedReward: 6000 },
        participationRate: 67,
      },
    },
    {
      id: 2,
      name: 'Flexible Staking Pool',
      creator: '0x4B8...1C5',
      status: 'active',
      mode: 'Without Token Lock',
      totalRewards: 300000,
      rewardsRemaining: 300000,
      maxSeats: 50,
      currentParticipants: 32,
      stakingPeriod: '60 days',
      timeRemaining: '45d 3h 20m',
      createdAt: '2024-01-10',
      tokenSymbol: 'SHIBA',
      isYourPool: true,
      participants: [
        { wallet: '0x1F8...6A4', staked: 15000, stakingSince: '2024-01-10', estimatedReward: 7500 },
        { wallet: '0x2C9...5B7', staked: 10000, stakingSince: '2024-01-12', estimatedReward: 5000 },
        { wallet: '0x8D3...9E2', staked: 20000, stakingSince: '2024-01-11', estimatedReward: 10000 },
      ],
      detailedStats: {
        totalStaked: 45000,
        averageStake: 1406.3,
        topStaker: { wallet: '0x8D3...9E2', staked: 20000, estimatedReward: 10000 },
        participationRate: 64,
      },
    },
    {
      id: 3,
      name: 'Long Term Holders Pool',
      creator: '0x9D2...7E4',
      status: 'active',
      mode: 'With Token Lock',
      totalRewards: 750000,
      rewardsRemaining: 750000,
      maxSeats: 200,
      currentParticipants: 124,
      stakingPeriod: '90 days',
      timeRemaining: '78d 15h 10m',
      createdAt: '2024-01-05',
      tokenSymbol: 'DOGE',
      isYourPool: false,
      participants: [
        { wallet: '0x6E4...8C1', staked: 25000, stakingSince: '2024-01-05', estimatedReward: 12500 },
        { wallet: '0x3F7...2A9', staked: 18000, stakingSince: '2024-01-06', estimatedReward: 9000 },
        { wallet: '0x5B2...6D4', staked: 30000, stakingSince: '2024-01-07', estimatedReward: 15000 },
      ],
      detailedStats: {
        totalStaked: 73000,
        averageStake: 588.7,
        topStaker: { wallet: '0x5B2...6D4', staked: 30000, estimatedReward: 15000 },
        participationRate: 62,
      },
    },
  ];

  // Mock data for completed pools
  const completedPools = [
    {
      id: 4,
      name: 'Early Adopters Pool',
      creator: '0x1A2...3B4',
      status: 'completed',
      mode: 'With Token Lock',
      totalRewards: 200000,
      distributedRewards: 200000,
      participants: 45,
      completedAt: '2024-01-20',
      period: '30 days',
      tokenSymbol: 'BDUCK',
      isYourPool: false,
      detailedStats: {
        totalStaked: 180000,
        averageStake: 4000,
        topStaker: { wallet: '0x7C3...9A1', staked: 25000, reward: 12500 },
        participationRate: 45,
      },
    },
    {
      id: 5,
      name: 'Community Rewards Pool',
      creator: '0x5C6...7D8',
      status: 'completed',
      mode: 'Without Token Lock',
      totalRewards: 150000,
      distributedRewards: 150000,
      currentParticipants: 28,
      completedAt: '2024-01-18',
      period: '45 days',
      tokenSymbol: 'SOL',
      isYourPool: true,
      participants: [
        { wallet: '0x4B2...8C5', staked: 20000, stakingSince: '2024-01-01', reward: 10000 },
        { wallet: '0x3F7...2A9', staked: 15000, stakingSince: '2024-01-05', reward: 7500 },
        { wallet: '0x8D3...9E2', staked: 10000, stakingSince: '2024-01-10', reward: 5000 },
      ],
      detailedStats: {
        totalStaked: 120000,
        averageStake: 4285.7,
        topStaker: { wallet: '0x4B2...8C5', staked: 20000, reward: 10000 },
        participationRate: 56,
      },
    },
  ];

  // Filter pools based on active tab and search
  const allPools = activeTab === 'active' ? mockPools : completedPools;
  const filteredPools = allPools.filter(pool => {
    if (viewMode === 'your-pools' && !pool.isYourPool) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        pool.name.toLowerCase().includes(query) ||
        pool.creator.toLowerCase().includes(query) ||
        (pool.tokenSymbol && pool.tokenSymbol.toLowerCase().includes(query))
      );
    }
    return true;
  });

  // Count user's pools
  const yourPoolsCount = [...mockPools, ...completedPools].filter(p => p.isYourPool).length;
  
  // Get user's pools for detailed view
  const yourPools = [...mockPools, ...completedPools].filter(p => p.isYourPool);

  // Mock all wallets statistics (for Your Pools statistics)
  // Using deterministic seed based on index for consistent data
  const allWalletsStats = Array.from({ length: 123 }, (_, i) => {
    const seed = i * 7919; // Prime number for better distribution
    return {
      wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
      totalStaked: Math.floor((seed % 500000) + 10000),
      poolsParticipated: Math.floor((seed % 15) + 1),
      totalRewards: Math.floor((seed % 100000) + 5000),
      avgStake: Math.floor((seed % 50000) + 1000),
      lastActivity: `${(seed % 24)}h ago`,
    };
  }).sort((a, b) => b.totalStaked - a.totalStaked);

  const totalPages = Math.ceil(allWalletsStats.length / itemsPerPage);
  const paginatedWallets = allWalletsStats.slice(
    (walletListPage - 1) * itemsPerPage,
    walletListPage * itemsPerPage
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Dashboard Header */}
        <section className="relative z-10 py-12 border-b border-yellow-500/20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 bg-clip-text text-transparent">
                  Duck Bank Mock Example
                </h1>
                <p className="text-white/70">Mock staking pools and interface demonstration</p>
              </div>
              <Link
                href="/staking"
                className="px-6 py-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg hover:bg-yellow-500/30 transition-all text-yellow-400 font-semibold whitespace-nowrap"
              >
                ← Back to Description
              </Link>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* All Pools Button */}
                <button
                  onClick={() => {
                    if (viewMode !== 'list' || showCreatePool || showStatistics) {
                      setViewMode('list');
                      setShowCreatePool(false);
                      setShowStatistics(false);
                    }
                  }}
                  disabled={viewMode === 'list' && !showCreatePool && !showStatistics}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold flex-1 sm:flex-none ${
                    viewMode === 'list' && !showCreatePool && !showStatistics
                      ? 'bg-yellow-500/30 border-yellow-500/50 text-yellow-400 cursor-not-allowed opacity-75'
                      : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30'
                  }`}
                >
                  All Pools
                </button>

                {/* Create Pool Button */}
                <button
                  onClick={() => {
                    if (!showCreatePool) {
                      setShowCreatePool(true);
                      setShowStatistics(false);
                      setViewMode('list');
                    }
                  }}
                  disabled={showCreatePool}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold flex-1 sm:flex-none ${
                    showCreatePool
                      ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400 cursor-not-allowed opacity-75'
                      : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                  }`}
                >
                  Create Pool
                </button>

                {/* Statistics Button */}
                <button
                  onClick={() => {
                    if (!showStatistics) {
                      setShowStatistics(true);
                      setShowCreatePool(false);
                      setViewMode('list');
                    }
                  }}
                  disabled={showStatistics}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold flex-1 sm:flex-none ${
                    showStatistics
                      ? 'bg-pink-500/30 border-pink-500/50 text-pink-400 cursor-not-allowed opacity-75'
                      : 'bg-pink-500/20 border-pink-500/50 text-pink-400 hover:bg-pink-500/30'
                  }`}
                >
                  Statistics
                </button>
              </div>

              {/* Your Pools Button - Right Side */}
              <button
                onClick={() => {
                  if (viewMode !== 'your-pools') {
                    setViewMode('your-pools');
                    setShowCreatePool(false);
                    setShowStatistics(false);
                  }
                }}
                disabled={viewMode === 'your-pools'}
                className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold relative w-full sm:w-auto ${
                  viewMode === 'your-pools'
                    ? 'bg-yellow-500/30 border-yellow-500/50 text-yellow-400 cursor-not-allowed opacity-75'
                    : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30'
                }`}
              >
                Your Pools
                {yourPoolsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] sm:text-xs">
                    {yourPoolsCount}
                  </span>
                )}
              </button>
            </div>

            {/* Search Bar and Tabs - Only show in list mode and when not showing create pool or statistics */}
            {viewMode === 'list' && !showCreatePool && !showStatistics && (
              <div className="flex flex-col md:flex-row gap-4 mb-6 mt-6">
                {/* Search Bar */}
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by pool name, creator, or ticker..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-3 pl-10 bg-black/50 border border-yellow-500/30 rounded-lg text-white placeholder-white/50 focus:border-yellow-500/60 focus:outline-none"
                    />
                    <svg
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-400/70"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>

                {/* Active/Completed Tabs */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('active')}
                    className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-lg font-semibold transition-all flex-1 sm:flex-none ${
                      activeTab === 'active'
                        ? 'bg-yellow-500/30 border-2 border-yellow-500 text-yellow-400'
                        : 'bg-black/50 border border-yellow-500/30 text-white/70 hover:border-yellow-500/50 hover:text-yellow-400'
                    }`}
                  >
                    Active ({mockPools.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-lg font-semibold transition-all flex-1 sm:flex-none ${
                      activeTab === 'completed'
                        ? 'bg-purple-500/30 border-2 border-purple-500 text-purple-400'
                        : 'bg-black/50 border border-purple-500/30 text-white/70 hover:border-purple-500/50 hover:text-purple-400'
                    }`}
                  >
                    Completed ({completedPools.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Your Pools Detailed View */}
        {viewMode === 'your-pools' && (
          <section className="relative z-10 py-8">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={0}>
                <div className="mb-8">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-yellow-400">Your Pools - Detailed View</h2>
                  </div>
                  
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-8">
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Total Created</div>
                      <div className="text-xl sm:text-2xl font-bold text-yellow-400">{yourPoolsCount}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Active</div>
                      <div className="text-xl sm:text-2xl font-bold text-green-400">{mockPools.filter(p => p.isYourPool).length}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Completed</div>
                      <div className="text-xl sm:text-2xl font-bold text-purple-400">{completedPools.filter(p => p.isYourPool).length}</div>
                    </div>
                  </div>

                  {/* Your Pools List */}
                  <div className="space-y-6">
                    {yourPools.map((pool) => {
                      const participationPercentage = pool.status === 'active' && 'maxSeats' in pool && pool.maxSeats 
                        ? ((pool.currentParticipants || 0) / pool.maxSeats) * 100 
                        : 0;
                      const isExpanded = expandedPoolId === pool.id;
                      const borderColorValue = pool.status === 'active' ? 'border-yellow-500/40' : 'border-purple-500/40';
                      const shadowColor = pool.status === 'active' ? 'shadow-yellow-500/20' : 'shadow-purple-500/20';
                      
                      return (
                        <div
                          key={pool.id}
                          className={`bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 ${borderColorValue} rounded-2xl p-6 md:p-8 shadow-2xl ${shadowColor} transition-all`}
                        >
                          <div className="flex flex-col sm:flex-row items-start justify-between mb-4 gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-yellow-400 break-words">{pool.name}</h3>
                                {pool.tokenSymbol && (
                                  <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded text-cyan-400 text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0">
                                    {pool.tokenSymbol}
                                  </span>
                                )}
                                <span className="px-2 py-1 bg-blue-500/20 border border-blue-500/50 rounded text-blue-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                  YOUR POOL
                                </span>
                                {pool.status === 'active' && (
                                  <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-xs font-semibold">
                                    {pool.status.toUpperCase()}
                                  </span>
                                )}
                                {pool.status === 'completed' && (
                                  <span className="px-3 py-1 bg-gray-500/20 border border-gray-500/50 rounded-lg text-gray-400 text-xs font-semibold">
                                    {pool.status.toUpperCase()}
                                  </span>
                                )}
                                <span className={`px-3 py-1 border rounded-lg text-xs font-semibold ${
                                  pool.mode === 'With Token Lock'
                                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                                    : 'bg-purple-500/20 border-purple-500/50 text-purple-400'
                                }`}>
                                  {pool.mode}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-white/70 mb-4">
                                <div>
                                  <span className="text-yellow-400/70">Created by:</span>{' '}
                                  <span className="text-yellow-400 font-mono">{pool.creator}</span>
                                </div>
                                <div>
                                  <span className="text-yellow-400/70">Period:</span>{' '}
                                  <span className="text-yellow-400">{('stakingPeriod' in pool ? pool.stakingPeriod : pool.period)}</span>
                                </div>
                                <div>
                                  <span className="text-yellow-400/70">Created:</span>{' '}
                                  <span className="text-yellow-400">{('createdAt' in pool ? pool.createdAt : ('completedAt' in pool ? pool.completedAt : 'N/A'))}</span>
                                </div>
                                {'completedAt' in pool && pool.completedAt && (
                                  <div>
                                    <span className="text-purple-400/70">Completed:</span>{' '}
                                    <span className="text-purple-400">{pool.completedAt}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            {'timeRemaining' in pool && pool.timeRemaining && (
                              <div className="text-right">
                                <div className="text-white/70 text-sm mb-1">Time Remaining</div>
                                <div className="text-yellow-400 font-bold text-lg">{pool.timeRemaining}</div>
                              </div>
                            )}
                          </div>

                          {/* Pool Stats */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
                            <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Total Rewards</div>
                              <div className="text-xl sm:text-2xl font-bold text-yellow-400">{formatNumberWithCommas(pool.totalRewards)}</div>
                              <div className="text-xs text-yellow-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'}</div>
                            </div>
                            {pool.status === 'active' && 'rewardsRemaining' in pool && (
                              <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                                <div className="text-white/70 text-xs sm:text-sm mb-1">Remaining</div>
                                <div className="text-xl sm:text-2xl font-bold text-green-400">{formatNumberWithCommas(pool.rewardsRemaining)}</div>
                                <div className="text-xs text-green-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'}</div>
                              </div>
                            )}
                            {pool.status === 'completed' && 'distributedRewards' in pool && (
                              <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-purple-500/30">
                                <div className="text-white/70 text-xs sm:text-sm mb-1">Distributed</div>
                                <div className="text-xl sm:text-2xl font-bold text-green-400">{formatNumberWithCommas(pool.distributedRewards)}</div>
                                <div className="text-xs text-green-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'}</div>
                              </div>
                            )}
                            <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Participants</div>
                              <div className="text-xl sm:text-2xl font-bold text-cyan-400">{pool.currentParticipants || (typeof pool.participants === 'number' ? pool.participants : Array.isArray(pool.participants) ? pool.participants.length : 0)}/{('maxSeats' in pool && pool.maxSeats) || 'N/A'}</div>
                              {'maxSeats' in pool && pool.maxSeats && (
                                <div className="w-full bg-black/50 rounded-full h-2 mt-2">
                                  <div
                                    className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-1000"
                                    style={{ width: `${participationPercentage}%` }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* View Participants Button */}
                          <button
                            onClick={() => setExpandedPoolId(isExpanded ? null : pool.id)}
                            className={`w-full px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border-2 rounded-lg font-semibold transition-all mb-4 ${
                              isExpanded
                                ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                            }`}
                          >
                            {isExpanded ? 'Hide' : 'View'} Participants
                            <span className="ml-2">{isExpanded ? '▲' : '▼'}</span>
                          </button>

                          {/* All Participants - Only show when expanded */}
                          {isExpanded && (() => {
                            // Generate all participants - use pool.participants if available, otherwise generate from currentParticipants
                            const participantsArray = Array.isArray(pool.participants) ? pool.participants : [];
                            const allParticipants = participantsArray.length > 0
                              ? Array.from({ length: pool.currentParticipants || participantsArray.length }, (_, i) => {
                                  if (i < participantsArray.length) {
                                    return participantsArray[i];
                                  }
                                  // Generate mock participants for remaining slots
                                  const seed = (pool.id * 1000) + i;
                                  return {
                                    wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
                                    staked: Math.floor((seed % 50000) + 1000),
                                    stakingSince: new Date(Date.now() - (seed % 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                                    estimatedReward: Math.floor((seed % 25000) + 500),
                                  };
                                })
                              : [];
                            
                            if (allParticipants.length === 0) return null;
                            
                            const currentPage = participantListPage[pool.id] || 1;
                            const totalParticipantPages = Math.ceil(allParticipants.length / itemsPerPage);
                            const paginatedParticipants = allParticipants.slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            );
                            
                            return (
                              <div className="bg-black/50 rounded-xl p-4 sm:p-6 border border-cyan-500/30 mb-4">
                                <div className="flex flex-col gap-4 mb-4">
                                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-3">
                                    <div className="text-white/70 text-xs sm:text-sm">
                                      Page {currentPage} of {totalParticipantPages}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-3 mb-4">
                                  {paginatedParticipants.length > 0 ? (
                                    paginatedParticipants.map((participant, idx) => (
                                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-3 px-3 sm:px-4 bg-black/30 rounded-lg border border-cyan-500/10 hover:border-cyan-500/30 transition-all gap-3">
                                        <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
                                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-cyan-500/30 to-cyan-600/20 border border-cyan-500/50 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-cyan-400 font-bold text-xs sm:text-sm">#{((currentPage - 1) * itemsPerPage) + idx + 1}</span>
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="text-white/90 font-mono text-xs sm:text-sm truncate">{participant.wallet}</div>
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-white/50 mt-1">
                                              <span>Staking since {participant.stakingSince}</span>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="text-right sm:text-right w-full sm:w-auto flex sm:block justify-between sm:justify-end items-center sm:items-end">
                                          <div className="text-cyan-400 font-bold text-sm sm:text-base">{formatNumberWithCommas(participant.staked)} {pool.tokenSymbol || 'TOKEN'}</div>
                                          <div className="text-white/50 text-xs">Staked</div>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-center py-8 text-white/50 text-sm">
                                      No participants found.
                                    </div>
                                  )}
                                </div>
                                
                                {/* Pagination */}
                                {totalParticipantPages > 1 && (
                                  <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-cyan-500/20 gap-3">
                                    <button
                                      onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: Math.max(1, currentPage - 1) })}
                                      disabled={currentPage === 1}
                                      className={`px-3 sm:px-4 py-2 text-sm sm:text-base border rounded-lg font-semibold transition-all w-full sm:w-auto ${
                                        currentPage === 1
                                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/50 cursor-not-allowed'
                                          : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                                      }`}
                                    >
                                      ← Previous
                                    </button>
                                    <div className="flex gap-1 sm:gap-2 flex-wrap justify-center">
                                      {Array.from({ length: Math.min(5, totalParticipantPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalParticipantPages <= 5) {
                                          pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                          pageNum = i + 1;
                                        } else if (currentPage >= totalParticipantPages - 2) {
                                          pageNum = totalParticipantPages - 4 + i;
                                        } else {
                                          pageNum = currentPage - 2 + i;
                                        }
                                        return (
                                          <button
                                            key={pageNum}
                                            onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: pageNum })}
                                            className={`px-2 sm:px-3 py-1.5 sm:py-2 text-sm border rounded-lg font-semibold transition-all ${
                                              currentPage === pageNum
                                                ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/70 hover:bg-cyan-500/20'
                                            }`}
                                          >
                                            {pageNum}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <button
                                      onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: Math.min(totalParticipantPages, currentPage + 1) })}
                                      disabled={currentPage === totalParticipantPages}
                                      className={`px-3 sm:px-4 py-2 text-sm sm:text-base border rounded-lg font-semibold transition-all w-full sm:w-auto ${
                                        currentPage === totalParticipantPages
                                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/50 cursor-not-allowed'
                                          : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                                      }`}
                                    >
                                      Next →
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ScrollSection>
            </div>
          </section>
        )}

        {/* Pools Section - Only show when not in create pool or statistics mode */}
        {viewMode === 'list' && !showCreatePool && !showStatistics && (
          <section className="relative z-10 py-8">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={0}>
                {filteredPools.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-white/70 text-lg">No pools found matching your search criteria.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {filteredPools.map((pool) => {
                      const participationPercentage = 'maxSeats' in pool && pool.maxSeats && 'currentParticipants' in pool && pool.currentParticipants ? (pool.currentParticipants / pool.maxSeats) * 100 : 0;
                      const isExpanded = expandedPoolId === pool.id;
                      const borderColorValue = activeTab === 'active' ? 'border-yellow-500/40' : 'border-purple-500/40';
                      const shadowColor = activeTab === 'active' ? 'shadow-yellow-500/20' : 'shadow-purple-500/20';
                      
                      return (
                        <div
                          key={pool.id}
                          className={`bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 ${borderColorValue} rounded-2xl p-6 md:p-8 shadow-2xl ${shadowColor} transition-all`}
                        >
                          <div className="flex flex-col sm:flex-row items-start justify-between mb-6 gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-yellow-400 break-words">{pool.name}</h3>
                                {pool.tokenSymbol && (
                                  <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded text-cyan-400 text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0">
                                    {pool.tokenSymbol}
                                  </span>
                                )}
                                {pool.isYourPool && (
                                  <span className="px-2 py-1 bg-blue-500/20 border border-blue-500/50 rounded text-blue-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                    YOUR POOL
                                  </span>
                                )}
                                {pool.status === 'active' && (
                                  <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-xs font-semibold">
                                    {pool.status.toUpperCase()}
                                  </span>
                                )}
                                {pool.status === 'completed' && (
                                  <span className="px-3 py-1 bg-gray-500/20 border border-gray-500/50 rounded-lg text-gray-400 text-xs font-semibold">
                                    {pool.status.toUpperCase()}
                                  </span>
                                )}
                                <span className={`px-3 py-1 border rounded-lg text-xs font-semibold ${
                                  pool.mode === 'With Token Lock'
                                    ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                                    : 'bg-purple-500/20 border-purple-500/50 text-purple-400'
                                }`}>
                                  {pool.mode}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-white/70 mb-4">
                                <div>
                                  <span className="text-yellow-400/70">Created by:</span>{' '}
                                  <span className="text-yellow-400 font-mono">{pool.creator}</span>
                                </div>
                                <div>
                                  <span className="text-yellow-400/70">Period:</span>{' '}
                                  <span className="text-yellow-400">{('stakingPeriod' in pool ? pool.stakingPeriod : pool.period)}</span>
                                </div>
                                <div>
                                  <span className="text-yellow-400/70">Created:</span>{' '}
                                  <span className="text-yellow-400">{('createdAt' in pool ? pool.createdAt : ('completedAt' in pool ? pool.completedAt : 'N/A'))}</span>
                                </div>
                                {'completedAt' in pool && pool.completedAt && (
                                  <div>
                                    <span className="text-purple-400/70">Completed:</span>{' '}
                                    <span className="text-purple-400">{pool.completedAt}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            {'timeRemaining' in pool && pool.timeRemaining && (
                              <div className="text-right">
                                <div className="text-white/70 text-sm mb-1">Time Remaining</div>
                                <div className="text-yellow-400 font-bold text-lg">{pool.timeRemaining}</div>
                              </div>
                            )}
                          </div>

                          {/* Pool Stats */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
                            <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Total Rewards</div>
                              <div className="text-xl sm:text-2xl font-bold text-yellow-400">{formatNumberWithCommas(pool.totalRewards)}</div>
                              <div className="text-xs text-yellow-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'}</div>
                            </div>
                            {pool.status === 'completed' && 'distributedRewards' in pool && (
                              <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-purple-500/30">
                                <div className="text-white/70 text-xs sm:text-sm mb-1">Distributed</div>
                                <div className="text-xl sm:text-2xl font-bold text-green-400">{formatNumberWithCommas(pool.distributedRewards)}</div>
                                <div className="text-xs text-green-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'}</div>
                              </div>
                            )}
                            {pool.detailedStats && (
                              <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                                <div className="text-white/70 text-xs sm:text-sm mb-1">Average Stake</div>
                                <div className="text-xl sm:text-2xl font-bold text-yellow-400">{formatNumberWithCommas(pool.detailedStats.averageStake)}</div>
                                <div className="text-xs text-yellow-400/70 mt-1">{pool.tokenSymbol || 'TOKEN'} per participant</div>
                              </div>
                            )}
                            <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Participants</div>
                              <div className="text-xl sm:text-2xl font-bold text-cyan-400">{pool.currentParticipants || (typeof pool.participants === 'number' ? pool.participants : Array.isArray(pool.participants) ? pool.participants.length : 0)}/{('maxSeats' in pool && pool.maxSeats) || 'N/A'}</div>
                              {'maxSeats' in pool && pool.maxSeats && (
                                <div className="w-full bg-black/50 rounded-full h-2 mt-2">
                                  <div
                                    className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-1000"
                                    style={{ width: `${participationPercentage}%` }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* View Participants Button */}
                          <button
                            onClick={() => setExpandedPoolId(isExpanded ? null : pool.id)}
                            className={`w-full px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border-2 rounded-lg font-semibold transition-all mb-4 ${
                              isExpanded
                                ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                            }`}
                          >
                            {isExpanded ? 'Hide' : 'View'} Participants
                            <span className="ml-2">{isExpanded ? '▲' : '▼'}</span>
                          </button>

                          {/* All Participants - Only show when expanded */}
                          {isExpanded && (() => {
                            // Generate all participants - use pool.participants if available, otherwise generate from currentParticipants
                            const participantsArray = Array.isArray(pool.participants) ? pool.participants : [];
                            const allParticipants = participantsArray.length > 0
                              ? Array.from({ length: pool.currentParticipants || participantsArray.length }, (_, i) => {
                                  if (i < participantsArray.length) {
                                    return participantsArray[i];
                                  }
                                  // Generate mock participants for remaining slots
                                  const seed = (pool.id * 1000) + i;
                                  return {
                                    wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
                                    staked: Math.floor((seed % 50000) + 1000),
                                    stakingSince: new Date(Date.now() - (seed % 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                                    estimatedReward: Math.floor((seed % 25000) + 500),
                                  };
                                })
                              : [];
                            
                            if (allParticipants.length === 0) return null;
                            
                            const currentPage = participantListPage[pool.id] || 1;
                            const totalParticipantPages = Math.ceil(allParticipants.length / itemsPerPage);
                            const paginatedParticipants = allParticipants.slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            );
                            
                            return (
                              <div className="bg-black/50 rounded-xl p-4 sm:p-6 border border-cyan-500/30 mb-4">
                                <div className="flex flex-col gap-4 mb-4">
                                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-3">
                                    <div className="text-white/70 text-xs sm:text-sm">
                                      Page {currentPage} of {totalParticipantPages}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-3 mb-4">
                                  {paginatedParticipants.length > 0 ? (
                                    paginatedParticipants.map((participant, idx) => (
                                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-3 px-3 sm:px-4 bg-black/30 rounded-lg border border-cyan-500/10 hover:border-cyan-500/30 transition-all gap-3">
                                        <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
                                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-cyan-500/30 to-cyan-600/20 border border-cyan-500/50 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-cyan-400 font-bold text-xs sm:text-sm">#{((currentPage - 1) * itemsPerPage) + idx + 1}</span>
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="text-white/90 font-mono text-xs sm:text-sm truncate">{participant.wallet}</div>
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-white/50 mt-1">
                                              <span>Staking since {participant.stakingSince}</span>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="text-right sm:text-right w-full sm:w-auto flex sm:block justify-between sm:justify-end items-center sm:items-end">
                                          <div className="text-cyan-400 font-bold text-sm sm:text-base">{formatNumberWithCommas(participant.staked)} {pool.tokenSymbol || 'TOKEN'}</div>
                                          <div className="text-white/50 text-xs">Staked</div>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-center py-8 text-white/50 text-sm">
                                      No participants found.
                                    </div>
                                  )}
                                </div>
                                
                                {/* Pagination */}
                                {totalParticipantPages > 1 && (
                                  <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-cyan-500/20 gap-3">
                                    <button
                                      onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: Math.max(1, currentPage - 1) })}
                                      disabled={currentPage === 1}
                                      className={`px-3 sm:px-4 py-2 text-sm sm:text-base border rounded-lg font-semibold transition-all w-full sm:w-auto ${
                                        currentPage === 1
                                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/50 cursor-not-allowed'
                                          : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                                      }`}
                                    >
                                      ← Previous
                                    </button>
                                    <div className="flex gap-1 sm:gap-2 flex-wrap justify-center">
                                      {Array.from({ length: Math.min(5, totalParticipantPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalParticipantPages <= 5) {
                                          pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                          pageNum = i + 1;
                                        } else if (currentPage >= totalParticipantPages - 2) {
                                          pageNum = totalParticipantPages - 4 + i;
                                        } else {
                                          pageNum = currentPage - 2 + i;
                                        }
                                        return (
                                          <button
                                            key={pageNum}
                                            onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: pageNum })}
                                            className={`px-2 sm:px-3 py-1.5 sm:py-2 text-sm border rounded-lg font-semibold transition-all ${
                                              currentPage === pageNum
                                                ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/70 hover:bg-cyan-500/20'
                                            }`}
                                          >
                                            {pageNum}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <button
                                      onClick={() => setParticipantListPage({ ...participantListPage, [pool.id]: Math.min(totalParticipantPages, currentPage + 1) })}
                                      disabled={currentPage === totalParticipantPages}
                                      className={`px-3 sm:px-4 py-2 text-sm sm:text-base border rounded-lg font-semibold transition-all w-full sm:w-auto ${
                                        currentPage === totalParticipantPages
                                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/50 cursor-not-allowed'
                                          : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                                      }`}
                                    >
                                      Next →
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Action Buttons */}
                          {pool.status === 'active' && (
                            <div className="flex gap-3 sm:gap-4 mt-4">
                              <button className="flex-1 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-lg hover:from-yellow-500/30 hover:to-yellow-600/30 transition-all text-yellow-400 font-semibold">
                                Join Pool
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollSection>
            </div>
          </section>
        )}


        {/* Create New Pool Section */}
        {showCreatePool && (
          <section className="relative z-10 py-12">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={200}>
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-cyan-500/40 rounded-2xl p-6 md:p-8 shadow-2xl shadow-cyan-500/20">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">Create New Staking Pool</h2>
                  </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Your Wallet</div>
                    <div className="text-cyan-400 font-mono text-xs sm:text-sm break-all">{'9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'}</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Selected Token</div>
                    {selectedToken ? (
                      <div className="text-cyan-400 font-bold text-base sm:text-lg">
                        {walletTokens.find(t => t.address === selectedToken)?.balance.toLocaleString()} {walletTokens.find(t => t.address === selectedToken)?.symbol}
                      </div>
                    ) : (
                      <div className="text-white/50 text-xs sm:text-sm">No token selected</div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                      Choose Token from Your Wallet <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={selectedToken}
                      onChange={(e) => setSelectedToken(e.target.value)}
                      className="w-full pl-3 sm:pl-4 pr-10 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white focus:border-cyan-500/60 focus:outline-none"
                    >
                      <option value="">Select a token...</option>
                      {walletTokens.map((token) => (
                        <option key={token.address} value={token.address}>
                          {token.name} ({token.symbol}) - {token.balance.toLocaleString()} {token.symbol}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                      Pool Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={poolName}
                      onChange={(e) => setPoolName(e.target.value)}
                      placeholder="Enter your pool name..."
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Staking Mode <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={stakingMode}
                        onChange={(e) => setStakingMode(e.target.value)}
                        className="w-full pl-3 sm:pl-4 pr-10 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white focus:border-cyan-500/60 focus:outline-none"
                      >
                        <option value="">Select mode...</option>
                        <option value="With Token Lock">With Token Lock</option>
                        <option value="Without Token Lock">Without Token Lock</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Maximum Seats <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={maxSeats}
                        onChange={(e) => setMaxSeats(e.target.value)}
                        placeholder="100"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Total Rewards ({selectedToken ? walletTokens.find(t => t.address === selectedToken)?.symbol || 'TOKEN' : 'TOKEN'}) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={totalRewards}
                        onChange={(e) => setTotalRewards(e.target.value)}
                        placeholder="500000"
                        disabled={!selectedToken}
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none ${
                          !selectedToken ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      />
                      {selectedToken && (
                        <div className="text-xs text-cyan-400/70 mt-1">
                          Available: {walletTokens.find(t => t.address === selectedToken)?.balance.toLocaleString()} {walletTokens.find(t => t.address === selectedToken)?.symbol}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Staking Period (days) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={stakingPeriod}
                        onChange={(e) => setStakingPeriod(e.target.value)}
                        placeholder="30"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-cyan-400 font-semibold mb-1 text-sm sm:text-base">Create Pool Fee</h4>
                      <p className="text-white/70 text-xs sm:text-sm">1.5 - 3 SOL deposit (fully refundable)</p>
                    </div>
                    <button
                      disabled={!selectedToken || !poolName || !stakingMode || !maxSeats || !totalRewards || !stakingPeriod}
                      className={`px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base border border-cyan-500/50 rounded-lg transition-all text-cyan-400 font-semibold w-full sm:w-auto ${
                        !selectedToken || !poolName || !stakingMode || !maxSeats || !totalRewards || !stakingPeriod
                          ? 'bg-cyan-500/10 cursor-not-allowed opacity-50'
                          : 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30'
                      }`}
                    >
                      Create Pool
                    </button>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Statistics Section */}
        {showStatistics && (
          <section className="relative z-10 py-12">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={200}>
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-pink-500/40 rounded-2xl p-6 md:p-8 shadow-2xl shadow-pink-500/20">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-pink-400">Staking Statistics</h2>
                  </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Total Pools Created</div>
                    <div className="text-xl sm:text-2xl font-bold text-pink-400">23</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Active Pools</div>
                    <div className="text-xl sm:text-2xl font-bold text-green-400">8</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Completed Pools</div>
                    <div className="text-xl sm:text-2xl font-bold text-purple-400">15</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Active Stakers</div>
                    <div className="text-xl sm:text-2xl font-bold text-yellow-400">1,234</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Total Average Distributed</div>
                    <div className="text-xl sm:text-2xl font-bold text-cyan-400">125.5</div>
                    <div className="text-xs text-cyan-400/70 mt-1">SOL</div>
                  </div>
                </div>

                <div className="bg-black/50 rounded-xl p-4 sm:p-6 border border-pink-500/30">
                  <h3 className="text-pink-400 font-semibold text-base sm:text-lg mb-3 sm:mb-4">Recent Staking Activity</h3>
                  <div className="space-y-2 sm:space-y-3">
                    {[
                      { wallet: '0x3A2...7F1', pool: 'Community Growth Pool', action: 'Joined', amount: '5,000', tokenSymbol: 'BDUCK', time: '2h ago' },
                      { wallet: '0x9B4...2C8', pool: 'Flexible Staking Pool', action: 'Joined', amount: '12,000', tokenSymbol: 'SHIBA', time: '3h ago' },
                      { wallet: '0x5E7...9D3', pool: 'Long Term Holders Pool', action: 'Joined', amount: '8,000', tokenSymbol: 'DOGE', time: '5h ago' },
                      { wallet: '0x1F8...6A4', pool: 'Community Growth Pool', action: 'Distributed', amount: '10,000', tokenSymbol: 'BDUCK', time: '6h ago' },
                      { wallet: '0x7C3...9A1', pool: 'Early Adopters Pool', action: 'Joined', amount: '25,000', tokenSymbol: 'BDUCK', time: '8h ago' },
                      { wallet: '0x4B2...8C5', pool: 'Community Rewards Pool', action: 'Joined', amount: '20,000', tokenSymbol: 'SOL', time: '10h ago' },
                      { wallet: '0x6E4...8C1', pool: 'Long Term Holders Pool', action: 'Joined', amount: '15,000', tokenSymbol: 'DOGE', time: '12h ago' },
                      { wallet: '0x3F7...2A9', pool: 'Flexible Staking Pool', action: 'Removed', amount: '5,000', tokenSymbol: 'SHIBA', time: '14h ago', reason: 'Unstaked early' },
                      { wallet: '0x5B2...6D4', pool: 'Community Growth Pool', action: 'Joined', amount: '30,000', tokenSymbol: 'BDUCK', time: '16h ago' },
                      { wallet: '0x8D3...9E2', pool: 'Flexible Staking Pool', action: 'Joined', amount: '18,000', tokenSymbol: 'SHIBA', time: '18h ago' },
                    ].map((activity, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-2 border-b border-pink-500/10 last:border-0 gap-2 sm:gap-0">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            activity.action === 'Joined' ? 'bg-green-400' : 
                            activity.action === 'Distributed' ? 'bg-cyan-400' : 
                            'bg-red-400'
                          }`}></div>
                          <span className="text-white/70 font-mono text-xs sm:text-sm">{activity.wallet}</span>
                          <span className={`font-semibold text-xs sm:text-sm ${
                            activity.action === 'Joined' ? 'text-green-400' : 
                            activity.action === 'Distributed' ? 'text-cyan-400' : 
                            'text-red-400'
                          }`}>
                            {activity.action}
                          </span>
                          <span className="text-white/50 text-xs sm:text-sm">{activity.amount} {activity.tokenSymbol}</span>
                          <span className="text-white/50 text-xs sm:text-sm hidden sm:inline">in</span>
                          <span className="text-pink-400 text-xs sm:text-sm">{activity.pool}</span>
                          {activity.reason && (
                            <span className="text-red-400/70 text-xs">({activity.reason})</span>
                          )}
                        </div>
                        <span className="text-white/50 text-xs">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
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
              <p className="text-white/70 text-sm">This is a mock demonstration of Duck Bank</p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

