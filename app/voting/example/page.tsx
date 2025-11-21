'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatNumberWithCommas } from '@/lib/format';

export default function QuackPoolsExample() {
  const [showBottomButton, setShowBottomButton] = useState(false);
  const [expandedPollId, setExpandedPollId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [showYourPolls, setShowYourPolls] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'your-polls'>('list');
  const [selectedToken, setSelectedToken] = useState<string>('');
  const [pollTitle, setPollTitle] = useState('');
  const [pollDescription, setPollDescription] = useState('');
  const [votingMethod, setVotingMethod] = useState('');
  const [minTokens, setMinTokens] = useState('');
  const [votingDuration, setVotingDuration] = useState('');
  const [walletListPage, setWalletListPage] = useState(1);
  const [participantListPage, setParticipantListPage] = useState<Record<number, number>>({});
  const [participantFilter, setParticipantFilter] = useState<Record<number, 'all' | 'For' | 'Against'>>({});
  const itemsPerPage = 10;

  // Mock tokens in wallet
  const walletTokens = [
    { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', symbol: 'BDUCK', balance: 125000, name: 'BossDuck Token' },
    { address: 'So11111111111111111111111111111111111111112', symbol: 'SOL', balance: 45.5, name: 'Solana' },
    { address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', balance: 2500, name: 'USD Coin' },
    { address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', symbol: 'USDT', balance: 1800, name: 'Tether USD' },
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

  // Mock data for active polls
  const mockPolls = [
    {
      id: 1,
      title: 'Should we list on a new DEX?',
      description: 'Proposal to list BossDuck token on Jupiter Aggregator for better liquidity and trading options.',
      creator: '0x7A3...9F2',
      status: 'active',
      votesFor: 12450,
      votesAgainst: 3200,
      totalVotes: 15650,
      timeRemaining: '2d 14h 32m',
      votingMethod: 'Dynamic Voting',
      minTokens: 1000,
      createdAt: '2024-01-15',
      tokenAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      tokenSymbol: 'BDUCK',
      isYourPoll: false,
      detailedStats: {
        uniqueVoters: 1245,
        averageVotingPower: 12.6,
        topVoter: { wallet: '0x8F2...3A1', power: 450, vote: 'For' },
        participationRate: 78.5,
        quorum: 10000,
        quorumMet: true,
        participants: Array.from({ length: 1245 }, (_, i) => {
          const seed = (i + 1) * 7919;
          return {
            wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
            votingPower: Math.floor((seed % 500) + 10),
            vote: (seed % 2) === 0 ? 'For' : 'Against',
            tokens: Math.floor((seed % 5000) + 100),
          };
        }).sort((a, b) => b.votingPower - a.votingPower),
      },
    },
    {
      id: 2,
      title: 'Community Treasury Allocation',
      description: 'Proposal to allocate 20% of treasury funds to marketing and community growth initiatives.',
      creator: '0x4B8...1C5',
      status: 'active',
      votesFor: 8920,
      votesAgainst: 1560,
      totalVotes: 10480,
      timeRemaining: '5d 8h 15m',
      votingMethod: 'Snapshot',
      minTokens: 500,
      createdAt: '2024-01-18',
      tokenAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      tokenSymbol: 'BDUCK',
      isYourPoll: true,
      detailedStats: {
        uniqueVoters: 892,
        averageVotingPower: 11.8,
        topVoter: { wallet: '0x5C3...9B2', power: 320, vote: 'For' },
        participationRate: 65.2,
        quorum: 8000,
        quorumMet: true,
        participants: Array.from({ length: 892 }, (_, i) => {
          const seed = (i + 1) * 7919;
          return {
            wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
            votingPower: Math.floor((seed % 400) + 10),
            vote: (seed % 2) === 0 ? 'For' : 'Against',
            tokens: Math.floor((seed % 4000) + 100),
          };
        }).sort((a, b) => b.votingPower - a.votingPower),
      },
    },
    {
      id: 3,
      title: 'Partnership with DeFi Protocol',
      description: 'Proposal to form a strategic partnership with a major DeFi protocol for cross-chain integration.',
      creator: '0x9D2...7E4',
      status: 'active',
      votesFor: 15680,
      votesAgainst: 2100,
      totalVotes: 17780,
      timeRemaining: '1d 3h 45m',
      votingMethod: 'Weighted Average',
      minTokens: 2000,
      createdAt: '2024-01-20',
      tokenAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      tokenSymbol: 'BDUCK',
      isYourPoll: false,
      detailedStats: {
        uniqueVoters: 1568,
        averageVotingPower: 11.3,
        topVoter: { wallet: '0x2E7...4C9', power: 580, vote: 'For' },
        participationRate: 82.1,
        quorum: 15000,
        quorumMet: true,
        participants: Array.from({ length: 1568 }, (_, i) => {
          const seed = (i + 1) * 7919;
          return {
            wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
            votingPower: Math.floor((seed % 600) + 10),
            vote: (seed % 2) === 0 ? 'For' : 'Against',
            tokens: Math.floor((seed % 6000) + 100),
          };
        }).sort((a, b) => b.votingPower - a.votingPower),
      },
    },
  ];

  // Mock data for completed polls
  const completedPolls = [
    {
      id: 4,
      title: 'Token Burn Proposal',
      description: 'Proposal to burn 10% of circulating supply to increase token value.',
      result: 'passed',
      votesFor: 23400,
      votesAgainst: 5600,
      totalVotes: 29000,
      executedAt: '2024-01-10',
      createdAt: '2024-01-01',
      creator: '0x1A2...3B4',
      tokenAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      tokenSymbol: 'BDUCK',
      votingMethod: 'Dynamic Voting',
      minTokens: 1500,
      isYourPoll: true,
      detailedStats: {
        uniqueVoters: 2340,
        averageVotingPower: 12.4,
        topVoter: { wallet: '0x6D1...8F3', power: 890, vote: 'For' },
        participationRate: 91.2,
        quorum: 25000,
        quorumMet: true,
        participants: Array.from({ length: 2340 }, (_, i) => {
          const seed = (i + 1) * 7919;
          return {
            wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
            votingPower: Math.floor((seed % 900) + 10),
            vote: (seed % 2) === 0 ? 'For' : 'Against',
            tokens: Math.floor((seed % 9000) + 100),
          };
        }).sort((a, b) => b.votingPower - a.votingPower),
      },
    },
    {
      id: 5,
      title: 'Staking Rewards Increase',
      description: 'Proposal to increase staking rewards from 5% to 8% APY.',
      result: 'passed',
      votesFor: 18900,
      votesAgainst: 3200,
      totalVotes: 22100,
      executedAt: '2024-01-05',
      createdAt: '2023-12-28',
      creator: '0x5C6...7D8',
      tokenAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      tokenSymbol: 'BDUCK',
      votingMethod: 'Snapshot',
      minTokens: 1000,
      isYourPoll: false,
      detailedStats: {
        uniqueVoters: 1890,
        averageVotingPower: 11.7,
        topVoter: { wallet: '0x4A5...7C2', power: 650, vote: 'For' },
        participationRate: 73.8,
        quorum: 20000,
        quorumMet: true,
        participants: Array.from({ length: 1890 }, (_, i) => {
          const seed = (i + 1) * 7919;
          return {
            wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
            votingPower: Math.floor((seed % 700) + 10),
            vote: (seed % 2) === 0 ? 'For' : 'Against',
            tokens: Math.floor((seed % 7000) + 100),
          };
        }).sort((a, b) => b.votingPower - a.votingPower),
      },
    },
  ];

  // Filter polls based on active tab and search
  const allPolls = activeTab === 'active' ? mockPolls : completedPolls;
  const filteredPolls = allPolls.filter(poll => {
    if (viewMode === 'your-polls' && !poll.isYourPoll) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        poll.title.toLowerCase().includes(query) ||
        poll.description.toLowerCase().includes(query) ||
        poll.tokenAddress.toLowerCase().includes(query) ||
        poll.creator.toLowerCase().includes(query)
      );
    }
    return true;
  });

  // Count user's polls
  const yourPollsCount = [...mockPolls, ...completedPolls].filter(p => p.isYourPoll).length;
  
  // Get user's polls for detailed view
  const yourPolls = [...mockPolls, ...completedPolls].filter(p => p.isYourPoll);

  // Mock all wallets statistics (for Your Polls statistics)
  // Using deterministic seed based on index for consistent data
  const allWalletsStats = Array.from({ length: 87 }, (_, i) => {
    const seed = i * 7919; // Prime number for better distribution
    return {
      wallet: `0x${(seed % 1000000000).toString(16).padStart(8, '0')}...${((seed * 7) % 1000000).toString(16).padStart(6, '0')}`,
      totalVotes: Math.floor((seed % 50000) + 1000),
      pollsParticipated: Math.floor((seed % 20) + 1),
      avgVotingPower: ((seed % 20) + 5).toFixed(1),
      lastActivity: `${(seed % 24)}h ago`,
    };
  }).sort((a, b) => b.totalVotes - a.totalVotes);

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
                  Quack Pools Mock Example
                </h1>
                <p className="text-white/70">Mock voting interface and polls demonstration</p>
              </div>
              {/* Back to Description - Top Right Corner */}
              <Link
                href="/voting"
                className="px-6 py-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg hover:bg-yellow-500/30 transition-all text-yellow-400 font-semibold whitespace-nowrap"
              >
                ← Back to Description
              </Link>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* All Polls Button */}
                <button
                  onClick={() => {
                    if (viewMode !== 'list' || showCreatePoll || showStatistics) {
                      setViewMode('list');
                      setShowCreatePoll(false);
                      setShowStatistics(false);
                    }
                  }}
                  disabled={viewMode === 'list' && !showCreatePoll && !showStatistics}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold flex-1 sm:flex-none ${
                    viewMode === 'list' && !showCreatePoll && !showStatistics
                      ? 'bg-yellow-500/30 border-yellow-500/50 text-yellow-400 cursor-not-allowed opacity-75'
                      : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30'
                  }`}
                >
                  All Polls
                </button>

                {/* Create Poll Button */}
                <button
                  onClick={() => {
                    if (!showCreatePoll) {
                      setShowCreatePoll(true);
                      setShowStatistics(false);
                      setViewMode('list');
                    }
                  }}
                  disabled={showCreatePoll}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold flex-1 sm:flex-none ${
                    showCreatePoll
                      ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400 cursor-not-allowed opacity-75'
                      : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                  }`}
                >
                  Create Poll
                </button>

                {/* Global Statistics Button */}
                <button
                  onClick={() => {
                    if (!showStatistics) {
                      setShowStatistics(true);
                      setShowCreatePoll(false);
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
                  <span className="hidden sm:inline">Global Statistics</span>
                  <span className="sm:hidden">Statistics</span>
                </button>
              </div>

              {/* Your Polls Button - Right Side */}
              <button
                onClick={() => {
                  if (viewMode !== 'your-polls') {
                    setViewMode('your-polls');
                    setShowCreatePoll(false);
                    setShowStatistics(false);
                  }
                }}
                disabled={viewMode === 'your-polls'}
                className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border rounded-lg transition-all font-semibold relative w-full sm:w-auto ${
                  viewMode === 'your-polls'
                    ? 'bg-yellow-500/30 border-yellow-500/50 text-yellow-400 cursor-not-allowed opacity-75'
                    : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30'
                }`}
              >
                Your Polls
                {yourPollsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] sm:text-xs">
                    {yourPollsCount}
                  </span>
                )}
              </button>
            </div>

            {/* Search Bar and Tabs - Only show in list mode and when not showing create poll or statistics */}
            {viewMode === 'list' && !showCreatePoll && !showStatistics && (
              <div className="flex flex-col md:flex-row gap-4 mb-6 mt-6">
              {/* Search Bar */}
              <div className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by token address, poll title, or creator..."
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
                  Active ({mockPolls.length})
                </button>
                <button
                  onClick={() => setActiveTab('completed')}
                  className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base rounded-lg font-semibold transition-all flex-1 sm:flex-none ${
                    activeTab === 'completed'
                      ? 'bg-purple-500/30 border-2 border-purple-500 text-purple-400'
                      : 'bg-black/50 border border-purple-500/30 text-white/70 hover:border-purple-500/50 hover:text-purple-400'
                  }`}
                >
                  Completed ({completedPolls.length})
                </button>
              </div>
            </div>
            )}
          </div>
        </section>

        {/* Your Polls Detailed View */}
        {viewMode === 'your-polls' && (
          <section className="relative z-10 py-8">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={0}>
                <div className="mb-8">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-yellow-400">Your Polls - Detailed View</h2>
                  </div>
                  
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-8">
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Total Created</div>
                      <div className="text-xl sm:text-2xl font-bold text-yellow-400">{yourPollsCount}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Active</div>
                      <div className="text-xl sm:text-2xl font-bold text-green-400">{mockPolls.filter(p => p.isYourPoll).length}</div>
                    </div>
                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-yellow-500/30">
                      <div className="text-white/70 text-xs sm:text-sm mb-1">Completed</div>
                      <div className="text-xl sm:text-2xl font-bold text-purple-400">{completedPolls.filter(p => p.isYourPoll).length}</div>
                    </div>
                  </div>


                  {/* Your Polls List */}
                  <div className="space-y-6">
                    {yourPolls.map((poll) => {
                      const forPercentage = (poll.votesFor / poll.totalVotes) * 100;
                      const againstPercentage = (poll.votesAgainst / poll.totalVotes) * 100;
                      const isExpanded = expandedPollId === poll.id;
                      const borderColorValue = ('status' in poll && poll.status === 'active') ? 'border-yellow-500/40' : 'border-purple-500/40';
                      const shadowColor = ('status' in poll && poll.status === 'active') ? 'shadow-yellow-500/20' : 'shadow-purple-500/20';
                      
                      return (
                        <div
                          key={poll.id}
                          className={`bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 ${borderColorValue} rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl ${shadowColor} transition-all`}
                        >
                          <div className="flex flex-col sm:flex-row items-start justify-between mb-4 gap-3">
                            <div className="flex-1 min-w-0 w-full sm:w-auto">
                              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-yellow-400 break-words">{poll.title}</h3>
                                {poll.tokenSymbol && (
                                  <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded text-cyan-400 text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0">
                                    {poll.tokenSymbol}
                                  </span>
                                )}
                                <span className="px-2 py-1 bg-blue-500/20 border border-blue-500/50 rounded text-blue-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                  YOUR POLL
                                </span>
                                {'status' in poll && poll.status && (
                                  <span className="px-2 sm:px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                    {poll.status.toUpperCase()}
                                  </span>
                                )}
                                {'result' in poll && poll.result && (
                                  <span className={`px-2 sm:px-3 py-1 border rounded-lg text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
                                    poll.result === 'passed'
                                      ? 'bg-green-500/20 border-green-500/50 text-green-400'
                                      : 'bg-red-500/20 border-red-500/50 text-red-400'
                                  }`}>
                                    {poll.result.toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <p className="text-white/80 mb-4 text-sm sm:text-base break-words">{poll.description}</p>
                              
                              {/* For/Against Votes Display */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 p-3 sm:p-4 bg-black/50 rounded-lg border border-yellow-500/20">
                                <div className="flex items-center gap-2 sm:gap-3 flex-1">
                                  <div className="w-3 h-3 bg-green-400 rounded-full flex-shrink-0"></div>
                                  <div className="flex-1">
                                    <div className="text-white/70 text-xs sm:text-sm mb-0.5">For</div>
                                    <div className="text-green-400 font-bold text-lg sm:text-xl">{formatNumberWithCommas(poll.votesFor)}</div>
                                    <div className="text-white/50 text-xs">({forPercentage.toFixed(1)}%)</div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 sm:gap-3 flex-1">
                                  <div className="w-3 h-3 bg-red-400 rounded-full flex-shrink-0"></div>
                                  <div className="flex-1">
                                    <div className="text-white/70 text-xs sm:text-sm mb-0.5">Against</div>
                                    <div className="text-red-400 font-bold text-lg sm:text-xl">{formatNumberWithCommas(poll.votesAgainst)}</div>
                                    <div className="text-white/50 text-xs">({againstPercentage.toFixed(1)}%)</div>
                                  </div>
                                </div>
                              </div>

                              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                                <div className="min-w-0">
                                  <span className="text-yellow-400/70">Token Address:</span>
                                  <div className="text-yellow-400 font-mono text-xs mt-1 break-all">{poll.tokenAddress}</div>
                                </div>
                                <div className="space-y-1">
                                  <div><span className="text-yellow-400/70">Method:</span> <span className="text-yellow-400 break-words">{poll.votingMethod}</span></div>
                                  <div><span className="text-yellow-400/70">Min Tokens:</span> <span className="text-yellow-400">{formatNumberWithCommas(poll.minTokens)}</span></div>
                                  <div><span className="text-yellow-400/70">Created:</span> <span className="text-yellow-400">{poll.createdAt}</span></div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Voting Progress */}
                          <div className="mb-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="w-3 h-3 bg-green-400 rounded-full flex-shrink-0"></div>
                                <span className="text-green-400 font-semibold text-sm sm:text-base">For: {formatNumberWithCommas(poll.votesFor)}</span>
                                <span className="text-white/50 text-xs sm:text-sm">({forPercentage.toFixed(1)}%)</span>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-white/50 text-xs sm:text-sm">({againstPercentage.toFixed(1)}%)</span>
                                <span className="text-red-400 font-semibold text-sm sm:text-base">Against: {formatNumberWithCommas(poll.votesAgainst)}</span>
                                <div className="w-3 h-3 bg-red-400 rounded-full flex-shrink-0"></div>
                              </div>
                            </div>
                            <div className="w-full bg-black/50 rounded-full h-4 overflow-hidden">
                              <div className="h-full flex">
                                <div
                                  className="bg-gradient-to-r from-green-500 to-green-400 h-full transition-all duration-1000"
                                  style={{ width: `${forPercentage}%` }}
                                ></div>
                                <div
                                  className="bg-gradient-to-r from-red-500 to-red-400 h-full transition-all duration-1000"
                                  style={{ width: `${againstPercentage}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="flex justify-between text-xs text-white/50 mt-1">
                              <span>Total Votes: {formatNumberWithCommas(poll.totalVotes)}</span>
                              {'timeRemaining' in poll && poll.timeRemaining && <span>Time Remaining: {poll.timeRemaining}</span>}
                              {'executedAt' in poll && poll.executedAt && <span>Executed: {poll.executedAt}</span>}
                            </div>
                          </div>

                          {/* Expand Statistics Button */}
                          <button
                            onClick={() => setExpandedPollId(isExpanded ? null : poll.id)}
                            className={`w-full px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border-2 rounded-lg font-semibold transition-all ${
                              isExpanded
                                ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                            }`}
                          >
                            {isExpanded ? 'Hide' : 'View'} Detailed Statistics
                            <span className="ml-2">{isExpanded ? '▲' : '▼'}</span>
                          </button>

                          {/* Expanded Statistics */}
                          {isExpanded && poll.detailedStats && (() => {
                            const currentPage = participantListPage[poll.id] || 1;
                            const currentFilter = participantFilter[poll.id] || 'all';
                            const allParticipants = (poll.detailedStats && 'participants' in poll.detailedStats && Array.isArray(poll.detailedStats.participants)) ? poll.detailedStats.participants : [];
                            
                            // Filter participants based on selected filter
                            const filteredParticipants = currentFilter === 'all' 
                              ? allParticipants 
                              : allParticipants.filter(p => p.vote === currentFilter);
                            
                            const totalParticipantPages = Math.ceil(filteredParticipants.length / itemsPerPage);
                            const paginatedParticipants = filteredParticipants.slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            );
                            
                            // Reset to page 1 when filter changes
                            const handleFilterChange = (filter: 'all' | 'For' | 'Against') => {
                              setParticipantFilter({ ...participantFilter, [poll.id]: filter });
                              setParticipantListPage({ ...participantListPage, [poll.id]: 1 });
                            };
                            
                            return (
                              <div className="mt-6 pt-6 border-t border-yellow-500/20 animate-slide-down">
                                <h4 className="text-cyan-400 font-bold text-lg mb-4">Detailed Poll Statistics</h4>
                                
                                {/* Poll Statistics Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
                                  <div className="space-y-4">
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Unique Voters</div>
                                      <div className="text-xl sm:text-2xl font-bold text-cyan-400">{poll.detailedStats.uniqueVoters.toLocaleString('en-US')}</div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Average Voting Power</div>
                                      <div className="text-xl sm:text-2xl font-bold text-yellow-400">{poll.detailedStats.averageVotingPower} {poll.tokenSymbol || ''}</div>
                                      <div className="text-xs text-yellow-400/70 mt-1">Tokens per voter</div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Participation Rate</div>
                                      <div className="text-xl sm:text-2xl font-bold text-green-400">{poll.detailedStats.participationRate}%</div>
                                      <div className="w-full bg-black/50 rounded-full h-2 mt-2">
                                        <div
                                          className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000"
                                          style={{ width: `${poll.detailedStats.participationRate}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="space-y-4">
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Quorum Status</div>
                                      <div className={`text-xl sm:text-2xl font-bold ${poll.detailedStats.quorumMet ? 'text-green-400' : 'text-red-400'}`}>
                                        {poll.detailedStats.quorumMet ? '✓ Met' : '✗ Not Met'}
                                      </div>
                                      <div className="text-xs text-white/50 mt-1">
                                        Required: {formatNumberWithCommas(poll.detailedStats.quorum)} | Current: {formatNumberWithCommas(poll.totalVotes)}
                                      </div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Top Voter</div>
                                      <div className="text-yellow-400 font-mono text-xs sm:text-sm mb-1 break-all">{poll.detailedStats.topVoter.wallet}</div>
                                      <div className="flex items-center justify-between mt-2">
                                        <span className="text-white/70 text-xs sm:text-sm">Voting Power:</span>
                                        <span className="text-cyan-400 font-bold text-sm sm:text-base">{poll.detailedStats.topVoter.power.toLocaleString('en-US')} {poll.tokenSymbol || ''}</span>
                                      </div>
                                      <div className="flex items-center justify-between mt-1">
                                        <span className="text-white/70 text-xs sm:text-sm">Vote:</span>
                                        <span className={`font-semibold text-sm sm:text-base ${poll.detailedStats.topVoter.vote === 'For' ? 'text-green-400' : 'text-red-400'}`}>
                                          {poll.detailedStats.topVoter.vote}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* All Participants List */}
                                {allParticipants.length > 0 && (
                                  <div className="bg-black/50 rounded-xl p-4 sm:p-6 border border-cyan-500/30 mt-6">
                                    <div className="flex flex-col gap-4 mb-4">
                                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                        <h4 className="text-cyan-400 font-semibold text-base sm:text-lg">
                                          All Participants ({filteredParticipants.length} of {allParticipants.length})
                                        </h4>
                                        <div className="text-white/70 text-xs sm:text-sm">
                                          Page {currentPage} of {totalParticipantPages}
                                        </div>
                                      </div>
                                      
                                      {/* Filter Buttons */}
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          onClick={() => handleFilterChange('all')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'all'
                                              ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                              : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/70 hover:bg-cyan-500/20'
                                          }`}
                                        >
                                          All ({allParticipants.length})
                                        </button>
                                        <button
                                          onClick={() => handleFilterChange('For')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'For'
                                              ? 'bg-green-500/30 border-green-500/50 text-green-400'
                                              : 'bg-green-500/10 border-green-500/30 text-green-400/70 hover:bg-green-500/20'
                                          }`}
                                        >
                                          For ({allParticipants.filter(p => p.vote === 'For').length})
                                        </button>
                                        <button
                                          onClick={() => handleFilterChange('Against')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'Against'
                                              ? 'bg-red-500/30 border-red-500/50 text-red-400'
                                              : 'bg-red-500/10 border-red-500/30 text-red-400/70 hover:bg-red-500/20'
                                          }`}
                                        >
                                          Against ({allParticipants.filter(p => p.vote === 'Against').length})
                                        </button>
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
                                                  <span className={`font-semibold ${participant.vote === 'For' ? 'text-green-400' : 'text-red-400'}`}>
                                                    {participant.vote}
                                                  </span>
                                                  <span>Tokens: {formatNumberWithCommas(participant.tokens)}</span>
                                                </div>
                                              </div>
                                            </div>
                                            <div className="text-right sm:text-right w-full sm:w-auto flex sm:block justify-between sm:justify-end items-center sm:items-end">
                                              <div className="text-cyan-400 font-bold text-sm sm:text-base">{formatNumberWithCommas(participant.votingPower)} {poll.tokenSymbol || ''}</div>
                                              <div className="text-white/50 text-xs">Voting Power</div>
                                            </div>
                                          </div>
                                        ))
                                      ) : (
                                        <div className="text-center py-8 text-white/50 text-sm">
                                          No participants found for this filter.
                                        </div>
                                      )}
                                    </div>
                                    
                                    {/* Pagination */}
                                    {totalParticipantPages > 1 && (
                                      <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-cyan-500/20 gap-3">
                                        <button
                                          onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: Math.max(1, currentPage - 1) })}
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
                                                onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: pageNum })}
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
                                          onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: Math.min(totalParticipantPages, currentPage + 1) })}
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

        {/* Polls Section - Only show when not in create poll or statistics mode */}
        {viewMode === 'list' && !showCreatePoll && !showStatistics && (
          <section className="relative z-10 py-8">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={0}>
                {filteredPolls.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-white/70 text-lg">No polls found matching your search criteria.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {filteredPolls.map((poll) => {
                  const forPercentage = (poll.votesFor / poll.totalVotes) * 100;
                  const againstPercentage = (poll.votesAgainst / poll.totalVotes) * 100;
                  
                  const isExpanded = expandedPollId === poll.id;
                  const borderColorValue = activeTab === 'active' ? 'border-yellow-500/40' : 'border-purple-500/40';
                  const shadowColor = activeTab === 'active' ? 'shadow-yellow-500/20' : 'shadow-purple-500/20';
                  
                  return (
                    <div
                      key={poll.id}
                      className={`bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 ${borderColorValue} rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl ${shadowColor} transition-all`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-start justify-between mb-4 gap-3">
                        <div className="flex-1 min-w-0 w-full sm:w-auto">
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-yellow-400 break-words">{poll.title}</h3>
                            {poll.tokenSymbol && (
                              <span className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded text-cyan-400 text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0">
                                {poll.tokenSymbol}
                              </span>
                            )}
                            {poll.isYourPoll && (
                              <span className="px-2 py-1 bg-blue-500/20 border border-blue-500/50 rounded text-blue-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                YOUR POLL
                              </span>
                            )}
                            {'status' in poll && poll.status && (
                              <span className="px-2 sm:px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
                                {poll.status.toUpperCase()}
                              </span>
                            )}
                            {'result' in poll && poll.result && (
                              <span className={`px-2 sm:px-3 py-1 border rounded-lg text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
                                poll.result === 'passed'
                                  ? 'bg-green-500/20 border-green-500/50 text-green-400'
                                  : 'bg-red-500/20 border-red-500/50 text-red-400'
                              }`}>
                                {poll.result.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <p className="text-white/80 mb-4 text-sm sm:text-base break-words">{poll.description}</p>
                          
                          {/* For/Against Votes Display */}
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 p-3 sm:p-4 bg-black/50 rounded-lg border border-yellow-500/20">
                            <div className="flex items-center gap-2 sm:gap-3 flex-1">
                              <div className="w-3 h-3 bg-green-400 rounded-full flex-shrink-0"></div>
                              <div className="flex-1">
                                <div className="text-white/70 text-xs sm:text-sm mb-0.5">For</div>
                                <div className="text-green-400 font-bold text-lg sm:text-xl">{formatNumberWithCommas(poll.votesFor)}</div>
                                <div className="text-white/50 text-xs">({forPercentage.toFixed(1)}%)</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3 flex-1">
                              <div className="w-3 h-3 bg-red-400 rounded-full flex-shrink-0"></div>
                              <div className="flex-1">
                                <div className="text-white/70 text-xs sm:text-sm mb-0.5">Against</div>
                                <div className="text-red-400 font-bold text-lg sm:text-xl">{formatNumberWithCommas(poll.votesAgainst)}</div>
                                <div className="text-white/50 text-xs">({againstPercentage.toFixed(1)}%)</div>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-white/70">
                            <div className="min-w-0">
                              <span className="text-yellow-400/70">Created by:</span>{' '}
                              <span className="text-yellow-400 font-mono break-all">{poll.creator}</span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-yellow-400/70">Token:</span>{' '}
                              <span className="text-yellow-400 font-mono text-xs break-all">{poll.tokenAddress.slice(0, 8)}...{poll.tokenAddress.slice(-8)}</span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-yellow-400/70">Method:</span>{' '}
                              <span className="text-yellow-400 break-words">{poll.votingMethod}</span>
                            </div>
                            <div className="min-w-0">
                              <span className="text-yellow-400/70">Min Tokens:</span>{' '}
                              <span className="text-yellow-400">{formatNumberWithCommas(poll.minTokens)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-left sm:text-right w-full sm:w-auto flex-shrink-0">
                          {'timeRemaining' in poll && poll.timeRemaining && (
                            <>
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Time Remaining</div>
                              <div className="text-yellow-400 font-bold text-base sm:text-lg">{poll.timeRemaining}</div>
                            </>
                          )}
                          {'executedAt' in poll && poll.executedAt && (
                            <>
                              <div className="text-white/70 text-xs sm:text-sm mb-1">Executed</div>
                              <div className="text-purple-400 font-bold text-base sm:text-lg">{poll.executedAt}</div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Voting Progress */}
                      <div className="mb-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                                <span className="text-green-400 font-semibold text-sm sm:text-base">For: {formatNumberWithCommas(poll.votesFor)}</span>
                                <span className="text-white/50 text-xs sm:text-sm">({forPercentage.toFixed(1)}%)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-white/50 text-xs sm:text-sm">({againstPercentage.toFixed(1)}%)</span>
                            <span className="text-red-400 font-semibold text-sm sm:text-base">Against: {formatNumberWithCommas(poll.votesAgainst)}</span>
                            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full bg-black/50 rounded-full h-4 overflow-hidden">
                          <div className="h-full flex">
                            <div
                              className="bg-gradient-to-r from-green-500 to-green-400 h-full transition-all duration-1000"
                              style={{ width: `${forPercentage}%` }}
                            ></div>
                            <div
                              className="bg-gradient-to-r from-red-500 to-red-400 h-full transition-all duration-1000"
                              style={{ width: `${againstPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex justify-between text-xs text-white/50 mt-1">
                          <span>Total Votes: {formatNumberWithCommas(poll.totalVotes)}</span>
                          <span>Created: {poll.createdAt}</span>
                        </div>
                      </div>

                      {/* Expandable Statistics Button */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        {activeTab === 'active' && (
                          <div className="flex gap-3 sm:gap-4 flex-1">
                            <button className="flex-1 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-green-500/20 to-green-600/20 border-2 border-green-500/50 rounded-lg hover:from-green-500/30 hover:to-green-600/30 transition-all text-green-400 font-semibold">
                              Vote For
                            </button>
                            <button className="flex-1 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-red-500/20 to-red-600/20 border-2 border-red-500/50 rounded-lg hover:from-red-500/30 hover:to-red-600/30 transition-all text-red-400 font-semibold">
                              Vote Against
                            </button>
                          </div>
                        )}
                        <button
                          onClick={() => setExpandedPollId(isExpanded ? null : poll.id)}
                          className={`px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base border-2 rounded-lg font-semibold transition-all w-full sm:w-auto ${
                            isExpanded
                              ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                              : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                          }`}
                        >
                          {isExpanded ? 'Hide' : 'View'} Statistics
                          <span className="ml-2">{isExpanded ? '▲' : '▼'}</span>
                        </button>
                      </div>

                          {/* Expanded Statistics */}
                          {isExpanded && poll.detailedStats && (() => {
                            const currentPage = participantListPage[poll.id] || 1;
                            const currentFilter = participantFilter[poll.id] || 'all';
                            const allParticipants = (poll.detailedStats && 'participants' in poll.detailedStats && Array.isArray(poll.detailedStats.participants)) ? poll.detailedStats.participants : [];
                            
                            // Filter participants based on selected filter
                            const filteredParticipants = currentFilter === 'all' 
                              ? allParticipants 
                              : allParticipants.filter(p => p.vote === currentFilter);
                            
                            const totalParticipantPages = Math.ceil(filteredParticipants.length / itemsPerPage);
                            const paginatedParticipants = filteredParticipants.slice(
                              (currentPage - 1) * itemsPerPage,
                              currentPage * itemsPerPage
                            );
                            
                            // Reset to page 1 when filter changes
                            const handleFilterChange = (filter: 'all' | 'For' | 'Against') => {
                              setParticipantFilter({ ...participantFilter, [poll.id]: filter });
                              setParticipantListPage({ ...participantListPage, [poll.id]: 1 });
                            };
                            
                            return (
                              <div className="mt-6 pt-6 border-t border-yellow-500/20 animate-slide-down">
                                <h4 className="text-cyan-400 font-bold text-lg mb-4">Detailed Poll Statistics</h4>
                                
                                {/* Poll Statistics Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
                                  <div className="space-y-4">
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Unique Voters</div>
                                      <div className="text-xl sm:text-2xl font-bold text-cyan-400">{poll.detailedStats.uniqueVoters.toLocaleString('en-US')}</div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Average Voting Power</div>
                                      <div className="text-xl sm:text-2xl font-bold text-yellow-400">{poll.detailedStats.averageVotingPower} {poll.tokenSymbol || ''}</div>
                                      <div className="text-xs text-yellow-400/70 mt-1">Tokens per voter</div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Participation Rate</div>
                                      <div className="text-xl sm:text-2xl font-bold text-green-400">{poll.detailedStats.participationRate}%</div>
                                      <div className="w-full bg-black/50 rounded-full h-2 mt-2">
                                        <div
                                          className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000"
                                          style={{ width: `${poll.detailedStats.participationRate}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="space-y-4">
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Quorum Status</div>
                                      <div className={`text-xl sm:text-2xl font-bold ${poll.detailedStats.quorumMet ? 'text-green-400' : 'text-red-400'}`}>
                                        {poll.detailedStats.quorumMet ? '✓ Met' : '✗ Not Met'}
                                      </div>
                                      <div className="text-xs text-white/50 mt-1">
                                        Required: {formatNumberWithCommas(poll.detailedStats.quorum)} | Current: {formatNumberWithCommas(poll.totalVotes)}
                                      </div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Top Voter</div>
                                      <div className="text-yellow-400 font-mono text-xs sm:text-sm mb-1 break-all">{poll.detailedStats.topVoter.wallet}</div>
                                      <div className="flex items-center justify-between mt-2">
                                        <span className="text-white/70 text-xs sm:text-sm">Voting Power:</span>
                                        <span className="text-cyan-400 font-bold text-sm sm:text-base">{poll.detailedStats.topVoter.power.toLocaleString('en-US')} {poll.tokenSymbol || ''}</span>
                                      </div>
                                      <div className="flex items-center justify-between mt-1">
                                        <span className="text-white/70 text-xs sm:text-sm">Vote:</span>
                                        <span className={`font-semibold text-sm sm:text-base ${poll.detailedStats.topVoter.vote === 'For' ? 'text-green-400' : 'text-red-400'}`}>
                                          {poll.detailedStats.topVoter.vote}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-cyan-500/30">
                                      <div className="text-white/70 text-xs sm:text-sm mb-1">Token Address</div>
                                      <div className="text-cyan-400 font-mono text-xs break-all">{poll.tokenAddress}</div>
                                    </div>
                                  </div>
                                </div>

                                {/* All Participants List */}
                                {allParticipants.length > 0 && (
                                  <div className="bg-black/50 rounded-xl p-4 sm:p-6 border border-cyan-500/30 mt-6">
                                    <div className="flex flex-col gap-4 mb-4">
                                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                        <h4 className="text-cyan-400 font-semibold text-base sm:text-lg">
                                          All Participants ({filteredParticipants.length} of {allParticipants.length})
                                        </h4>
                                        <div className="text-white/70 text-xs sm:text-sm">
                                          Page {currentPage} of {totalParticipantPages}
                                        </div>
                                      </div>
                                      
                                      {/* Filter Buttons */}
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          onClick={() => handleFilterChange('all')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'all'
                                              ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-400'
                                              : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400/70 hover:bg-cyan-500/20'
                                          }`}
                                        >
                                          All ({allParticipants.length})
                                        </button>
                                        <button
                                          onClick={() => handleFilterChange('For')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'For'
                                              ? 'bg-green-500/30 border-green-500/50 text-green-400'
                                              : 'bg-green-500/10 border-green-500/30 text-green-400/70 hover:bg-green-500/20'
                                          }`}
                                        >
                                          For ({allParticipants.filter(p => p.vote === 'For').length})
                                        </button>
                                        <button
                                          onClick={() => handleFilterChange('Against')}
                                          className={`px-4 py-2 text-sm border rounded-lg font-semibold transition-all ${
                                            currentFilter === 'Against'
                                              ? 'bg-red-500/30 border-red-500/50 text-red-400'
                                              : 'bg-red-500/10 border-red-500/30 text-red-400/70 hover:bg-red-500/20'
                                          }`}
                                        >
                                          Against ({allParticipants.filter(p => p.vote === 'Against').length})
                                        </button>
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
                                                  <span className={`font-semibold ${participant.vote === 'For' ? 'text-green-400' : 'text-red-400'}`}>
                                                    {participant.vote}
                                                  </span>
                                                  <span>Tokens: {formatNumberWithCommas(participant.tokens)}</span>
                                                </div>
                                              </div>
                                            </div>
                                            <div className="text-right sm:text-right w-full sm:w-auto flex sm:block justify-between sm:justify-end items-center sm:items-end">
                                              <div className="text-cyan-400 font-bold text-sm sm:text-base">{formatNumberWithCommas(participant.votingPower)} {poll.tokenSymbol || ''}</div>
                                              <div className="text-white/50 text-xs">Voting Power</div>
                                            </div>
                                          </div>
                                        ))
                                      ) : (
                                        <div className="text-center py-8 text-white/50 text-sm">
                                          No participants found for this filter.
                                        </div>
                                      )}
                                    </div>
                                    {/* Pagination */}
                                    {totalParticipantPages > 1 && (
                                      <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-cyan-500/20 gap-3">
                                        <button
                                          onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: Math.max(1, currentPage - 1) })}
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
                                                onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: pageNum })}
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
                                          onClick={() => setParticipantListPage({ ...participantListPage, [poll.id]: Math.min(totalParticipantPages, currentPage + 1) })}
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
                                )}
                              </div>
                            );
                          })()}
                    </div>
                  );
                })}
                </div>
              )}
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Create New Poll Section */}
        {showCreatePoll && (
          <section className="relative z-10 py-12">
            <div className="max-w-7xl mx-auto px-6">
              <ScrollSection direction="up" delay={200}>
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-cyan-500/40 rounded-2xl p-6 md:p-8 shadow-2xl shadow-cyan-500/20">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-cyan-400">Create New Poll</h2>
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
                      Poll Title <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={pollTitle}
                      onChange={(e) => setPollTitle(e.target.value)}
                      placeholder="Enter your proposal title..."
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                      Description <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={pollDescription}
                      onChange={(e) => setPollDescription(e.target.value)}
                      placeholder="Describe your proposal in detail..."
                      rows={4}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Voting Method <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={votingMethod}
                        onChange={(e) => setVotingMethod(e.target.value)}
                        className="w-full pl-3 sm:pl-4 pr-10 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white focus:border-cyan-500/60 focus:outline-none"
                      >
                        <option value="">Select method...</option>
                        <option value="Dynamic Voting">Dynamic Voting</option>
                        <option value="Snapshot">Snapshot</option>
                        <option value="Weighted Average">Weighted Average</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Minimum Tokens <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={minTokens}
                        onChange={(e) => setMinTokens(e.target.value)}
                        placeholder="1000"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-white/70 text-xs sm:text-sm mb-2 block">
                        Voting Duration (days) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={votingDuration}
                        onChange={(e) => setVotingDuration(e.target.value)}
                        placeholder="7"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm bg-black/50 border border-cyan-500/30 rounded-lg text-white placeholder-white/50 focus:border-cyan-500/60 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-cyan-400 font-semibold mb-1 text-sm sm:text-base">Create Poll Fee</h4>
                      <p className="text-white/70 text-xs sm:text-sm">1.5 - 3 SOL deposit (fully refundable)</p>
                    </div>
                    <button
                      disabled={!selectedToken || !pollTitle || !pollDescription || !votingMethod || !minTokens || !votingDuration}
                      className={`px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base border border-cyan-500/50 rounded-lg transition-all text-cyan-400 font-semibold w-full sm:w-auto ${
                        !selectedToken || !pollTitle || !pollDescription || !votingMethod || !minTokens || !votingDuration
                          ? 'bg-cyan-500/10 cursor-not-allowed opacity-50'
                          : 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30'
                      }`}
                    >
                      Create Poll
                    </button>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>
        )}

        {/* Global Statistics Section */}
        {showStatistics && (
          <section className="relative z-10 py-6 sm:py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <ScrollSection direction="up" delay={200}>
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-pink-500/40 rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl shadow-pink-500/20">
                  <div className="mb-4 sm:mb-6">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-pink-400">Global Statistics</h2>
                  </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Total Polls Created</div>
                    <div className="text-xl sm:text-2xl font-bold text-pink-400">47</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Active Polls</div>
                    <div className="text-xl sm:text-2xl font-bold text-green-400">12</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Total Votes Cast</div>
                    <div className="text-xl sm:text-2xl font-bold text-cyan-400">{formatNumberWithCommas(234567)}</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Unique Voters</div>
                    <div className="text-xl sm:text-2xl font-bold text-yellow-400">{formatNumberWithCommas(8923)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Completed Polls</div>
                    <div className="text-xl sm:text-2xl font-bold text-purple-400">35</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Avg Votes per Poll</div>
                    <div className="text-xl sm:text-2xl font-bold text-cyan-400">{formatNumberWithCommas(4991)}</div>
                  </div>
                  <div className="bg-black/50 rounded-xl p-3 sm:p-4 border border-pink-500/30">
                    <div className="text-white/70 text-xs sm:text-sm mb-1">Participation Rate</div>
                    <div className="text-xl sm:text-2xl font-bold text-green-400">76.3%</div>
                  </div>
                </div>

                <div className="bg-black/50 rounded-xl p-3 sm:p-4 md:p-6 border border-pink-500/30">
                  <h3 className="text-pink-400 font-semibold text-sm sm:text-base md:text-lg mb-3 sm:mb-4">Recent Voting Activity (Last 10)</h3>
                  <div className="space-y-2 sm:space-y-3">
                    {[
                      { voter: '0x3A2...7F1', poll: 'Should we list on a new DEX?', vote: 'For', votingPower: 1250, tokenSymbol: 'BDUCK', time: '2h ago' },
                      { voter: '0x9B4...2C8', poll: 'Community Treasury Allocation', vote: 'Against', votingPower: 890, tokenSymbol: 'SHIBA', time: '3h ago' },
                      { voter: '0x5E7...9D3', poll: 'Partnership with DeFi Protocol', vote: 'For', votingPower: 2100, tokenSymbol: 'BDUCK', time: '5h ago' },
                      { voter: '0x1F8...6A4', poll: 'Should we list on a new DEX?', vote: 'For', votingPower: 750, tokenSymbol: 'SHIBA', time: '6h ago' },
                      { voter: '0x7C9...3E5', poll: 'Partnership with DeFi Protocol', vote: 'Against', votingPower: 450, tokenSymbol: 'BDUCK', time: '8h ago' },
                      { voter: '0x2D6...8B1', poll: 'Community Treasury Allocation', vote: 'For', votingPower: 3200, tokenSymbol: 'BDUCK', time: '10h ago' },
                      { voter: '0x4F1...9A7', poll: 'Should we list on a new DEX?', vote: 'For', votingPower: 680, tokenSymbol: 'SHIBA', time: '12h ago' },
                      { voter: '0x8B3...5C2', poll: 'Partnership with DeFi Protocol', vote: 'For', votingPower: 1500, tokenSymbol: 'BDUCK', time: '14h ago' },
                      { voter: '0x6E4...1D9', poll: 'Community Treasury Allocation', vote: 'Against', votingPower: 920, tokenSymbol: 'SHIBA', time: '16h ago' },
                      { voter: '0x9A7...4F3', poll: 'Should we list on a new DEX?', vote: 'For', votingPower: 1100, tokenSymbol: 'BDUCK', time: '18h ago' },
                    ].map((activity, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-2 sm:py-3 px-2 sm:px-3 md:px-4 bg-black/30 rounded-lg border border-pink-500/10 hover:border-pink-500/30 transition-all gap-2 sm:gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3 flex-1 min-w-0 w-full sm:w-auto">
                          <div className="w-2 h-2 bg-pink-400 rounded-full flex-shrink-0"></div>
                          <span className="text-white/70 font-mono text-xs truncate">{activity.voter}</span>
                          <span className="text-white/50 text-xs hidden sm:inline">voted</span>
                          <span className={`font-semibold text-xs ${activity.vote === 'For' ? 'text-green-400' : 'text-red-400'}`}>
                            {activity.vote}
                          </span>
                          <span className="text-white/50 text-xs hidden sm:inline">on</span>
                          <span className="text-pink-400 text-xs truncate break-words">{activity.poll}</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 text-xs w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="text-white/50 text-xs hidden sm:inline">Power:</span>
                            <span className="text-cyan-400 font-semibold">{formatNumberWithCommas(activity.votingPower)} {activity.tokenSymbol}</span>
                          </div>
                          <span className="text-white/50 text-xs">{activity.time}</span>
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
              <p className="text-white/70 text-sm">This is a mock demonstration of Quack Pools</p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

