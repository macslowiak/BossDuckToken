'use client';

import { useState, useEffect } from 'react';

interface SharedBalance {
  id: string;
  wallet_address: string;
  token_address: string;
  token_amount: number;
  usd_value_at_share: number;
  created_at: string;
}

interface SharedBalancesProps {
  tokenAddress: string | null;
  tokenPriceUsd: number | null;
  tokenSymbol: string | null;
  userBalance?: number | null; // User's token balance to enable/disable Get button
  minTokensToShare?: number | null; // Minimum tokens required from config
}

interface PaginationInfo {
  total: number;
  count: number;
  limit: number;
  offset: number;
}

/**
 * Format number with spaces for thousands separator
 */
function formatWithSpaces(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined || isNaN(value) || !isFinite(value)) {
    return '0';
  }
  
  const numValue = Number(value);
  const parts = numValue.toFixed(decimals).split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1];
  
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  
  return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
}

export default function SharedBalances({ tokenAddress, tokenPriceUsd, tokenSymbol, userBalance, minTokensToShare }: SharedBalancesProps) {
  const [sharedBalances, setSharedBalances] = useState<SharedBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    count: 0,
    limit: 20,
    offset: 0,
  });
  
  // Filters
  const [walletFilter, setWalletFilter] = useState('');
  const [minTokenAmount, setMinTokenAmount] = useState('');
  const [maxTokenAmount, setMaxTokenAmount] = useState('');
  const [sharedFrom, setSharedFrom] = useState(''); // datetime-local format
  const [sharedUntil, setSharedUntil] = useState(''); // datetime-local format

  // Fetch shared balances
  const fetchSharedBalances = async (resetOffset: boolean = false, customOffset?: number) => {
    if (!tokenAddress) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      // Token address is always from config, no need to pass it
      if (walletFilter.trim()) params.append('walletAddress', walletFilter.trim());
      if (minTokenAmount) params.append('minTokenAmount', minTokenAmount);
      if (maxTokenAmount) params.append('maxTokenAmount', maxTokenAmount);
      if (sharedFrom) {
        // Convert datetime-local to timestamp (milliseconds)
        const timestamp = new Date(sharedFrom).getTime();
        params.append('sharedFrom', timestamp.toString());
      }
      if (sharedUntil) {
        // Convert datetime-local to timestamp (milliseconds)
        const timestamp = new Date(sharedUntil).getTime();
        params.append('sharedUntil', timestamp.toString());
      }
      params.append('limit', pagination.limit.toString());
      const offset = customOffset !== undefined ? customOffset : (resetOffset ? 0 : pagination.offset);
      params.append('offset', offset.toString());
      
      const response = await fetch(`/api/shared-balances?${params.toString()}`);
      const result = await response.json();
      
      if (result.success) {
        setSharedBalances(result.data || []);
        const finalOffset = customOffset !== undefined ? customOffset : (resetOffset ? 0 : result.offset || 0);
        setPagination({
          total: result.total || 0,
          count: result.count || 0,
          limit: result.limit || 20,
          offset: finalOffset,
        });
      } else {
        setError(result.error || 'Failed to fetch shared balances');
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching shared balances');
    } finally {
      setLoading(false);
    }
  };

  // Handle filter apply
  const handleApplyFilters = () => {
    setPagination(prev => ({ ...prev, offset: 0 }));
    fetchSharedBalances(true);
  };

  // Handle pagination
  const handlePageChange = (newOffset: number) => {
    setPagination(prev => ({ ...prev, offset: newOffset }));
    fetchSharedBalances(false, newOffset);
  };

  // Calculate current USD value
  const calculateCurrentUsdValue = (tokenAmount: number): number => {
    if (!tokenPriceUsd) return 0;
    return tokenAmount * tokenPriceUsd;
  };

  // Format date
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Shorten wallet address
  const shortenAddress = (address: string): string => {
    if (address.length <= 8) return address;
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
            Shared Balances
          </h2>
          <div className="text-sm text-gray-400">
            Total: {pagination.total}
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-2">
          View all publicly shared token balances from users. Each entry shows the balance at the time it was shared, 
          the current USD value, and profit/loss. Use filters to search by wallet address, token amount, or specific date and time.
        </p>
        <p className="text-sm font-bold text-yellow-400">
          ⚠️ You must hold at least {minTokensToShare ? parseInt(minTokensToShare.toString()).toLocaleString() : '100,000'} tokens to view shared balances.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Wallet Address
          </label>
          <input
            type="text"
            value={walletFilter}
            onChange={(e) => setWalletFilter(e.target.value)}
            placeholder="Filter by wallet..."
            className="w-full px-3 py-2 bg-black/50 border border-yellow-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Min Token Amount
          </label>
          <input
            type="number"
            value={minTokenAmount}
            onChange={(e) => setMinTokenAmount(e.target.value)}
            placeholder="Minimum..."
            className="w-full px-3 py-2 bg-black/50 border border-yellow-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Token Amount
          </label>
          <input
            type="number"
            value={maxTokenAmount}
            onChange={(e) => setMaxTokenAmount(e.target.value)}
            placeholder="Maximum..."
            className="w-full px-3 py-2 bg-black/50 border border-yellow-400/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Shared From
          </label>
          <input
            type="datetime-local"
            value={sharedFrom}
            onChange={(e) => setSharedFrom(e.target.value)}
            className="w-full px-3 py-2 bg-black/50 border border-yellow-400/30 rounded-lg text-white focus:outline-none focus:border-yellow-400/50 [color-scheme:dark]"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Shared Until
          </label>
          <input
            type="datetime-local"
            value={sharedUntil}
            onChange={(e) => setSharedUntil(e.target.value)}
            className="w-full px-3 py-2 bg-black/50 border border-yellow-400/30 rounded-lg text-white focus:outline-none focus:border-yellow-400/50 [color-scheme:dark]"
          />
        </div>
      </div>

      {/* Get Button */}
      <div className="mb-6">
        <button
          onClick={handleApplyFilters}
          disabled={!!(loading || !tokenAddress || !userBalance || userBalance === 0 || (minTokensToShare && userBalance < parseInt(minTokensToShare.toString())))}
          className="w-full md:w-auto px-6 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 hover:from-yellow-500/30 hover:to-yellow-600/30 border border-yellow-400/50 rounded-lg text-yellow-400 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Loading...' : 'Get'}
        </button>
        {(!userBalance || userBalance === 0 || (minTokensToShare && userBalance < parseInt(minTokensToShare.toString()))) && (
          <p className="text-xs text-gray-500 mt-2">
            You need to hold at least {minTokensToShare ? parseInt(minTokensToShare.toString()).toLocaleString() : '100,000'} tokens to view shared balances
          </p>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Shared Balances List */}
      {loading ? (
        <div className="text-center py-8 text-gray-400">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
          <p className="mt-2">Loading shared balances...</p>
        </div>
      ) : sharedBalances.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>No shared balances found</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 max-h-[600px] overflow-y-auto mb-4">
            {sharedBalances.map((balance) => {
              const currentUsdValue = calculateCurrentUsdValue(balance.token_amount);
              const profitLoss = currentUsdValue - balance.usd_value_at_share;
              const profitLossPercent = balance.usd_value_at_share > 0 
                ? (profitLoss / balance.usd_value_at_share) * 100 
                : 0;

              return (
                <div
                  key={balance.id}
                  className="bg-black/50 border border-yellow-400/20 rounded-lg p-4 hover:border-yellow-400/40 transition-all"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Wallet</p>
                      <a
                        href={`https://solscan.io/account/${balance.wallet_address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-mono text-yellow-400 hover:text-yellow-300 hover:underline transition-colors inline-block"
                      >
                        {shortenAddress(balance.wallet_address)}
                      </a>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Token Amount</p>
                      <p className="text-sm font-semibold text-white">
                        {formatWithSpaces(balance.token_amount, 2)} {tokenSymbol || 'TOKENS'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Date</p>
                      <p className="text-sm text-gray-300">{formatDate(balance.created_at)}</p>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">USD Value at Share</p>
                      <p className="text-sm font-semibold text-white">
                        ${formatWithSpaces(balance.usd_value_at_share, 2)}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Current USD Value</p>
                      <p className="text-sm font-semibold text-white">
                        ${formatWithSpaces(currentUsdValue, 2)}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">P/L</p>
                      <p className={`text-sm font-semibold ${profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {profitLoss >= 0 ? '+' : ''}${formatWithSpaces(profitLoss, 2)} ({profitLossPercent >= 0 ? '+' : ''}{profitLossPercent.toFixed(2)}%)
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-yellow-400/20">
              <div className="text-sm text-gray-400">
                Showing {pagination.offset + 1} - {Math.min(pagination.offset + pagination.limit, pagination.total)} of {pagination.total}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(Math.max(0, pagination.offset - pagination.limit))}
                  disabled={pagination.offset === 0 || loading}
                  className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/50 rounded-lg text-yellow-400 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-400 px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.offset + pagination.limit)}
                  disabled={pagination.offset + pagination.limit >= pagination.total || loading}
                  className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/50 rounded-lg text-yellow-400 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
