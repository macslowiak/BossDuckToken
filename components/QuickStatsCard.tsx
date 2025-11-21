'use client';

export default function QuickStatsCard() {
  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-6 md:p-8 relative">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none rounded-2xl"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-8 bg-gradient-to-b from-yellow-400 to-yellow-400/50 rounded-full"></div>
          <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
            Quick Stats
          </h3>
        </div>
        <div className="space-y-4 text-white">
          <div className="flex justify-between items-center p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
            <span className="text-gray-300">Blockchain:</span>
            <span className="font-semibold text-yellow-400">Solana</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
            <span className="text-gray-300">Standard:</span>
            <span className="font-semibold text-yellow-400">SPL Token</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-black/30 rounded-lg hover:bg-black/50 hover:text-yellow-400 transition-all border border-transparent hover:border-yellow-400/30">
            <span className="text-gray-300">Status:</span>
            <span className="font-semibold text-yellow-400">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

