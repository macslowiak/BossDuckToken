'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import ScrollSection from '@/components/ScrollSection';
import Image from 'next/image';
import InfoTooltip from '@/components/InfoTooltip';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function VotingPage() {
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
                Quack Polls
              </h1>
              <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-3xl mx-auto">
                Empower your community with transparent, secure voting. Create proposals, cast votes, and make decisions together - all recorded on the blockchain for complete transparency.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mt-8">
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Blockchain Verified</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Transparent Polls</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Multiple Methods</span>
                </div>
                <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg px-6 py-3">
                  <span className="text-yellow-400 font-semibold">Community Governance</span>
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

        {/* Voting Pool Creation Configuration */}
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
                          Setting Up Your Quack Poll
                        </h2>
                      </div>
                      <p className="text-white/80 mb-8 text-lg">
                        When creating a Quack Poll, the token creator sets up the rules that determine who can vote and how votes are counted. These settings are stored securely on the blockchain:
                      </p>
                      
                      <div className="space-y-6">
                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Minimum Tokens</h3>
                          <p className="text-white/80">
                            The minimum number of tokens you need to hold in your wallet to be able to submit proposals or vote on them.
                          </p>
                        </div>

                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Holding Requirement (Hodl)</h3>
                          <p className="text-white/80">
                            Optional rule that requires you to have held your tokens for a certain period (like 3 months) before you can vote. This helps ensure long-term community members have a say.
                          </p>
                        </div>

                        <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/60 transition-all">
                          <h3 className="text-yellow-400 font-bold text-xl mb-3">Vote Counting Method</h3>
                          <p className="text-white/80">
                            Choose how your voting power is calculated. Different methods count your tokens differently - see the options below to pick what works best for your community.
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
                                      To store voting data on the Solana blockchain, you need to make a one-time SOL deposit. The amount depends on how much data needs to be stored.
                                    </p>
                                  </div>
                                  <div className="border-l-4 border-yellow-400/50 pl-4">
                                    <p className="text-yellow-400 font-bold text-lg mb-2">2. Permanent Storage</p>
                                    <p className="text-white/90 leading-relaxed">
                                      This deposit ensures your voting data is stored permanently on the blockchain without any ongoing monthly fees or charges.
                                    </p>
                                  </div>
                                  <div className="border-l-4 border-yellow-400/50 pl-4">
                                    <p className="text-yellow-400 font-bold text-lg mb-2">3. Fully Refundable</p>
                                    <p className="text-white/90 leading-relaxed">
                                      The best part - when you close or delete the Quack Poll, your entire SOL deposit is automatically returned to your wallet. You get every SOL back!
                                    </p>
                                  </div>
                                </div>
                              }
                            />
                          </div>
                          <h3 className="text-yellow-400 font-bold text-xl mb-3 pr-8">SOL Fee</h3>
                          <p className="text-white/80">
                            Creating a Quack Poll requires a <span className="text-yellow-400 font-semibold">1.5 SOL – 3 SOL deposit</span> to store the voting data on the blockchain. Don't worry - this deposit is fully refunded when the Quack Poll is closed or deleted.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right side - Image (partially outside block) */}
                    <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-[25%] z-20 w-[500px] h-auto">
                      <div className="relative w-full h-full image-float image-glow group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 via-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/5 group-hover:via-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-3xl transition-all duration-500"></div>
                        <Image
                          src="/images/other/voting/Pooler.png"
                          alt="Voting Pool Creation"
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
                          src="/images/other/voting/Pooler.png"
                          alt="Voting Pool Creation"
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

        {/* Vote Counting Methods */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20 overflow-x-visible">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 overflow-visible">
                <div className="flex items-center gap-3 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                    How Your Vote Counts
                  </h2>
                </div>
                <p className="text-white/80 mb-8 text-lg">
                  When setting up a Quack Poll, the creator chooses one method to determine how much voting power each token holder has. Here are your options:
                </p>

                <div className="grid md:grid-cols-1 gap-8 lg:gap-12">
                  {/* Dynamic Voting - Image on left */}
                  <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-8 lg:p-10 hover:border-yellow-500/60 transition-all relative overflow-hidden">
                    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                      {/* Image on left - inside component */}
                      <div className="flex-shrink-0 w-48 h-48 lg:w-64 lg:h-64 relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-2xl transition-all duration-500"></div>
                        <Image
                          src="/images/other/voting/Speed.png"
                          alt="Dynamic Voting"
                          width={300}
                          height={300}
                          className="w-full h-full object-contain relative z-10 image-float transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      {/* Content - aligned to left */}
                      <div className="flex-1 lg:text-left">
                        <h3 className="text-yellow-400 font-bold text-2xl lg:text-3xl mb-5">Dynamic Voting</h3>
                        <p className="text-white/80 mb-4 text-base lg:text-lg">
                          <span className="text-yellow-400 font-semibold">How it works:</span>
                        </p>
                        <p className="text-white/80 text-base lg:text-lg leading-relaxed">
                          Your voting power equals the number of tokens in your wallet when you vote <span className="text-yellow-400 font-semibold">AND</span> when voting ends. You must keep your tokens throughout the entire voting period - if you sell or transfer them, your vote may be invalidated.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Snapshot - Image on right */}
                  <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-8 lg:p-10 hover:border-yellow-500/60 transition-all relative overflow-hidden">
                    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                      {/* Content - aligned to left */}
                      <div className="flex-1 lg:text-left">
                        <h3 className="text-yellow-400 font-bold text-2xl lg:text-3xl mb-5">Snapshot</h3>
                        <p className="text-white/80 mb-4 text-base lg:text-lg">
                          <span className="text-yellow-400 font-semibold">How it works:</span>
                        </p>
                        <p className="text-white/80 text-base lg:text-lg leading-relaxed">
                          A "snapshot" of everyone's token balances is taken at a specific time before voting starts (like one week before). Your voting power is locked in based on how many tokens you had at that moment, so you can freely trade your tokens during voting without affecting your vote.
                        </p>
                      </div>
                      {/* Image on right - inside component */}
                      <div className="flex-shrink-0 w-48 h-48 lg:w-64 lg:h-64 relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-2xl transition-all duration-500"></div>
                        <Image
                          src="/images/other/voting/Photograph.png"
                          alt="Snapshot"
                          width={300}
                          height={300}
                          className="w-full h-full object-contain relative z-10 image-float transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Weighted Average - Image on left */}
                  <div className="bg-black/50 border border-yellow-500/30 rounded-xl p-8 lg:p-10 hover:border-yellow-500/60 transition-all relative overflow-hidden">
                    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                      {/* Image on left - inside component */}
                      <div className="flex-shrink-0 w-48 h-48 lg:w-64 lg:h-64 relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-2xl transition-all duration-500"></div>
                        <Image
                          src="/images/other/voting/Weighter.png"
                          alt="Weighted Average"
                          width={300}
                          height={300}
                          className="w-full h-full object-contain relative z-10 image-float transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      {/* Content - aligned to left */}
                      <div className="flex-1 lg:text-left">
                        <h3 className="text-yellow-400 font-bold text-2xl lg:text-3xl mb-5">Weighted Average</h3>
                        <p className="text-white/80 mb-4 text-base lg:text-lg">
                          <span className="text-yellow-400 font-semibold">How it works:</span>
                        </p>
                        <p className="text-white/80 text-base lg:text-lg leading-relaxed">
                            Your voting power is calculated based on your average token balance over a set period (like the 30 days before voting starts). This rewards consistent holders - the longer you've held tokens, the more your vote counts.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollSection>
          </div>
        </section>

        {/* Phased Voting Process */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-10 md:py-20 overflow-x-visible">
          <div className="max-w-6xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-2 border-yellow-500/40 rounded-2xl p-8 md:p-12 shadow-2xl shadow-yellow-500/20 relative overflow-visible">
                {/* Image on left - positioned at middle of left border */}
                <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 -translate-x-[35%] z-20 w-64 h-64 xl:w-80 xl:h-80 2xl:w-96 2xl:h-96">
                  <div className="relative w-full h-full image-float image-glow group">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 via-yellow-500/0 to-yellow-500/0 group-hover:from-yellow-500/5 group-hover:via-yellow-500/10 group-hover:to-yellow-500/5 rounded-full blur-3xl transition-all duration-500"></div>
                    <Image
                      src="/images/other/voting/Lego.png"
                      alt="Phased Voting Process"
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
                  <div className="relative w-40 h-40 image-float image-glow">
                    <Image
                      src="/images/other/voting/Lego.png"
                      alt="Phased Voting Process"
                      width={300}
                      height={300}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-yellow-400">
                    How Voting Works: Step by Step
                  </h2>
                </div>

                <div className="space-y-8 lg:ml-24 xl:ml-32 2xl:ml-40">
                  {/* Phase 1 */}
                  <div className="relative group">
                    <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500/50 via-yellow-500/30 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="bg-gradient-to-br from-black/60 via-black/50 to-black/60 border-2 border-yellow-500/30 rounded-2xl p-6 lg:p-8 hover:border-yellow-500/60 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 border-2 border-yellow-500/50 flex items-center justify-center">
                          <span className="text-2xl font-bold text-yellow-400">1</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Submit Your Proposal</h3>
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
                              <span className="text-yellow-400 font-semibold">Create a proposal:</span> If you meet the minimum token requirement, you can submit a proposal for the community to vote on.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Automatic verification:</span> BossDuck's system checks that your proposal is valid and properly formatted.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Proposal goes live:</span> Once verified, your proposal is recorded on the blockchain and becomes available for voting, with all the rules (like minimum votes needed) saved.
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
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Cast Your Vote</h3>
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
                              <span className="text-yellow-400 font-semibold">Vote on proposals:</span> You can vote YES or NO on any active proposal.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed mb-3">
                              <span className="text-yellow-400 font-semibold">Eligibility check:</span> Before your vote is counted, BossDuck's system verifies:
                            </p>
                            <div className="ml-4 space-y-2 pl-4 border-l-2 border-yellow-500/20">
                              <div className="flex items-start gap-2">
                                <span className="text-yellow-400/60 mt-1.5">▸</span>
                                <p className="text-white/80 text-sm">
                                  <span className="text-yellow-400/90 font-semibold">You have enough tokens:</span> You meet the minimum token requirement based on the chosen counting method.
                                </p>
                              </div>
                              <div className="flex items-start gap-2">
                                <span className="text-yellow-400/60 mt-1.5">▸</span>
                                <p className="text-white/80 text-sm">
                                  <span className="text-yellow-400/90 font-semibold">You've held tokens long enough:</span> If there's a holding requirement, you've held your tokens since the required date.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Vote is recorded:</span> Once verified, your vote is permanently recorded on the blockchain for everyone to see.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Your voting power:</span> Your vote counts based on how many tokens you have, calculated using the method chosen when the pool was created.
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
                          <h3 className="text-2xl lg:text-3xl font-bold text-yellow-400 mb-2">Results & Execution</h3>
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
                              <span className="text-yellow-400 font-semibold">Voting period ends:</span> Once the voting deadline is reached, no more votes can be cast.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Final count:</span> BossDuck's system calculates the final results using the chosen counting method, checking if enough people voted (quorum) and which side won (majority).
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mt-0.5">
                            <span className="text-yellow-400 text-xs font-bold">✓</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-white/90 text-base leading-relaxed">
                              <span className="text-yellow-400 font-semibold">Proposal executes:</span> If the proposal passes (meets quorum and gets majority support), it's automatically executed on the blockchain, and any rewards or actions defined in the proposal are carried out.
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
                {/* Image on right top corner - positioned outside */}
                <div className="hidden lg:block absolute right-0 top-0 translate-x-[30%] -translate-y-[35%] z-20 w-56 h-56 xl:w-72 xl:h-72 2xl:w-80 2xl:h-80">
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
                  The cost of creating a Quack Poll can be paid in <span className="text-yellow-400 font-semibold">$BDUCK</span> or <span className="text-yellow-400 font-semibold">$SOL</span>, and is distributed as follows:
                </p>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 transition-all">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">20%</div>
                    <div className="text-white/90 font-semibold text-lg">Development</div>
                    <div className="text-white/70 text-sm mt-2">Funds ongoing development and improvements</div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 transition-all">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">40%</div>
                    <div className="text-white/90 font-semibold text-lg">Infrastructure</div>
                    <div className="text-white/70 text-sm mt-2">Covers the costly infrastructure requirements</div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500/50 rounded-xl p-6 text-center hover:border-yellow-500/80 transition-all">
                    <div className="text-5xl font-bold text-yellow-400 mb-2">40%</div>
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
              href="/voting/example"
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

