'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useConfig } from '@/contexts/ConfigContext';

export default function BossToolsPage() {
  const [isEnabled, setIsEnabled] = useState<boolean | null>(null);
  const [showBottomButton, setShowBottomButton] = useState(false);
  const router = useRouter();
  const { config, loading } = useConfig();

  useEffect(() => {
    if (!loading && config) {
      const enabled = config.bossToolsEnabled === 'true';
      setIsEnabled(enabled);
      if (!enabled) {
        // Redirect to home if disabled
        router.push('/');
      }
    } else if (!loading && !config) {
      // Config failed to load, redirect
      setIsEnabled(false);
      router.push('/');
    }
  }, [config, loading, router]);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || window.pageYOffset;
      const scrollPercentage = (scrollTop + windowHeight) / documentHeight;
      
      // Show button when user is near the bottom (within 150px on mobile, 100px on desktop or 95% scrolled)
      // Only show if user has actually scrolled (not at top on initial load)
      const threshold = window.innerWidth < 640 ? 150 : 100;
      if (scrollTop > 50 && (scrollTop + windowHeight >= documentHeight - threshold || scrollPercentage >= 0.95)) {
        setShowBottomButton(true);
      } else {
        setShowBottomButton(false);
      }
    };

    // Initial check
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Show loading state while checking
  if (isEnabled === null) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-white/80">Loading Boss Tools...</p>
          </div>
        </main>
      </>
    );
  }

  // If disabled, don't render (will redirect)
  if (!isEnabled) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20">
          <div className="max-w-6xl mx-auto px-6 text-center">
            <ScrollSection direction="fade" delay={0}>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 bg-clip-text text-transparent animate-gradient">
                Boss Tools
              </h1>
              <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto">
                Premium research and analytics tools for crypto traders. Get ahead of the market with predictive signals and sentiment tracking.
              </p>
              
              {/* Technology Stack Showcase */}
              <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-black/80 border border-purple-500/30 rounded-lg backdrop-blur-sm">
                    <span className="text-purple-400 text-sm font-semibold">🤖 Machine Learning</span>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-black/80 border border-blue-500/30 rounded-lg backdrop-blur-sm">
                    <span className="text-blue-400 text-sm font-semibold">⚡ QuickNode RPC</span>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-black/80 border border-green-500/30 rounded-lg backdrop-blur-sm">
                    <span className="text-green-400 text-sm font-semibold">🐍 Python</span>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-rose-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-black/80 border border-pink-500/30 rounded-lg backdrop-blur-sm">
                    <span className="text-pink-400 text-sm font-semibold">🧠 NLP Models</span>
                  </div>
                </div>
                <div className="group relative">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-600 to-yellow-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-black/80 border border-orange-500/30 rounded-lg backdrop-blur-sm">
                    <span className="text-orange-400 text-sm font-semibold">🕷️ Web Scraping</span>
                  </div>
                </div>
              </div>

              <div className="max-w-2xl mx-auto mb-8">
                <div className="bg-gradient-to-r from-yellow-500/10 via-purple-500/10 to-blue-500/10 border border-yellow-500/20 rounded-xl p-6 backdrop-blur-sm">
                  <p className="text-white/70 text-sm leading-relaxed">
                    <span className="text-yellow-400 font-semibold">Powered by:</span> Advanced ML algorithms, real-time blockchain data ingestion via QuickNode's low-latency infrastructure, Python-based analytics engines, and NLP sentiment analysis models. Built for traders who demand institutional-grade insights.
                  </p>
                </div>
              </div>

              {/* Info Text */}
              <div className="max-w-2xl mx-auto">
                <div className="bg-gradient-to-r from-yellow-500/20 via-purple-500/20 to-blue-500/20 border-2 border-yellow-400/60 rounded-xl p-6 backdrop-blur-sm shadow-lg shadow-yellow-500/20 relative overflow-hidden">
                  {/* Animated background glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 via-purple-500/10 to-blue-500/10 animate-shimmer"></div>
                  
                  {/* Content */}
                  <div className="relative z-10">
                    <p className="text-white text-center leading-relaxed text-lg font-medium">
                      <span className="text-yellow-400 font-bold text-xl">To see the mock dashboard:</span> 
                      <span className="block mt-2 text-white/90">Read all the details below or scroll to the bottom of the page.</span>
                    </p>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Pre-Pump Signal Monitor Feature */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20">
                <div className="mb-8">
                  <div className="inline-block px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded-lg mb-4">
                    <span className="text-yellow-400 text-sm font-bold">PREDICTIVE ANALYTICS</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                    Pre-Pump Signal Monitor
                  </h2>
                  <p className="text-white/80 text-lg">
                    Cutting-edge predictive analytics engine that detects major price movements before they manifest on standard exchange charts. Specializes in identifying "Stealth Accumulation" - organized, covert buying activity.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Prediction & On-Chain Analysis</h3>
                      </div>
                      <p className="text-white/80 mb-4">
                        Detects coordinated buying activity from newly funded wallets ("Stealth Accumulation"). Identifies patterns that indicate organized accumulation before the general market is aware.
                      </p>
                    </div>
                  </div>

                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Real-Time Predictive Tool</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-white/80 mb-2">
                            <span className="text-yellow-400 font-semibold">Momentum Meter:</span> Provides real-time visualization of buying pressure with a "heat map" showing accumulation intensity.
                          </p>
                        </div>
                        <div>
                          <p className="text-white/80">
                            <span className="text-yellow-400 font-semibold">Countdown Timer:</span> Estimates the critical time window before the anticipated price breakout, giving you actionable timing intelligence.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="group relative bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-2 border-purple-500/40 rounded-xl p-6 hover:border-purple-500/60 transition-all hover:shadow-lg hover:shadow-purple-500/20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                      <h3 className="text-purple-400 font-bold text-xl">⚙️ Technical Architecture</h3>
                    </div>
                    <p className="text-white/80 mb-4">
                      Leverages QuickNode's low-latency RPC API to ingest massive volumes of raw blockchain data (transactions, wallet creation, token movements) with minimal delay. This data feeds a custom-built Python machine learning model specifically trained to recognize subtle, multi-wallet transaction patterns indicative of organized accumulation, filtering out normal market noise.
                    </p>
                    <div className="mt-4 pt-4 border-t border-purple-500/20">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-purple-400 font-semibold mb-1">Data Pipeline</p>
                          <p className="text-white/70">QuickNode RPC • WebSocket streams • Real-time ingestion</p>
                        </div>
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-purple-400 font-semibold mb-1">ML Engine</p>
                          <p className="text-white/70">Python • TensorFlow/PyTorch • Pattern recognition</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Narrative Analyzer Feature */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20">
                <div className="mb-8">
                  <div className="inline-block px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded-lg mb-4">
                    <span className="text-yellow-400 text-sm font-bold">AI-POWERED</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                    Narrative Analyzer
                  </h2>
                  <p className="text-white/80 text-lg">
                    Your digital sentiment scout, focusing on the crucial social and cultural lifecycle of a token to measure its true market resonance and human attention span.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Sentiment & Off-Chain Analysis</h3>
                      </div>
                      <p className="text-white/80 mb-4">
                        Tracks the life cycle, health, and virality of the token's story across social media platforms and news media:
                      </p>
                      <ul className="space-y-2 text-white/70 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span>Twitter/X sentiment tracking</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span>Reddit community analysis</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span>Discord engagement metrics</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span>News media coverage tracking</span>
                      </li>
                      </ul>
                    </div>
                  </div>

                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Visualized Hype Cycle</h3>
                      </div>
                      <p className="text-white/80 mb-4">
                        Provides a macro sell signal based on human attention span. This unique chart plots the emotional intensity surrounding a token:
                      </p>
                      <div className="space-y-3">
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                        <p className="text-yellow-400 font-semibold mb-1">Inception → Peak Hype → Fatigue</p>
                        <p className="text-white/90 text-sm">
                          Track the complete lifecycle from initial buzz through peak excitement to hype fatigue, allowing you to exit positions as attention wanes, often preceding significant price corrections.
                        </p>
                      </div>
                      </div>
                    </div>
                  </div>

                  <div className="group relative bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-2 border-pink-500/40 rounded-xl p-6 hover:border-pink-500/60 transition-all hover:shadow-lg hover:shadow-pink-500/20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
                      <h3 className="text-pink-400 font-bold text-xl">⚙️ Technical Architecture</h3>
                    </div>
                    <p className="text-white/80 mb-4">
                      Utilizes Octoparse to perform large-scale, automated web scraping of unstructured data (posts, comments, articles) from key off-chain sources. This data is then processed by a separate Python machine learning application featuring Natural Language Processing (NLP) models to categorize, score, and visualize the prevailing market sentiment, tone, and topical trends associated with the coin.
                    </p>
                    <div className="mt-4 pt-4 border-t border-pink-500/20">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-pink-400 font-semibold mb-1">Data Collection</p>
                          <p className="text-white/70">Octoparse • Web scraping • Multi-platform APIs</p>
                        </div>
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-pink-400 font-semibold mb-1">NLP Processing</p>
                          <p className="text-white/70">BERT/Transformer models • Sentiment analysis • Topic modeling</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Wallet Genesis Story Feature */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20">
                <div className="mb-8">
                  <div className="inline-block px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded-lg mb-4">
                    <span className="text-yellow-400 text-sm font-bold">GAMIFIED UTILITY</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                    Wallet "Genesis Story"
                  </h2>
                  <p className="text-white/80 text-lg">
                    A novel utility feature that transforms a cold, technical wallet address into a rich, gamified narrative, making blockchain interaction more engaging and providing a unique form of digital identity.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Utility & Personalization</h3>
                      </div>
                      <p className="text-white/80 mb-4">
                        Creates an instantly shareable, animated history of a generated or linked wallet. Transform your wallet address into a personal brand asset.
                      </p>
                    </div>
                  </div>

                  <div className="group relative bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all hover:shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        <h3 className="text-yellow-400 font-bold text-xl">Gamified Trophy/Report Card</h3>
                      </div>
                      <p className="text-white/80 mb-4">
                        Transforms raw transaction data into a personal brand asset:
                      </p>
                      <ul className="space-y-2 text-white/70 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span><span className="text-yellow-400 font-semibold">Virtual Trophies:</span> Awards for milestones like 'First DeFi Swap', 'Whale Hunter' for buying the dip, 'Diamond Hands' for long holds</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span><span className="text-yellow-400 font-semibold">Detailed Report Card:</span> Highlights key metrics like win-rate, most profitable trades, average holding period</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <span><span className="text-yellow-400 font-semibold">Social Sharing:</span> Perfect for community status and showcasing your trading history</span>
                      </li>
                      </ul>
                    </div>
                  </div>

                  <div className="group relative bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-2 border-cyan-500/40 rounded-xl p-6 hover:border-cyan-500/60 transition-all hover:shadow-lg hover:shadow-cyan-500/20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                      <h3 className="text-cyan-400 font-bold text-xl">⚙️ Technical Architecture</h3>
                    </div>
                    <p className="text-white/80 mb-4">
                      Relies on QuickNode's API to efficiently fetch the complete, historical transaction ledger (including NFTs, DeFi interactions, and token balances) for the specified wallet address. The back-end Python machine learning app then analyzes, categorizes, and translates this complex on-chain data into the digestible, graphical 'Story' and 'Report Card' format.
                    </p>
                    <div className="mt-4 pt-4 border-t border-cyan-500/20">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-cyan-400 font-semibold mb-1">Data Source</p>
                          <p className="text-white/70">QuickNode API • Historical ledger • Multi-chain support</p>
                        </div>
                        <div className="bg-black/30 rounded p-2">
                          <p className="text-cyan-400 font-semibold mb-1">Processing</p>
                          <p className="text-white/70">Python ML pipeline • Data categorization • Visualization engine</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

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
          <div className="fixed inset-0 md:top-0 md:left-48 md:bottom-0 md:right-0 z-40 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/85 to-black/70 backdrop-blur-lg supports-[backdrop-filter]:backdrop-blur-lg"></div>
          </div>
        )}

        {/* Center Dashboard Button - Only shows when scrolled to bottom */}
        {showBottomButton && (
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-slide-up w-full max-w-xs sm:max-w-md px-4 sm:px-0">
            <Link
              href="/boss-tools/dashboard"
              className="inline-flex items-center justify-center gap-2 sm:gap-4 px-6 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl hover:bg-gradient-to-r hover:from-yellow-500/30 hover:to-yellow-600/30 transition-all duration-300 text-yellow-400 font-bold text-base sm:text-xl shadow-lg hover:shadow-yellow-500/50 backdrop-blur-sm w-full text-center"
            >
              View Mock Dashboard
            </Link>
          </div>
        )}
      </main>
    </>
  );
}

