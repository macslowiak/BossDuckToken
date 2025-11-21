'use client';

import { useConfig } from '@/contexts/ConfigContext';

interface ContractAddressProps {
  address: string;
}

export default function ContractAddress({ address }: ContractAddressProps) {
  const { config } = useConfig();
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getExplorerUrl = (address: string) => {
    // Use network from config (runtime) or fallback to build-time env var
    const network = config?.solanaNetwork || process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
    if (network === 'mainnet-beta') {
      return `https://solscan.io/token/${address}`;
    } else {
      return `https://solscan.io/token/${address}?cluster=devnet`;
    }
  };

  if (!address) return null;

  return (
    <div className="bg-black border-2 border-yellow-400 rounded-xl shadow-lg p-6 mb-8 max-w-2xl mx-auto hover-lift hover-glow animate-slide-in-up">
      <h3 className="text-sm font-semibold text-yellow-400 mb-2">Contract Address</h3>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <code className="text-lg font-mono text-white break-all">
          {address}
        </code>
        <button
          onClick={() => copyToClipboard(address)}
          className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-all text-sm font-medium whitespace-nowrap font-bold hover-lift hover:scale-105 active:scale-95"
          title="Copy address"
        >
          📋 Copy
        </button>
        <a
          href={getExplorerUrl(address)}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-all text-sm font-medium whitespace-nowrap font-bold hover-lift hover:scale-105 active:scale-95"
        >
          🔍 Explorer
        </a>
      </div>
    </div>
  );
}

