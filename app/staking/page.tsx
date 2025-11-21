'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import Image from 'next/image';
import InfoTooltip from '@/components/InfoTooltip';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StakingPage() {
  const [showBottomButton, setShowBottomButton] = useState(false);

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

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Hero Section with Coming Soon Badge */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20">
          <div className="max-w-6xl mx-auto px-6 text-center">
            <ScrollSection direction="fade" delay={0}>
              <div className="mb-8">
                <span className="inline-block px-6 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-full text-yellow-400 font-bold text-lg mb-6 animate-pulse">
                  Coming Soon
                </span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 bg-clip-text text-transparent animate-gradient">
                Duck Bank
              </h1>
              <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-3xl mx-auto">
                Flexible staking for your community. Create Duck Bank pools with or without token locks, earn rewards, and grow together - choose the approach that works best for your token.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mt-8">
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Flexible Token Locks</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Community Driven</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">On-Chain Security</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Automatic Rewards</span>
                </div>
              </div>

              {/* Info Text */}
              <div className="max-w-2xl mx-auto mt-8">
                <div className="bg-gradient-to-r from-yellow-500/20 via-purple-500/20 to-blue-500/20 border-2 border-yellow-400/60 rounded-xl p-6 backdrop-blur-sm shadow-lg shadow-yellow-500/20 relative overflow-hidden">
                  {/* Animated background glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 via-purple-500/10 to-blue-500/10 animate-shimmer"></div>
                  
                  {/* Content */}
                  <div className="relative z-10">
                    <p className="text-white text-center leading-relaxed text-lg font-medium">
                      <span className="text-yellow-400 font-bold text-xl">To see the mock example:</span> 
                      <span className="block mt-2 text-white/90">Read all the details below or scroll to the bottom of the page.</span>
                    </p>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Staking Pool Creation Configuration - Interactive */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="relative overflow-visible">
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 relative z-10 overflow-visible">
                  <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 relative">
                    {/* Left side - Content */}
                    <div className="flex-1 lg:max-w-[55%] z-10">
                      <div className="mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                          Setting Up Your Duck Bank Pool
                        </h2>
                      </div>
                      <p className="text-white/80 mb-8 text-lg">
                        When creating a Duck Bank pool, you set up the rules that determine how staking works and how rewards are distributed. These settings are stored securely on the blockchain:
                      </p>
                      
                      <div className="space-y-6">
                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Maximum Staking Seats</h3>
                          <p className="text-white/80">
                            The maximum number of participants who can join your Duck Bank pool. You set this limit to help manage the pool size and ensure fair distribution of rewards among all stakers.
                          </p>
                        </div>

                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Token Holding Requirement</h3>
                          <p className="text-white/80 mb-4">
                            Choose whether stakers need to lock their tokens or can stake without locking. This determines how participants interact with your Duck Bank pool:
                          </p>
                          <div className="space-y-3">
                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                              <p className="text-yellow-400 font-semibold mb-1">With Token Lock:</p>
                              <p className="text-white/90 text-sm">Stakers must send their tokens to the staking program's vault, where they remain locked until the staking period ends.</p>
                            </div>
                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                              <p className="text-yellow-400 font-semibold mb-1">Without Token Lock:</p>
                              <p className="text-white/90 text-sm">Stakers can participate without locking tokens. The system monitors their wallet balances off-chain, and if they sell or transfer tokens, they're automatically removed from staking.</p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Staking Amount</h3>
                          <p className="text-white/80">
                            The total amount of tokens you'll contribute to the rewards pool. These tokens will be distributed to stakers based on their participation and how long they've been staking. You decide how much you want to reward your community.
                          </p>
                        </div>

                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all relative">
                          <div className="absolute top-4 right-4">
                            <InfoTooltip
                              position="top"
                              content={
                                <div className="space-y-4">
                                  <div className="border-l-4 border-yellow-400/50 pl-4">
                                    <p className="text-yellow-400 font-bold text-lg mb-2">1. One-Time Deposit</p>
                                    <p className="text-white/90 leading-relaxed">
                                      To store staking data on the Solana blockchain, you need to make a one-time SOL deposit. The amount depends on how much data needs to be stored.
                                    </p>
                                  </div>
                                  <div className="border-l-4 border-yellow-400/50 pl-4">
                                    <p className="text-yellow-400 font-bold text-lg mb-2">2. Permanent Storage</p>
                                    <p className="text-white/90 leading-relaxed">
                                      This deposit ensures your staking data is stored permanently on the blockchain without any ongoing monthly fees or charges.
                                    </p>
                                  </div>
                                  <div className="border-l-4 border-yellow-400/50 pl-4">
                                    <p className="text-yellow-400 font-bold text-lg mb-2">3. Fully Refundable</p>
                                    <p className="text-white/90 leading-relaxed">
                                      The best part - when you close or delete the Duck Bank pool, your entire SOL deposit is automatically returned to your wallet. You get every SOL back!
                                    </p>
                                  </div>
                                </div>
                              }
                            />
                          </div>
                          <h3 className="text-yellow-400 font-bold text-xl mb-3 pr-8">SOL Fee</h3>
                          <p className="text-white/80">
                            Creating a Duck Bank pool requires a <span className="text-yellow-400 font-semibold">1.5 SOL – 3 SOL deposit</span> to store the staking program on the blockchain. Don't worry - this deposit is fully refunded when you close or delete the Duck Bank pool.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right side - Image */}
                    <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-[25%] z-20 w-[500px] h-auto">
                      <div className="relative w-full h-full image-float image-glow group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 via-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/5 group-hover:via-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-3xl transition-all duration-500"></div>
                        <Image
                          src="/images/other/staking/Counting_Cash.png"
                          alt="Staking Pool Creation"
                          width={600}
                          height={600}
                          className="w-full h-auto object-contain relative z-10 transition-transform duration-500 group-hover:scale-105"
                          priority
                          unoptimized
                        />
                      </div>
                    </div>

                    {/* Mobile/Tablet - Image centered below content */}
                    <div className="lg:hidden w-full flex justify-center mt-4">
                      <div className="relative w-full max-w-md image-float image-glow">
                        <Image
                          src="/images/other/staking/Counting_Cash.png"
                          alt="Staking Pool Creation"
                          width={600}
                          height={600}
                          className="w-full h-auto object-contain"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Staking Modes - Interactive Selection */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 overflow-visible">
                <div className="flex items-center gap-3 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                    How Your Duck Bank Pool Works
                  </h2>
                </div>
                <p className="text-white/80 mb-8 text-lg">
                  When setting up your Duck Bank pool, you choose one mode that determines how participants stake their tokens. Here are your options:
                </p>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  {/* With Token Lock */}
                  <div className="bg-black/50 border-2 border-yellow-500/30 rounded-xl p-8 hover:border-yellow-500/60 transition-all">
                    <h3 className="text-yellow-400 font-bold text-2xl mb-4">With Token Lock</h3>
                    <p className="text-white/80 mb-6">
                      When you choose this mode, participants must lock their tokens in your staking program's vault during the staking period.
                    </p>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          Participants send their tokens to your Staking Program's PDA Vault on-chain
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          Their tokens remain locked until the staking period ends
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          Rewards are distributed automatically to their wallets at the end of the period
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Without Token Lock */}
                  <div className="bg-black/50 border-2 border-yellow-500/30 rounded-xl p-8 hover:border-yellow-500/60 transition-all">
                    <h3 className="text-yellow-400 font-bold text-2xl mb-4">Without Token Lock</h3>
                    <p className="text-white/80 mb-6">
                      When you choose this mode, participants can stake without locking tokens - perfect for community engagement and flexibility!
                    </p>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          Participants can trade their tokens freely while staking
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          BossDuck's monitoring system tracks their wallet balances continuously
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-yellow-400 mt-1">▸</span>
                        <p className="text-white/90 text-sm">
                          If they sell or transfer tokens, they're automatically removed from staking
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* How Staking Works */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-10 md:py-20 overflow-x-visible">
          <div className="max-w-6xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 relative overflow-visible">
                {/* Hat image on top border */}
                <div className="hidden lg:block absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[40%] z-20 w-56 h-56 xl:w-72 xl:h-72 2xl:w-80 2xl:h-80">
                  <div className="relative w-full h-full image-float image-glow group">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 via-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/5 group-hover:via-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-3xl transition-all duration-500"></div>
                    <Image
                      src="/images/other/staking/hat.png"
                      alt="Staking Hat"
                      width={400}
                      height={400}
                      className="w-full h-auto object-contain relative z-10 transition-transform duration-500 group-hover:scale-105"
                      priority
                      unoptimized
                    />
                  </div>
                </div>

                {/* Mobile/Tablet - Hat image centered above content */}
                <div className="lg:hidden w-full flex justify-center mb-6">
                  <div className="relative w-40 h-40 image-float image-glow">
                    <Image
                      src="/images/other/staking/hat.png"
                      alt="Staking Hat"
                      width={300}
                      height={300}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                    How Staking Works: Step by Step
                  </h2>
                </div>
                <p className="text-white/80 mb-8 text-lg">
                  Here's what happens when someone participates in your staking pool:
                </p>

                <div className="space-y-6">
                  {/* Phase 1 */}
                  <div className="relative group">
                    <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500/50 via-yellow-500/30 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="bg-gradient-to-br from-black/60 via-black/50 to-black/60 border-2 border-yellow-500/30 rounded-2xl p-6 lg:p-8 hover:border-yellow-500/60 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border-2 border-yellow-500/50 flex items-center justify-center">
                          <span className="text-2xl font-bold text-yellow-400">1</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Participant Stakes</h3>
                          <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                            <span className="text-xs font-semibold text-yellow-400/80 uppercase tracking-wider">Phase 1</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4 pl-0 md:pl-20">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Participant stakes tokens:</span> If you've set up token locking, they send their tokens to your Staking Program's PDA Vault. If you've chosen no-lock mode, they simply register for staking.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">On-chain registration:</span> Upon successful transaction, your program emits a log (Event in Anchor) confirming the stake, which is permanently recorded on the blockchain.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Backend tracking:</span> BossDuck's off-chain monitoring system (blockchain listener) captures this event and adds the participant to the staking pool's database as an active staker, tracking their staking duration.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phase 2 */}
                  <div className="relative group">
                    <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500/50 via-yellow-500/30 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="bg-gradient-to-br from-black/60 via-black/50 to-black/60 border-2 border-yellow-500/30 rounded-2xl p-6 lg:p-8 hover:border-yellow-500/60 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border-2 border-yellow-500/50 flex items-center justify-center">
                          <span className="text-2xl font-bold text-yellow-400">2</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Monitoring & Removal</h3>
                          <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                            <span className="text-xs font-semibold text-yellow-400/80 uppercase tracking-wider">Phase 2</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4 pl-0 md:pl-20">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Continuous monitoring:</span> BossDuck's monitoring system continuously monitors all transactions related to your token, tracking wallet balances and token movements.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed mb-3">
                              <span className="text-yellow-400 font-semibold">Token movement detection:</span> If the monitoring system detects that tokens have left a participant's wallet (the key that initiated the stake), it automatically treats this as an unstake or break of the staking agreement.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Database update:</span> The system automatically removes this participant from the database of active stakers or flags their stake as inactive, ensuring only eligible participants receive rewards.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phase 3 */}
                  <div className="relative group">
                    <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500/50 via-yellow-500/30 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="bg-gradient-to-br from-black/60 via-black/50 to-black/60 border-2 border-yellow-500/30 rounded-2xl p-6 lg:p-8 hover:border-yellow-500/60 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border-2 border-yellow-500/50 flex items-center justify-center">
                          <span className="text-2xl font-bold text-yellow-400">3</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Reward Distribution</h3>
                          <div className="inline-block px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                            <span className="text-xs font-semibold text-yellow-400/80 uppercase tracking-wider">Phase 3</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4 pl-0 md:pl-20">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Period end detection:</span> When your staking period ends, BossDuck's system calculates the exact reward for each participant based on their staking duration recorded in the database.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Transaction building:</span> BossDuck's system builds an Instruction for your Solana program, containing each participant's public key and their exact reward amount based on their contribution.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">On-chain payout:</span> The transaction is signed by BossDuck's service key and sent to the blockchain. Your Solana program verifies the signature and executes a token::transfer from your rewards pool (PDA Vault) to each participant's wallet automatically.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Cost Information */}
        <section className="flex items-center justify-center relative z-10 pt-2 pb-10 md:pt-8 md:pb-20 overflow-x-visible">
          <div className="max-w-6xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 relative overflow-visible">
                {/* Image on right top corner */}
                <div className="hidden lg:block absolute right-0 top-0 translate-x-[30%] -translate-y-[35%] z-20 w-56 h-56 xl:w-72 xl:h-72">
                  <div className="relative w-full h-full image-float image-glow group">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 via-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/5 group-hover:via-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-3xl transition-all duration-500"></div>
                    <Image
                      src="/images/other/voting/Payments.png"
                      alt="Additional Cost Information"
                      width={400}
                      height={400}
                      className="w-full h-auto object-contain relative z-10 transition-transform duration-500 group-hover:scale-105"
                      priority
                      unoptimized
                    />
                  </div>
                </div>

                {/* Mobile/Tablet - Image centered above content */}
                <div className="lg:hidden w-full flex justify-center mb-6">
                  <div className="relative w-48 h-48 image-float image-glow">
                    <Image
                      src="/images/other/voting/Payments.png"
                      alt="Additional Cost Information"
                      width={400}
                      height={400}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                    Additional Cost Information
                  </h2>
                </div>
                <p className="text-white/80 mb-8 text-lg">
                  The cost of creating a staking pool can be paid in <span className="text-yellow-400 font-semibold">$BossDuck</span> or <span className="text-yellow-400 font-semibold">$SOL</span>, and is distributed as follows:
                </p>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 hover:scale-105 transition-all cursor-pointer">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">30%</div>
                    <div className="text-white/90 font-semibold text-lg">Development</div>
                    <div className="text-white/70 text-sm mt-2">Funds ongoing development and improvements</div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 hover:scale-105 transition-all cursor-pointer">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">40%</div>
                    <div className="text-white/90 font-semibold text-lg">Infrastructure</div>
                    <div className="text-white/70 text-sm mt-2">Covers the costly infrastructure requirements</div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 hover:scale-105 transition-all cursor-pointer">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">30%</div>
                    <div className="text-white/90 font-semibold text-lg">Liquidity Pool</div>
                    <div className="text-white/70 text-sm mt-2">Contributes to token liquidity and stability</div>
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

        {/* Center Example Button - Only shows when scrolled to bottom */}
        {showBottomButton && (
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-slide-up w-full max-w-xs sm:max-w-md px-4 sm:px-0">
            <Link
              href="/staking/example"
              className="inline-flex items-center justify-center gap-2 sm:gap-4 px-6 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl hover:bg-gradient-to-r hover:from-yellow-500/30 hover:to-yellow-600/30 transition-all duration-300 text-yellow-400 font-bold text-base sm:text-xl shadow-lg hover:shadow-yellow-500/50 backdrop-blur-sm w-full text-center"
            >
              View Mock Example
            </Link>
          </div>
        )}
      </main>
    </>
  );
}

