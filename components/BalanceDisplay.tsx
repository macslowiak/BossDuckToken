'use client';

interface PriceData {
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
}

interface BalanceDisplayProps {
  balance: number;
  solBalance: number;
  loading: boolean;
  tokenPriceUsd?: number | null;
  solPriceUsd?: number | null;
  tokenSymbol?: string | null;
  priceData?: PriceData | null;
  onRefresh?: () => void;
  canRefresh?: boolean;
  refreshCooldown?: number; // seconds remaining
}

/**
 * Format number with spaces for thousands separator
 * Example: 50000 -> "50 000"
 */
function formatWithSpaces(value: number | null | undefined, decimals: number = 2): string {
  // Handle null, undefined, or invalid values
  if (value === null || value === undefined || isNaN(value) || !isFinite(value)) {
    return '0';
  }
  
  const numValue = Number(value);
  const parts = numValue.toFixed(decimals).split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1];
  
  // Add spaces every 3 digits from right to left
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  
  return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
}

export default function BalanceDisplay({ 
  balance, 
  solBalance, 
  loading,
  tokenPriceUsd,
  solPriceUsd,
  tokenSymbol,
  priceData,
  onRefresh,
  canRefresh = true,
  refreshCooldown = 0
}: BalanceDisplayProps) {
  // Calculate USD values
  const tokenValueUsd = tokenPriceUsd && balance > 0 ? balance * tokenPriceUsd : null;
  const solValueUsd = solPriceUsd && solBalance > 0 ? solBalance * solPriceUsd : null;
  const totalValueUsd = (tokenValueUsd || 0) + (solValueUsd || 0);

  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 h-[60vh] md:h-[80vh] max-h-[600px] md:max-h-[900px] overflow-y-auto overflow-x-hidden flex flex-col">
      <div className="p-4 md:p-5 relative flex-1 min-h-0">
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
        
        <div className="relative z-10 space-y-2.5">
          <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-yellow-400 to-yellow-400/50 rounded-full"></div>
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
              Your Balance
            </h2>
          </div>
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={!canRefresh || loading || refreshCooldown > 0}
            className={`
              px-3 py-1.5 md:px-4 md:py-2 
              rounded-lg 
              text-xs md:text-sm 
              font-semibold
              transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              ${canRefresh && refreshCooldown === 0 && !loading
                ? 'bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                : 'bg-gray-700/50 text-gray-400 border border-gray-600/50'
              }
            `}
            title={refreshCooldown > 0 ? `Refresh available in ${refreshCooldown}s` : 'Refresh balance'}
          >
            {loading ? (
              <span className="flex items-center gap-1.5">
                <svg className="animate-spin h-3 w-3 md:h-4 md:w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="hidden md:inline">Loading...</span>
              </span>
            ) : refreshCooldown > 0 ? (
              <span className="flex items-center gap-1.5">
                <svg className="h-3 w-3 md:h-4 md:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{refreshCooldown}s</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <svg className="h-3 w-3 md:h-4 md:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden md:inline">Refresh</span>
              </span>
            )}
          </button>
          )}
          </div>
          
          {/* Token Balance */}
          <div className="bg-black/30 rounded-lg p-2.5 border border-yellow-400/20 hover:border-yellow-400/40 transition-all">
            <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
              {loading ? (
                <span className="animate-pulse">...</span>
              ) : (
                <span>{balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-gray-300 text-sm font-semibold">{tokenSymbol || 'Token'}</p>
              <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse"></div>
            </div>
            {tokenValueUsd !== null && tokenValueUsd > 0 && (
              <p className="text-green-400 mt-1 text-sm font-bold">
                ${formatWithSpaces(tokenValueUsd, 2)}
              </p>
            )}
          </div>

          {/* SOL Balance */}
          <div className="bg-black/30 rounded-lg p-2.5 border border-yellow-400/20 hover:border-yellow-400/40 transition-all">
            <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
              {loading ? (
                <span className="animate-pulse">...</span>
              ) : (
                <span>{solBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-gray-300 text-sm font-semibold">SOL</p>
              <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse"></div>
            </div>
            {solValueUsd !== null && solValueUsd > 0 && (
              <p className="text-green-400 mt-1 text-sm font-bold">
                ${formatWithSpaces(solValueUsd, 2)}
              </p>
            )}
          </div>

          {/* Token Price Info - Compact */}
          {tokenPriceUsd != null && tokenPriceUsd > 0 && (
            <div className="pt-2 border-t border-yellow-400/40 bg-gradient-to-r from-transparent via-yellow-400/5 to-transparent">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-300 font-medium">Price per {tokenSymbol || 'Token'}</span>
                <span className="text-base font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
                  ${formatWithSpaces(tokenPriceUsd, 6)}
                </span>
              </div>
            </div>
          )}

          {/* Token Stats - Integrated with New Design */}
          {priceData && (
            <div className="pt-2 border-t border-yellow-400/40">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-1 h-5 bg-gradient-to-b from-yellow-400 to-yellow-400/50 rounded-full"></div>
                <h3 className="text-sm font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
                  Token Stats
                </h3>
              </div>
              
              <div className="grid grid-cols-2 gap-1.5">
              {/* Price Changes - Compact Grid */}
              {priceData.priceChange && (
                <div className="col-span-2 bg-black/40 rounded-lg p-2.5 border border-yellow-400/20">
                  <h4 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Price Changes</h4>
                  <div className="grid grid-cols-4 gap-1.5">
                    {priceData.priceChange.h24 !== null && priceData.priceChange.h24 !== undefined && (
                      <div className="text-center">
                        <div className="text-[10px] text-gray-500 mb-0.5">24h</div>
                        <div className={`text-xs font-bold ${priceData.priceChange.h24 >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {priceData.priceChange.h24 >= 0 ? '+' : ''}{Number(priceData.priceChange.h24).toFixed(1)}%
                        </div>
                      </div>
                    )}
                    {priceData.priceChange.h6 !== null && priceData.priceChange.h6 !== undefined && (
                      <div className="text-center">
                        <div className="text-[10px] text-gray-500 mb-0.5">6h</div>
                        <div className={`text-xs font-bold ${priceData.priceChange.h6 >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {priceData.priceChange.h6 >= 0 ? '+' : ''}{Number(priceData.priceChange.h6).toFixed(1)}%
                        </div>
                      </div>
                    )}
                    {priceData.priceChange.h1 !== null && priceData.priceChange.h1 !== undefined && (
                      <div className="text-center">
                        <div className="text-[10px] text-gray-500 mb-0.5">1h</div>
                        <div className={`text-xs font-bold ${priceData.priceChange.h1 >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {priceData.priceChange.h1 >= 0 ? '+' : ''}{Number(priceData.priceChange.h1).toFixed(1)}%
                        </div>
                      </div>
                    )}
                    {priceData.priceChange.m5 !== null && priceData.priceChange.m5 !== undefined && (
                      <div className="text-center">
                        <div className="text-[10px] text-gray-500 mb-0.5">5m</div>
                        <div className={`text-xs font-bold ${priceData.priceChange.m5 >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {priceData.priceChange.m5 >= 0 ? '+' : ''}{Number(priceData.priceChange.m5).toFixed(1)}%
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Volume */}
              {priceData.volume?.h24 !== null && priceData.volume?.h24 !== undefined && (
                <div className="bg-black/40 rounded-lg p-2.5 border border-yellow-400/20">
                  <h4 className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">24h Volume</h4>
                  <p className="text-yellow-400 font-bold text-sm">
                    ${formatWithSpaces(priceData.volume.h24, 0)}
                  </p>
                </div>
              )}

              {/* Liquidity */}
              {priceData.liquidity?.usd !== null && priceData.liquidity?.usd !== undefined && (
                <div className="bg-black/40 rounded-lg p-2.5 border border-yellow-400/20">
                  <h4 className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Liquidity</h4>
                  <p className="text-yellow-400 font-bold text-sm">
                    ${formatWithSpaces(priceData.liquidity.usd, 0)}
                  </p>
                </div>
              )}

              {/* Market Cap */}
              {priceData.marketCap !== null && priceData.marketCap !== undefined && (
                <div className="bg-black/40 rounded-lg p-2.5 border border-yellow-400/20">
                  <h4 className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Market Cap</h4>
                  <p className="text-yellow-400 font-bold text-sm">
                    ${formatWithSpaces(priceData.marketCap, 0)}
                  </p>
                </div>
              )}

              {/* Transactions */}
              {priceData.txns?.h24 && (
                <div className="bg-black/40 rounded-lg p-2.5 border border-yellow-400/20">
                  <h4 className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">24h Trades</h4>
                  <div className="flex items-center gap-3">
                    {priceData.txns.h24.buys !== null && priceData.txns.h24.buys !== undefined && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-xs text-gray-300">Buys:</span>
                        <span className="text-green-400 font-bold text-sm">{priceData.txns.h24.buys}</span>
                      </div>
                    )}
                    {priceData.txns.h24.sells !== null && priceData.txns.h24.sells !== undefined && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                        <span className="text-xs text-gray-300">Sells:</span>
                        <span className="text-red-400 font-bold text-sm">{priceData.txns.h24.sells}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

          {/* Total Value */}
          {totalValueUsd > 0 && (
            <div className="pt-2 border-t-2 border-yellow-400/50 bg-gradient-to-r from-yellow-400/10 via-yellow-400/5 to-yellow-400/10 rounded-lg p-2.5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-5 bg-gradient-to-b from-yellow-400 to-yellow-300 rounded-full"></div>
                <div className="text-sm font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
                  Total Value
                </div>
              </div>
              <p className="text-green-400 text-xl font-bold drop-shadow-lg">
                ${formatWithSpaces(totalValueUsd, 2)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


