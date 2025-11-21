'use client';

export default function TechnologyStack() {
  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-6 md:p-8 relative">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none rounded-2xl"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-1 h-10 bg-gradient-to-b from-yellow-400 to-yellow-400/50 rounded-full"></div>
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
            Technology & Blockchain
          </h2>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Blockchain Card */}
          <div className="bg-gradient-to-br from-black/60 via-black/80 to-black/60 backdrop-blur-sm border border-yellow-400/30 rounded-xl p-5 md:p-6 hover:border-yellow-400/50 transition-all hover:shadow-lg hover:shadow-yellow-500/10">
            <div className="mb-4 pb-3 border-b border-yellow-400/20">
              <h3 className="text-xl font-bold text-yellow-400">Blockchain</h3>
            </div>
            <ul className="space-y-3">
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Solana Network</strong> - High-speed, low-cost transactions with sub-second finality
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>SPL Token Standard</strong> - Native Solana token program for token operations
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Web3 Integration</strong> - Wallet adapter support (Phantom, Solflare, etc.)
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>JSON-RPC 2.0</strong> - Standard protocol for blockchain communication
              </li>
            </ul>
          </div>

          {/* Tech Stack Card */}
          <div className="bg-gradient-to-br from-black/60 via-black/80 to-black/60 backdrop-blur-sm border border-yellow-400/30 rounded-xl p-5 md:p-6 hover:border-yellow-400/50 transition-all hover:shadow-lg hover:shadow-yellow-500/10">
            <div className="mb-4 pb-3 border-b border-yellow-400/20">
              <h3 className="text-xl font-bold text-yellow-400">Tech Stack</h3>
            </div>
            <ul className="space-y-3">
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Node.js</strong> - Server-side runtime for API routes and RPC connections
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Next.js 16</strong> - React framework with SSR and API routes
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>TypeScript</strong> - Type-safe development with full type checking
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Tailwind CSS</strong> - Utility-first CSS framework for styling
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>PostgreSQL 17</strong> - Relational database for config and user data
              </li>
            </ul>
          </div>

          {/* RPC & Infrastructure Card */}
          <div className="bg-gradient-to-br from-black/60 via-black/80 to-black/60 backdrop-blur-sm border border-yellow-400/30 rounded-xl p-5 md:p-6 hover:border-yellow-400/50 transition-all hover:shadow-lg hover:shadow-yellow-500/10">
            <div className="mb-4 pb-3 border-b border-yellow-400/20">
              <h3 className="text-xl font-bold text-yellow-400">RPC & Infrastructure</h3>
            </div>
            <ul className="space-y-3">
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>drpc.org</strong> - High-performance RPC endpoint for Solana queries
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>@solana/web3.js</strong> - Official Solana JavaScript SDK
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Server-side Proxy</strong> - API routes manage RPC calls and rate limiting
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Rate Limiting</strong> - Configurable queue system for managing RPC requests
              </li>
              <li className="text-white p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
                <strong>Retry Logic</strong> - Automatic retries for timeout errors
              </li>
            </ul>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="mt-8 pt-8 border-t border-yellow-400/20">
          <div className="bg-gradient-to-br from-black/40 via-black/60 to-black/40 backdrop-blur-sm border border-yellow-400/20 rounded-xl p-5 md:p-6">
            <h3 className="text-lg font-bold text-yellow-400 mb-4">Architecture Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
              <div>
                <p className="mb-2">
                  <strong className="text-yellow-400">Node.js Backend:</strong> Server-side Next.js API routes handle all Solana RPC calls using the <code className="text-yellow-300">@solana/web3.js</code> Connection class, connecting to drpc.org endpoints via HTTPS.
                </p>
                <p className="mb-2">
                  <strong className="text-yellow-400">RPC Connection:</strong> The application connects to drpc.org via a configured RPC endpoint, enabling fast blockchain queries for balance checks, token accounts, and transaction data.
                </p>
              </div>
              <div>
                <p className="mb-2">
                  <strong className="text-yellow-400">Rate Limiting:</strong> A server-side queue system manages RPC requests to prevent exceeding drpc.org rate limits. The queue processes requests sequentially with configurable limits (adjustable via admin panel).
                </p>
                <p className="mb-2">
                  <strong className="text-yellow-400">Database:</strong> PostgreSQL stores configuration, token prices, shared balances, and user data. Migrations ensure schema consistency across deployments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
