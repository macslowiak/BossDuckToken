'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSection from '@/components/HeroSection';
import TokenInfoCard from '@/components/TokenInfoCard';
import Roadmap from '@/components/Roadmap';
import TechnologyStack from '@/components/TechnologyStack';
import InfoCards from '@/components/InfoCards';
import ScrollSection from '@/components/ScrollSection';
import ParallaxBackground from '@/components/ParallaxBackground';
import { useConfig } from '@/contexts/ConfigContext';

export default function Home() {
  const { config } = useConfig();
  const { publicKey, connected } = useWallet();
  const [tokenAddress, setTokenAddress] = useState<string>('');
  
  // Transform to match expected format for compatibility
  const tokenConfig = config ? { config_data: config } : null;

  useEffect(() => {
    // Set token address from config
    if (config?.tokenAddress) {
      setTokenAddress(config.tokenAddress);
    }
  }, [config]);

  // SiteGate component in layout.tsx now handles the coming soon page check globally
  // This page will only render when siteEnabled is true

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Token Info Bar - Above Hero Section */}
        <section className="relative z-10 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-6">
            <TokenInfoCard tokenConfig={tokenConfig} />
          </div>
        </section>

        {/* Hero Section */}
        <section className="relative z-10 py-12 md:py-20 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <ScrollSection direction="fade" delay={0}>
              <HeroSection tokenConfig={tokenConfig} tokenMintAddress={tokenAddress} />
            </ScrollSection>
          </div>
        </section>

        {/* Roadmap Section */}
        <section className="relative z-10 py-12 md:py-20 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <ScrollSection direction="up" delay={0}>
              <Roadmap />
            </ScrollSection>
          </div>
        </section>

        {/* Technology Stack Section */}
        <section className="relative z-10 py-12 md:py-20 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <ScrollSection direction="up" delay={0}>
              <TechnologyStack />
            </ScrollSection>
          </div>
        </section>

        {/* Additional Info Section */}
        <section className="relative z-10 py-12 md:py-20 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <ScrollSection direction="up" delay={0}>
              <InfoCards tokenConfig={tokenConfig} />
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
      </main>
    </>
  );
}