'use client';

import { useState } from 'react';
import { useConfig } from '@/contexts/ConfigContext';

interface TokenInfoCardProps {
  tokenConfig: any;
}

export default function TokenInfoCard({ tokenConfig }: TokenInfoCardProps) {
  const [copied, setCopied] = useState(false);
  const { config } = useConfig();
  const tokenName = 'BossDuck';
  const tokenSymbol = '$BDUCK';
  // Read network from config (set at runtime) or fallback to build-time env var
  const solanaNetwork = config?.solanaNetwork || process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
  const network = solanaNetwork === 'mainnet-beta' ? 'Mainnet' : 'Devnet';
  const tokenAddress = tokenConfig?.config_data?.tokenAddress || tokenConfig?.tokenAddress || '';

  const getExplorerUrl = (address: string) => {
    if (!address) return '#';
    // Use network from config (runtime) or fallback to build-time env var
    const network = config?.solanaNetwork || process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
    // Solscan token URL format: /token/{address} for mainnet, /token/{address}?cluster=devnet for devnet
    if (network === 'mainnet-beta') {
      return `https://solscan.io/token/${address}`;
    } else {
      return `https://solscan.io/token/${address}?cluster=devnet`;
    }
  };

  const handleCopyAddress = async () => {
    if (!tokenAddress) return;
    
    try {
      await navigator.clipboard.writeText(tokenAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 px-6 py-4 relative">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none rounded-2xl"></div>
      
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center justify-between gap-3 md:gap-6">
          {/* Token Name & Symbol */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-yellow-400 font-bold text-lg md:text-xl">{tokenName}</span>
              <span className="text-gray-400 text-sm md:text-base">{tokenSymbol}</span>
            </div>
          </div>

          {/* Network */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/30 rounded-lg border border-yellow-400/20">
            <span className="text-gray-400 text-sm md:text-base">Network:</span>
            <span className="text-yellow-400 font-semibold text-sm md:text-base">{network}</span>
          </div>

          {/* Token Contract */}
          {tokenAddress && (
            <button
              onClick={handleCopyAddress}
              className="flex items-center gap-2 w-full md:flex-1 md:min-w-0 px-3 py-1.5 bg-black/30 rounded-lg border border-yellow-400/20 hover:border-yellow-400/50 hover:bg-black/50 transition-all cursor-pointer group"
              title="Click to copy contract address"
            >
              <span className="text-gray-400 text-sm md:text-base whitespace-nowrap flex-shrink-0">Contract:</span>
              <span className="text-yellow-400 font-mono text-xs md:text-sm truncate group-hover:text-yellow-300 transition-colors min-w-0">
                {tokenAddress}
              </span>
              {copied ? (
                <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-yellow-400/50 group-hover:text-yellow-400 flex-shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>
          )}

          {/* Explorer Link */}
          {tokenAddress && (
            <a
              href={getExplorerUrl(tokenAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg transition-all border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm flex items-center justify-center gap-2"
              title="View on Solscan"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Explorer
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
