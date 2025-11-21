'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useConfig } from '@/contexts/ConfigContext';
import dynamic from 'next/dynamic';

// Dynamically import WalletMultiButton with SSR disabled to prevent hydration errors
const WalletMultiButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { config: tokenConfig } = useConfig();
  const [bossToolsEnabled, setBossToolsEnabled] = useState(false);
  const [burnEnabled, setBurnEnabled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (tokenConfig) {
      setBossToolsEnabled(tokenConfig.bossToolsEnabled === 'true');
      setBurnEnabled(tokenConfig.burnEnabled === 'true');
    }
  }, [tokenConfig]);

  return (
    <>
      {/* Desktop Header - Floating, Away from Corner */}
      <header className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 w-48 bg-gradient-to-b from-black/90 via-black/95 to-black/90 backdrop-blur-xl border border-yellow-500/40 rounded-2xl shadow-2xl shadow-yellow-500/20 z-50 flex-col items-center py-6 px-3 overflow-visible">
        {/* Logo - Clickable to Homepage */}
        <Link href="/" className="mb-5 duck-logo-hover group relative">
          <div>
            <Image
              src="/images/logos/logo_transparent.png"
              alt="BossDuck Logo"
              width={56}
              height={56}
              className="w-14 h-14 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)] transition-all duration-300"
            />
          </div>
          {/* Quack! Tooltip */}
          <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-yellow-400 text-black px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-50 shadow-lg">
            Quack! Homepage
            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-yellow-400"></span>
          </span>
        </Link>

        {/* Wallet Button - Redesigned */}
        <div className="mb-5 w-full">
          <div className="wallet-button-modern">
            <WalletMultiButton />
          </div>
        </div>

        {/* Navigation Links - Improved Spacing */}
        <nav className="flex flex-col space-y-3 w-full">
          <Link 
            href="/" 
            className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
              pathname === '/' 
                ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            <span className="relative z-10">Home</span>
            <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
              pathname === '/' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}></span>
          </Link>
          <Link 
            href="/my-duck" 
            className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
              pathname === '/my-duck' 
                ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            <span className="relative z-10">My Duck</span>
            <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
              pathname === '/my-duck' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}></span>
          </Link>
          {burnEnabled ? (
            <Link 
              href="/quack-burn" 
              className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
                pathname === '/quack-burn' 
                  ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                  : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
              }`}
            >
              <span className="relative z-10">Quack Burn</span>
              <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
                pathname === '/quack-burn' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}></span>
            </Link>
          ) : null}
          <Link 
            href="/voting" 
            className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
              pathname === '/voting' 
                ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            <span className="relative z-10 flex items-center gap-2">
              Quack Polls
              <span className="px-1.5 py-0.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-[10px] font-bold animate-pulse">
                SOON
              </span>
            </span>
            <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
              pathname === '/voting' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}></span>
          </Link>
          <Link 
            href="/staking" 
            className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
              pathname === '/staking' 
                ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
            }`}
          >
            <span className="relative z-10 flex items-center gap-2">
              Duck Bank
              <span className="px-1.5 py-0.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-[10px] font-bold animate-pulse">
                SOON
              </span>
            </span>
            <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
              pathname === '/staking' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}></span>
          </Link>
          {bossToolsEnabled ? (
            <Link 
              href="/boss-tools" 
              className={`transition-all font-medium relative group text-sm py-2 px-3 flex items-center justify-center rounded-lg ${
                pathname?.startsWith('/boss-tools') 
                  ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                  : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                Boss Tools
                <span className="px-1 py-0.5 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/50 rounded text-purple-400 text-[9px] font-bold animate-pulse leading-tight">
                  LONG TERM
                </span>
              </span>
              <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 transition-all rounded-r-full ${
                pathname?.startsWith('/boss-tools') ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}></span>
            </Link>
          ) : (
            <span 
              className="text-white/40 cursor-not-allowed font-medium relative text-sm py-2 px-3 flex items-center justify-center rounded-lg opacity-50"
            >
              <span className="relative z-10 flex items-center gap-2">
                <span className="px-1.5 py-0.5 bg-gradient-to-r from-gray-500/20 to-gray-600/20 border border-gray-500/50 rounded text-gray-400 text-[10px] font-bold">
                  ???
                </span>
                <span className="px-1 py-0.5 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/50 rounded text-purple-400 text-[9px] font-bold animate-pulse leading-tight">
                  LONG TERM
                </span>
              </span>
            </span>
          )}
        </nav>

        {/* Social Links */}
        <div className="flex flex-col space-y-2 w-full mt-3 pt-3 border-t border-yellow-500/20">
          {tokenConfig?.xUrl && (
            <a
              href={tokenConfig.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-yellow-400 transition-all p-2 flex items-center justify-center rounded-lg hover:bg-yellow-500/10"
              title="Follow us on X"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
          )}
          {tokenConfig?.telegramUrl && (
            <a
              href={tokenConfig.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-yellow-400 transition-all p-2 flex items-center justify-center rounded-lg hover:bg-yellow-500/10"
              title="Join us on Telegram"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
            </a>
          )}
          {(!tokenConfig?.xUrl && !tokenConfig?.telegramUrl) && (
            <div className="text-white/30 text-xs text-center py-2">
              No social links configured
            </div>
          )}
        </div>
      </header>

      {/* Mobile Header - Improved Spacing */}
      <header className="md:hidden fixed top-4 left-4 right-4 bg-gradient-to-r from-black/90 via-black/95 to-black/90 backdrop-blur-xl border border-yellow-500/40 rounded-2xl shadow-2xl shadow-yellow-500/20 z-50 min-h-16">
        <div className="flex items-center justify-between px-5 py-4 h-full">
          {/* Logo - Clickable to Homepage */}
          <Link href="/" className="duck-logo-hover">
            <div>
              <Image
                src="/images/logos/logo_transparent.png"
                alt="BossDuck Logo"
                width={44}
                height={44}
                className="w-11 h-11 drop-shadow-[0_0_15px_rgba(251,191,36,0.6)] transition-all duration-300"
              />
            </div>
          </Link>

          {/* Mobile Menu Button & Wallet */}
          <div className="flex items-center gap-2">
            {/* Social Links */}
            <div className="flex items-center gap-2">
              {tokenConfig?.xUrl && (
                <a
                  href={tokenConfig.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-yellow-400 transition-all p-1.5 rounded-lg hover:bg-yellow-500/10"
                  title="Follow us on X"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
              )}
              {tokenConfig?.telegramUrl && (
                <a
                  href={tokenConfig.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-yellow-400 transition-all p-1.5 rounded-lg hover:bg-yellow-500/10"
                  title="Join us on Telegram"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                </a>
              )}
            </div>
            <div className="wallet-button-modern-mobile">
              <WalletMultiButton />
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white/90 hover:text-yellow-400 transition-colors p-2 rounded-lg hover:bg-yellow-500/10"
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <nav className="border-t border-yellow-500/30 bg-black/95 backdrop-blur-md rounded-b-2xl">
            <div className="flex flex-col px-5 py-4 space-y-2">
              <Link 
                href="/" 
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-all font-medium py-3 px-4 rounded-lg ${
                  pathname === '/' 
                    ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                    : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                }`}
              >
                Home
              </Link>
              <Link 
                href="/my-duck" 
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-all font-medium py-3 px-4 rounded-lg ${
                  pathname === '/my-duck' 
                    ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                    : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                }`}
              >
                My Duck
              </Link>
              {burnEnabled ? (
                <Link 
                  href="/quack-burn" 
                  onClick={() => setMobileMenuOpen(false)}
                  className={`transition-all font-medium py-3 px-4 rounded-lg ${
                    pathname === '/quack-burn' 
                      ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                      : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                  }`}
                >
                  Quack Burn
                </Link>
              ) : null}
              <Link 
                href="/voting" 
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-all font-medium py-3 px-4 rounded-lg flex items-center justify-between ${
                  pathname === '/voting' 
                    ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                    : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                }`}
              >
                <span>Quack Polls</span>
                <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-[10px] font-bold animate-pulse">
                  SOON
                </span>
              </Link>
              <Link 
                href="/staking" 
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-all font-medium py-3 px-4 rounded-lg flex items-center justify-between ${
                  pathname === '/staking' 
                    ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                    : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                }`}
              >
                <span>Duck Bank</span>
                <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-[10px] font-bold animate-pulse">
                  SOON
                </span>
              </Link>
              {bossToolsEnabled ? (
                <Link 
                  href="/boss-tools" 
                  onClick={() => setMobileMenuOpen(false)}
                  className={`transition-all font-medium py-3 px-4 rounded-lg flex items-center justify-between ${
                    pathname?.startsWith('/boss-tools') 
                      ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/50' 
                      : 'text-white/90 hover:text-yellow-400 hover:bg-yellow-500/10'
                  }`}
                >
                  <span>Boss Tools</span>
                  <span className="px-1.5 py-0.5 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/50 rounded text-purple-400 text-[9px] font-bold animate-pulse leading-tight">
                    LONG TERM
                  </span>
                </Link>
              ) : (
                <span 
                  className="text-white/40 cursor-not-allowed font-medium py-3 px-4 rounded-lg opacity-50 flex items-center justify-between"
                >
                  <span className="px-2 py-0.5 bg-gradient-to-r from-gray-500/20 to-gray-600/20 border border-gray-500/50 rounded text-gray-400 text-[10px] font-bold">
                    ???
                  </span>
                  <span className="px-1.5 py-0.5 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/50 rounded text-purple-400 text-[9px] font-bold animate-pulse leading-tight">
                    LONG TERM
                  </span>
                </span>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

