'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollSection from '@/components/ScrollSection';
import ParallaxBackground from '@/components/ParallaxBackground';
import ProtectedFeature from '@/components/ProtectedFeature';
import { Feature } from '@/lib/feature-access';
import { useFeatureAccess } from '@/hooks/useFeatureAccess';
import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
import { useConnection } from '@solana/wallet-adapter-react';
import { useConfig } from '@/contexts/ConfigContext';

// Dynamically import WalletMultiButton with SSR disabled
const WalletMultiButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

interface TokenAccount {
  mint: string;
  accountAddress: string;
  balance: number;
  decimals: number;
  rawAmount: string;
  programId?: string; // Track which program (SPL Token or Token-2022)
}

// SPL Token Program ID
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
// Token-2022 Program ID
const TOKEN_2022_PROGRAM_ID = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb');

// Burn instruction discriminator (from instruction.rs: Burn = 8)
const BURN_INSTRUCTION_DISCRIMINATOR = 8;

export default function QuackBurnPage() {
  const { publicKey, connected, signTransaction } = useWallet();
  const { connection } = useConnection();
  const { isLoggedIn } = useFeatureAccess();
  const { config, loading: configLoading } = useConfig();
  const router = useRouter();
  const [tokens, setTokens] = useState<TokenAccount[]>([]);
  const [selectedToken, setSelectedToken] = useState<TokenAccount | null>(null);
  const [burnAmount, setBurnAmount] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [burning, setBurning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Burn history state
  const [burnHistory, setBurnHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyFilterWallet, setHistoryFilterWallet] = useState('');
  const [historyFilterToken, setHistoryFilterToken] = useState('');
  const [sortColumn, setSortColumn] = useState<'date' | 'amount' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Check if burn is enabled and user has minimum tokens
  const burnEnabled = config?.burnEnabled === 'true'; // Must be explicitly 'true'
  const minTokensToBurn = config?.minTokensToBurn ? parseInt(config.minTokensToBurn) : 100000;
  // Check if user has any token with minimum balance (using first token fetch data)
  // If minTokensToBurn is 0, allow access without token requirement
  const userHasMinTokens = minTokensToBurn === 0 ? true : tokens.some(token => token.balance >= minTokensToBurn);
  // For the selected token specifically
  const selectedTokenHasMinTokens = minTokensToBurn === 0 ? true : (selectedToken ? selectedToken.balance >= minTokensToBurn : false);
  const canBurn = burnEnabled && userHasMinTokens && selectedTokenHasMinTokens && isLoggedIn;

  // Redirect to home if feature is disabled
  useEffect(() => {
    if (!configLoading && config) {
      if (config.burnEnabled !== 'true') {
        router.push('/');
      }
    } else if (!configLoading && !config) {
      // Config failed to load, redirect
      router.push('/');
    }
  }, [config, configLoading, router]);

  // Fetch token accounts
  useEffect(() => {
    const fetchTokens = async () => {
      if (!publicKey || !connected || !isLoggedIn) {
        setTokens([]);
        setSelectedToken(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/solana/token-accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            walletAddress: publicKey.toString(),
          }),
        });

        const data = await response.json();
        if (data.success && data.tokens) {
          setTokens(data.tokens);
          if (data.tokens.length > 0 && !selectedToken) {
            setSelectedToken(data.tokens[0]);
          }
        } else {
          setError(data.error || 'Failed to fetch token accounts');
          setTokens([]);
        }
      } catch (err: any) {
        console.error('Error fetching tokens:', err);
        setError('Failed to fetch token accounts. Please try again.');
        setTokens([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTokens();
  }, [publicKey, connected, isLoggedIn]);

  // Fetch burn history (only if user has minimum tokens)
  const fetchBurnHistory = async (page: number = 1, walletFilter?: string, tokenFilter?: string) => {
    // Don't fetch if user doesn't have minimum tokens
    if (!userHasMinTokens || !publicKey) {
      setBurnHistory([]);
      setHistoryTotalPages(0);
      setHistoryPage(1);
      return;
    }

    setHistoryLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        walletAddress: publicKey.toString(), // Required for validation
      });
      if (walletFilter) params.append('filterWalletAddress', walletFilter);
      if (tokenFilter) params.append('tokenMintAddress', tokenFilter);

      const response = await fetch(`/api/burn/history?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setBurnHistory(data.data);
        setHistoryTotalPages(data.pagination.totalPages);
        setHistoryPage(data.pagination.page);
        // Reset sorting when new data is fetched
        setSortColumn(null);
        setSortDirection('desc');
      }
    } catch (err) {
      console.error('Error fetching burn history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Load burn history on mount and when filters change (only if user has minimum tokens)
  useEffect(() => {
    if (userHasMinTokens && publicKey) {
      setHistoryPage(1); // Reset to page 1 when filters change
      fetchBurnHistory(1, historyFilterWallet || undefined, historyFilterToken || undefined);
    } else {
      setBurnHistory([]);
      setHistoryTotalPages(0);
      setHistoryPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyFilterWallet, historyFilterToken, userHasMinTokens, publicKey]);

  // Handle column sorting
  const handleSort = (column: 'date' | 'amount') => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column and default to descending
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  // Sort burn history based on selected column and direction
  const sortedBurnHistory = [...burnHistory].sort((a, b) => {
    if (!sortColumn) return 0;

    if (sortColumn === 'date') {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
    }

    if (sortColumn === 'amount') {
      const amountA = parseFloat(a.amount);
      const amountB = parseFloat(b.amount);
      return sortDirection === 'asc' ? amountA - amountB : amountB - amountA;
    }

    return 0;
  });

  // Refresh history after successful burn
  useEffect(() => {
    if (success) {
      fetchBurnHistory(historyPage, historyFilterWallet || undefined, historyFilterToken || undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  // Create burn instruction
  const createBurnInstruction = (
    account: PublicKey,
    mint: PublicKey,
    owner: PublicKey,
    amount: bigint,
    programId: PublicKey = TOKEN_PROGRAM_ID // Default to SPL Token, can be Token-2022
  ): TransactionInstruction => {
    // Burn instruction data structure:
    // - u8: instruction discriminator (8 for Burn)
    // - u64: amount (little-endian)
    const data = Buffer.alloc(9);
    data.writeUInt8(BURN_INSTRUCTION_DISCRIMINATOR, 0);
    
    // Write 64-bit amount in little-endian format
    // Manual implementation for browser compatibility
    let remaining = amount;
    for (let i = 0; i < 8; i++) {
      data.writeUInt8(Number(remaining & BigInt(0xFF)), 1 + i);
      remaining = remaining >> BigInt(8);
    }

    return new TransactionInstruction({
      keys: [
        { pubkey: account, isSigner: false, isWritable: true }, // Token account
        { pubkey: mint, isSigner: false, isWritable: true }, // Mint
        { pubkey: owner, isSigner: true, isWritable: false }, // Owner/authority
      ],
      programId: programId, // Use the correct program ID (SPL Token or Token-2022)
      data: data,
    });
  };

  // Handle burn
  const handleBurn = async () => {
    if (!publicKey || !selectedToken || !burnAmount || !signTransaction) {
      setError('Please select a token and enter an amount to burn.');
      return;
    }

    const amount = parseFloat(burnAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (amount > selectedToken.balance) {
      setError(`Amount exceeds balance. You have ${selectedToken.balance} tokens.`);
      return;
    }

    setBurning(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate with API first
      const validateResponse = await fetch('/api/solana/burn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: publicKey.toString(),
          tokenAccountAddress: selectedToken.accountAddress,
          mintAddress: selectedToken.mint,
          amount: amount,
        }),
      });

      const validateData = await validateResponse.json();
      if (!validateData.success) {
        throw new Error(validateData.error || 'Validation failed');
      }

      // Convert amount to raw amount (considering decimals)
      const rawAmount = BigInt(Math.floor(amount * Math.pow(10, selectedToken.decimals)));

      // Create public keys
      const tokenAccountPubkey = new PublicKey(selectedToken.accountAddress);
      const mintPubkey = new PublicKey(selectedToken.mint);
      const ownerPubkey = publicKey;

      // Determine which program to use (SPL Token or Token-2022)
      const isToken2022 = selectedToken.programId === TOKEN_2022_PROGRAM_ID.toString();
      const programId = isToken2022 ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;

      // Create burn instruction with correct program ID
      const burnInstruction = createBurnInstruction(
        tokenAccountPubkey,
        mintPubkey,
        ownerPubkey,
        rawAmount,
        programId
      );

      // Get recent blockhash from server (avoids 403 errors from public RPC)
      const blockhashResponse = await fetch('/api/solana/blockhash');
      if (!blockhashResponse.ok) {
        throw new Error('Failed to get recent blockhash. Please try again.');
      }
      const blockhashData = await blockhashResponse.json();
      if (!blockhashData.success) {
        throw new Error(blockhashData.error || 'Failed to get recent blockhash');
      }
      const { blockhash, lastValidBlockHeight } = blockhashData;

      // Create transaction
      const transaction = new Transaction({
        feePayer: ownerPubkey,
        blockhash: blockhash,
        lastValidBlockHeight: lastValidBlockHeight,
      });

      // Add burn instruction
      transaction.add(burnInstruction);

      // Sign transaction
      const signedTransaction = await signTransaction(transaction);

      // Send transaction through server (avoids 403 errors from public RPC)
      const sendResponse = await fetch('/api/solana/send-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signedTransaction: signedTransaction.serialize().toString('base64'),
        }),
      });

      if (!sendResponse.ok) {
        const sendError = await sendResponse.json();
        throw new Error(sendError.error || 'Failed to send transaction');
      }

      const sendData = await sendResponse.json();
      if (!sendData.success) {
        throw new Error(sendData.error || 'Failed to send transaction');
      }

      const signature = sendData.signature;

      // Save burn transaction to database
      try {
        const saveResponse = await fetch('/api/burn/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: signature,
            walletAddress: publicKey.toString(),
            tokenMintAddress: selectedToken.mint,
            amount: amount,
            rawAmount: rawAmount.toString(),
            decimals: selectedToken.decimals,
          }),
        });

        if (!saveResponse.ok) {
          // Silently fail - transaction was successful even if DB save fails
        }
      } catch (error) {
        // Silently fail - transaction was successful even if DB save fails
      }

      setSuccess(signature); // Store just the signature, we'll format it in the UI
      setBurnAmount('');
    } catch (err: any) {
      console.error('Burn error:', err);
      setError(err.message || 'Failed to burn tokens. Please try again.');
    } finally {
      setBurning(false);
    }
  };

  // Set max amount
  const setMaxAmount = () => {
    if (selectedToken) {
      setBurnAmount(selectedToken.balance.toString());
    }
  };

  // Don't render anything if feature is disabled or config is loading
  if (configLoading || !config || config.burnEnabled !== 'true') {
    return null; // Page will redirect via useEffect
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black relative pt-24 md:pt-0 md:ml-48 md:pl-0 overflow-x-hidden">
        <ParallaxBackground />

        <ProtectedFeature 
          feature={Feature.BURN_TOKENS}
          fallback={
            <section className="min-h-screen relative z-10 flex items-center justify-center py-20 px-4 md:px-6 mb-40 md:mb-0">
              <div className="max-w-md w-full">
                <div className="bg-yellow-500/10 border-2 border-yellow-400/50 rounded-2xl p-8 text-center backdrop-blur-sm shadow-2xl">
                  <div className="mb-6">
                    <svg className="w-16 h-16 text-yellow-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-3">Sign In Required</h2>
                    <p className="text-white/80 text-sm md:text-base mb-6">
                      Please connect your wallet and sign in to burn tokens.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <WalletMultiButton />
                  </div>
                </div>
              </div>
            </section>
          }
        >
          <section className="min-h-screen relative z-10 py-20 px-4 md:px-6">
            <div className="max-w-4xl mx-auto">
              <ScrollSection direction="fade" delay={0}>
                <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-8 md:p-12">
                  <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-yellow-400 mb-4">Quack Burn</h1>
                    <p className="text-white/80 text-sm md:text-base mb-6">
                      Permanently burn tokens from your wallet. This action cannot be undone.
                    </p>
                    
                    {/* How Burn Works Description */}
                    <div className="bg-yellow-500/10 border border-yellow-400/50 rounded-xl p-6 mb-6 text-left max-w-3xl mx-auto">
                      <h2 className="text-yellow-400 font-semibold text-lg mb-3">How Token Burning Works</h2>
                      <div className="space-y-3 text-white/80 text-sm md:text-base">
                        <p>
                          <strong className="text-yellow-400">Token burning</strong> is the process of permanently removing tokens from circulation by sending them to a burn address where they become unspendable and cannot be recovered.
                        </p>
                        <p>
                          When you burn tokens:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                          <li>The tokens are permanently removed from your wallet</li>
                          <li>The total supply of the token decreases</li>
                          <li>The transaction is recorded on the Solana blockchain</li>
                          <li>This action <strong className="text-yellow-400">cannot be undone</strong></li>
                        </ul>
                        <p className="mt-3">
                          Burning tokens can help reduce supply, potentially increasing the value of remaining tokens. Make sure you want to permanently remove these tokens before confirming the burn transaction.
                        </p>
                      </div>
                    </div>
                  </div>

                  {loading && (
                    <div className="text-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
                      <p className="text-white/60 mt-4">Loading your tokens...</p>
                    </div>
                  )}

                  {!loading && tokens.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-white/60">No tokens found in your wallet.</p>
                    </div>
                  )}

                  {!loading && tokens.length > 0 && (
                    <div className="space-y-6">
                      {/* Token Selection */}
                      <div>
                        <label className="block text-yellow-400 font-semibold mb-2 text-sm md:text-base">
                          Select Token to Burn
                        </label>
                        <select
                          value={selectedToken?.mint || ''}
                          onChange={(e) => {
                            const token = tokens.find(t => t.mint === e.target.value);
                            setSelectedToken(token || null);
                            setBurnAmount('');
                          }}
                          className="w-full bg-black/50 border border-yellow-400/30 rounded-lg pl-4 pr-10 py-3 text-white focus:outline-none focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/20 transition-all"
                        >
                          {tokens.map((token) => {
                            const displayName = `${token.mint.slice(0, 8)}...${token.mint.slice(-8)}`;
                            return (
                              <option key={token.mint} value={token.mint}>
                                {displayName} - Balance: {token.balance.toLocaleString()}
                              </option>
                            );
                          })}
                        </select>
                        {selectedToken && (
                          <div className="mt-6 p-6 bg-yellow-500/10 border-2 border-yellow-400/50 rounded-xl">
                            <div className="mb-4">
                              <p className="text-yellow-400 font-semibold text-sm mb-2">Token Address:</p>
                              <div className="flex items-center gap-3 bg-black/50 rounded-lg p-4 border border-yellow-400/30">
                                <p className="flex-1 font-mono text-lg text-white break-all">
                                  {selectedToken.mint}
                                </p>
                                <button
                                  onClick={async () => {
                                    try {
                                      await navigator.clipboard.writeText(selectedToken.mint);
                                      setCopied(true);
                                      setTimeout(() => setCopied(false), 2000);
                                    } catch (err) {
                                      console.error('Failed to copy:', err);
                                    }
                                  }}
                                  className="flex-shrink-0 px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/50 rounded-lg text-yellow-400 font-semibold text-sm transition-all"
                                >
                                  {copied ? '✓ Copied' : 'Copy'}
                                </button>
                              </div>
                            </div>
                            <div className="bg-red-500/10 border border-red-400/50 rounded-lg p-4">
                              <p className="text-red-400 font-semibold text-sm">
                                ⚠️ Please verify this is the token you want to burn. This action cannot be undone.
                              </p>
                            </div>
                          </div>
                        )}
                        {selectedToken && (
                          <p className="mt-2 text-white/60 text-sm">
                            Available: {selectedToken.balance.toLocaleString()} tokens
                          </p>
                        )}
                      </div>

                      {/* Amount Input */}
                      <div>
                        <label className="block text-yellow-400 font-semibold mb-2 text-sm md:text-base">
                          Amount to Burn
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={burnAmount}
                            onChange={(e) => setBurnAmount(e.target.value)}
                            placeholder="0.00"
                            min="0"
                            step="0.00000001"
                            className="flex-1 bg-black/50 border border-yellow-400/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/20 transition-all"
                            disabled={burning || !selectedToken}
                          />
                          <button
                            onClick={setMaxAmount}
                            disabled={burning || !selectedToken}
                            className="px-4 py-3 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            MAX
                          </button>
                        </div>
                      </div>

                      {/* Error Message */}
                      {error && (
                        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
                          <p className="text-red-400 text-sm">{error}</p>
                        </div>
                      )}

                      {/* Success Message */}
                      {success && (
                        <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4 relative">
                          <button
                            onClick={() => setSuccess(null)}
                            className="absolute top-2 right-2 text-green-400 hover:text-green-300 transition-colors p-1"
                            aria-label="Close success message"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                          <p className="text-green-400 text-sm mb-2 pr-8">
                            ✅ Successfully burned tokens!
                          </p>
                          <p className="text-white/70 text-xs mb-2">Transaction ID:</p>
                          <div className="flex items-center gap-2">
                            <code className="text-green-400 text-xs font-mono break-all flex-1">
                              {success}
                            </code>
                            <a
                              href={(() => {
                                const network = config?.solanaNetwork || process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
                                if (network === 'mainnet-beta') {
                                  return `https://solscan.io/tx/${success}`;
                                } else {
                                  return `https://solscan.io/tx/${success}?cluster=devnet`;
                                }
                              })()}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 rounded text-green-400 text-xs font-semibold transition-all flex items-center gap-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                              View on Solscan
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Burn Button */}
                      {!userHasMinTokens && (
                        <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 mb-4">
                          <p className="text-yellow-400 text-sm">
                            ⚠️ You must hold at least {minTokensToBurn.toLocaleString()} tokens to use the Quack Burn feature. {selectedToken ? `Your current balance: ${selectedToken.balance.toLocaleString()} tokens.` : 'Please select a token to view your balance.'}
                          </p>
                        </div>
                      )}
                      {userHasMinTokens && !selectedTokenHasMinTokens && selectedToken && (
                        <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 mb-4">
                          <p className="text-yellow-400 text-sm">
                            ⚠️ The selected token does not meet the minimum requirement. You must hold at least {minTokensToBurn.toLocaleString()} tokens of this token to burn. Your current balance: {selectedToken.balance.toLocaleString()} tokens.
                          </p>
                        </div>
                      )}
                      <button
                        onClick={handleBurn}
                        disabled={burning || !canBurn || !selectedToken || !burnAmount || parseFloat(burnAmount) <= 0}
                        className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-bold py-4 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 flex items-center justify-center gap-2"
                      >
                        {burning ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            <span>Burning...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
                            </svg>
                            <span>Burn Tokens</span>
                          </>
                        )}
                      </button>

                      {/* Warning */}
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                        <p className="text-yellow-400 text-sm">
                          <strong>Warning:</strong> Burning tokens is permanent and cannot be undone. Make sure you want to burn these tokens before confirming.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollSection>
            </div>
          </section>

          {/* Information about burn history requirement - Show when user doesn't have enough tokens */}
          {!userHasMinTokens && (
            <section className="relative z-10 py-12 px-4 md:px-6">
              <div className="max-w-6xl mx-auto">
                <ScrollSection direction="fade" delay={0}>
                  <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-8 md:p-12">
                    <div className="text-center">
                      <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-4">Burn History</h2>
                      <div className="bg-yellow-500/10 border border-yellow-400/50 rounded-lg p-6 max-w-2xl mx-auto">
                        <p className="text-yellow-400 text-base mb-2">
                          Burn history is available when you hold at least <strong>{minTokensToBurn.toLocaleString()} tokens</strong> in your wallet.
                        </p>
                        <p className="text-white/70 text-sm">
                          Once you meet this requirement, you'll be able to view all burn transactions, filter by wallet or token address, and see the complete burn history.
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollSection>
              </div>
            </section>
          )}

          {/* Burn History Section - Only show if user has minimum tokens */}
          {userHasMinTokens && (
            <section className="relative z-10 py-12 px-4 md:px-6">
              <div className="max-w-6xl mx-auto">
                <ScrollSection direction="fade" delay={0}>
                  <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-8 md:p-12">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-4">Burn History</h2>
                      <p className="text-white/80 text-sm md:text-base mb-4">
                        View all token burn transactions
                      </p>
                      {minTokensToBurn > 0 && (
                        <div className="bg-yellow-500/10 border border-yellow-400/50 rounded-lg p-4 max-w-2xl mx-auto">
                          <p className="text-yellow-400 text-sm">
                            To view burn history, you must hold at least <strong>{minTokensToBurn.toLocaleString()} tokens</strong> in your wallet. Once you meet this requirement, the burn history will be displayed below.
                          </p>
                        </div>
                      )}
                    </div>

                  {/* Filters */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-yellow-400 font-semibold mb-2 text-sm">
                        Filter by Wallet Address
                      </label>
                      <input
                        type="text"
                        value={historyFilterWallet}
                        onChange={(e) => setHistoryFilterWallet(e.target.value)}
                        placeholder="Enter wallet address..."
                        className="w-full bg-black/50 border border-yellow-400/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/20 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-yellow-400 font-semibold mb-2 text-sm">
                        Filter by Token Address
                      </label>
                      <input
                        type="text"
                        value={historyFilterToken}
                        onChange={(e) => setHistoryFilterToken(e.target.value)}
                        placeholder="Enter token address..."
                        className="w-full bg-black/50 border border-yellow-400/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* History Table */}
                  {historyLoading ? (
                    <div className="text-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
                      <p className="text-white/60 mt-4">Loading burn history...</p>
                    </div>
                  ) : burnHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-white/60">No burn transactions found.</p>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-yellow-400/30">
                              <th 
                                className="text-left py-3 px-4 text-yellow-400 font-semibold text-sm cursor-pointer hover:text-yellow-300 transition-colors select-none"
                                onClick={() => handleSort('date')}
                              >
                                <div className="flex items-center gap-2">
                                  Date
                                  <svg 
                                    className={`w-4 h-4 transition-all ${
                                      sortColumn === 'date' 
                                        ? `text-yellow-400 ${sortDirection === 'asc' ? '' : 'rotate-180'}` 
                                        : 'text-yellow-400/40'
                                    }`}
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                  </svg>
                                </div>
                              </th>
                              <th className="text-left py-3 px-4 text-yellow-400 font-semibold text-sm">Wallet</th>
                              <th className="text-left py-3 px-4 text-yellow-400 font-semibold text-sm">Token</th>
                              <th 
                                className="text-right py-3 px-4 text-yellow-400 font-semibold text-sm cursor-pointer hover:text-yellow-300 transition-colors select-none"
                                onClick={() => handleSort('amount')}
                              >
                                <div className="flex items-center justify-end gap-2">
                                  Amount
                                  <svg 
                                    className={`w-4 h-4 transition-all ${
                                      sortColumn === 'amount' 
                                        ? `text-yellow-400 ${sortDirection === 'asc' ? '' : 'rotate-180'}` 
                                        : 'text-yellow-400/40'
                                    }`}
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                  </svg>
                                </div>
                              </th>
                              <th className="text-left py-3 px-4 text-yellow-400 font-semibold text-sm">Transaction</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedBurnHistory.map((burn) => {
                              const date = new Date(burn.created_at);
                              const formattedDate = date.toLocaleString();
                              const network = config?.solanaNetwork || process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
                              const txUrl = network === 'mainnet-beta'
                                ? `https://solscan.io/tx/${burn.transaction_id}`
                                : `https://solscan.io/tx/${burn.transaction_id}?cluster=devnet`;
                              const walletUrl = network === 'mainnet-beta'
                                ? `https://solscan.io/account/${burn.wallet_address}`
                                : `https://solscan.io/account/${burn.wallet_address}?cluster=devnet`;
                              const tokenUrl = network === 'mainnet-beta'
                                ? `https://solscan.io/token/${burn.token_mint_address}`
                                : `https://solscan.io/token/${burn.token_mint_address}?cluster=devnet`;
                              
                              return (
                                <tr key={burn.id} className="border-b border-yellow-400/10 hover:bg-yellow-500/5 transition-colors">
                                  <td className="py-3 px-4 text-white/80 text-sm">{formattedDate}</td>
                                  <td className="py-3 px-4">
                                    <a
                                      href={walletUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-yellow-400 hover:text-yellow-300 text-xs font-mono transition-colors flex items-center gap-1"
                                    >
                                      {burn.wallet_address.slice(0, 8)}...{burn.wallet_address.slice(-8)}
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                      </svg>
                                    </a>
                                  </td>
                                  <td className="py-3 px-4">
                                    <a
                                      href={tokenUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-yellow-400 hover:text-yellow-300 text-xs font-mono transition-colors flex items-center gap-1"
                                    >
                                      {burn.token_mint_address.slice(0, 8)}...{burn.token_mint_address.slice(-8)}
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                      </svg>
                                    </a>
                                  </td>
                                  <td className="py-3 px-4 text-right text-white/90 text-sm font-medium">
                                    {parseFloat(burn.amount).toLocaleString(undefined, {
                                      maximumFractionDigits: burn.decimals,
                                    })}
                                  </td>
                                  <td className="py-3 px-4">
                                    <a
                                      href={txUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-yellow-400 hover:text-yellow-300 text-xs font-mono transition-colors flex items-center gap-1"
                                    >
                                      {burn.transaction_id.slice(0, 8)}...
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                      </svg>
                                    </a>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination */}
                      {historyTotalPages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                          <button
                            onClick={() => {
                              const newPage = Math.max(1, historyPage - 1);
                              setHistoryPage(newPage);
                              fetchBurnHistory(newPage, historyFilterWallet || undefined, historyFilterToken || undefined);
                            }}
                            disabled={historyPage === 1}
                            className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <span className="text-white/70 text-sm">
                            Page {historyPage} of {historyTotalPages}
                          </span>
                          <button
                            onClick={() => {
                              const newPage = Math.min(historyTotalPages, historyPage + 1);
                              setHistoryPage(newPage);
                              fetchBurnHistory(newPage, historyFilterWallet || undefined, historyFilterToken || undefined);
                            }}
                            disabled={historyPage === historyTotalPages}
                            className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </ScrollSection>
            </div>
          </section>
          )}

          <section className="relative z-10 py-12">
            <div className="max-w-6xl mx-auto px-6">
              <ScrollSection direction="up" delay={0}>
                <Footer />
              </ScrollSection>
            </div>
          </section>
        </ProtectedFeature>
      </main>
    </>
  );
}

