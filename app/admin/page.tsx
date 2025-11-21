'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ParallaxBackground from '@/components/ParallaxBackground';
import AdminPanel from '@/components/AdminPanel';
import ScrollSection from '@/components/ScrollSection';

export default function AdminPage() {
  const { publicKey, connected } = useWallet();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only check admin status if wallet is connected
    if (connected && publicKey) {
      checkAdminStatus();
    } else {
      // Not connected - set loading to false so we can show the connect message
      setLoading(false);
      setIsAdmin(false);
    }
  }, [connected, publicKey, router]);

  const checkAdminStatus = async () => {
    if (!publicKey) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/admin/check?walletAddress=${encodeURIComponent(publicKey.toString())}`);
      if (response.ok) {
        const data = await response.json();
        const authorized = data.isAdmin === true;
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while checking
  if (loading || (connected && publicKey && isAdmin === null)) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-white/80">Verifying admin access...</p>
          </div>
        </main>
      </>
    );
  }

  // If not connected, show message to connect wallet
  if (!connected || !publicKey) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden flex items-center justify-center">
          <ParallaxBackground />
          <div className="text-center max-w-md mx-auto px-6 relative z-10">
            <div className="bg-yellow-500/10 border-2 border-yellow-500/50 rounded-xl p-8 shadow-2xl">
              <div className="mb-6">
                <svg className="w-20 h-20 text-yellow-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h2 className="text-3xl font-bold text-yellow-400 mb-3">Wallet Not Connected</h2>
                <p className="text-white/90 text-lg mb-2">
                  Please connect your wallet to access the admin panel.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-all duration-300 font-bold text-base shadow-lg hover:shadow-yellow-500/50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Return to Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // If not admin, show access denied message
  if (isAdmin === false && connected && publicKey) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden flex items-center justify-center">
          <ParallaxBackground />
          <div className="text-center max-w-md mx-auto px-6 relative z-10">
            <div className="bg-red-500/10 border-2 border-red-500/50 rounded-xl p-8 shadow-2xl">
              <div className="mb-6">
                <svg className="w-20 h-20 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h2 className="text-3xl font-bold text-red-400 mb-3">Access Denied</h2>
                <p className="text-white/90 text-lg mb-2">
                  This wallet does not have admin privileges.
                </p>
                <p className="text-white/70 text-sm mb-6">
                  Only authorized admin wallets can access the admin panel.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-all duration-300 font-bold text-base shadow-lg hover:shadow-yellow-500/50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Return to Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        {/* Admin Panel Section */}
        <section className="min-h-screen flex items-center justify-center relative z-10 py-20">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <ScrollSection direction="up" delay={0}>
              <AdminPanel walletAddress={publicKey.toString()} />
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

