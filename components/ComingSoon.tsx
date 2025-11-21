'use client';

import { useMemo, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useConfig } from '@/contexts/ConfigContext';
import { useWallet } from '@solana/wallet-adapter-react';
import AdminPanel from './AdminPanel';

// Dynamically import WalletMultiButton with SSR disabled
const WalletMultiButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function ComingSoon() {
  const { config } = useConfig();
  const { publicKey, disconnect } = useWallet();
  const [mounted, setMounted] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  
  const tokenName = config?.tokenName || 'BossDuck';
  const tokenSymbol = config?.tokenSymbol || 'BDUCK';

  // Only render particles on client to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate stable random positions for particles (only on client)
  const particles = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 3 + Math.random() * 4,
    }));
  }, [mounted]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/20 via-black to-yellow-900/20 animate-pulse"></div>
      
      {/* Floating particles - only render on client to avoid hydration mismatch */}
      {mounted && (
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute w-2 h-2 bg-yellow-400/30 rounded-full animate-float"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 text-center px-6 py-12 max-w-4xl mx-auto">
        {/* Logo/Brand */}
        <div className="mb-8">
          <h1 className="text-6xl md:text-8xl font-bold text-yellow-400 mb-4 animate-pulse">
            {tokenSymbol}
          </h1>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">
            {tokenName}
          </h2>
        </div>

        {/* Coming Soon Message */}
        <div className="mb-12">
          <div className="inline-block px-6 py-3 bg-yellow-400/20 border-2 border-yellow-400 rounded-full mb-6">
            <span className="text-yellow-400 text-xl font-semibold animate-pulse">
              🚀 Coming Soon
            </span>
          </div>
          <p className="text-xl md:text-2xl text-gray-300 mb-4">
            We're putting the finishing touches on something amazing. Quack!
          </p>
          <p className="text-lg text-gray-400">
            Stay tuned for the launch!
          </p>
        </div>

        {/* Social Links (if configured) */}
        {(config?.xUrl || config?.telegramUrl) && (
          <div className="mb-12 flex flex-wrap justify-center gap-4">
            {config.xUrl && (
              <a
                href={config.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-yellow-400/10 border border-yellow-400/50 rounded-lg text-yellow-400 hover:bg-yellow-400/20 transition-colors"
              >
                Follow on X
              </a>
            )}
            {config.telegramUrl && (
              <a
                href={config.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-yellow-400/10 border border-yellow-400/50 rounded-lg text-yellow-400 hover:bg-yellow-400/20 transition-colors"
              >
                Join Telegram
              </a>
            )}
          </div>
        )}

      </div>

      {/* Floating Admin Button - Bottom Right Corner */}
      <button
        onClick={() => setShowAdminModal(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-yellow-400 hover:bg-yellow-500 text-black rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center text-2xl font-bold"
        title="Admin Login"
      >
        🔐
      </button>

      {/* Admin Modal */}
      {showAdminModal && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAdminModal(false)}
        >
          <div 
            className="bg-black border-2 border-yellow-400 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-yellow-400">
                  🔐 Admin Login
                </h2>
                <button
                  onClick={() => setShowAdminModal(false)}
                  className="text-gray-400 hover:text-white text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              {/* Wallet Connect Section */}
              {!publicKey && (
                <div className="mb-6">
                  <p className="text-white mb-4 text-center">
                    Connect your wallet to access the admin panel
                  </p>
                  <div className="flex justify-center">
                    <WalletMultiButton />
                  </div>
                </div>
              )}

              {/* Admin Panel (shown when wallet is connected) */}
              {publicKey && (
                <div>
                  {/* Disconnect Button */}
                  <div className="mb-4 flex justify-end">
                    <button
                      onClick={async () => {
                        try {
                          await disconnect();
                          setShowAdminModal(false);
                        } catch (error) {
                          console.error('Error disconnecting wallet:', error);
                        }
                      }}
                      className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 hover:bg-red-500/30 transition-colors text-sm"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                  <AdminPanel walletAddress={publicKey.toString()} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.6;
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

