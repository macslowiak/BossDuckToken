'use client';

import { useWalletModal } from '@solana/wallet-adapter-react-ui';

export default function WalletConnectPrompt() {
  const { setVisible } = useWalletModal();

  return (
    <div className="flex justify-center">
      <button
        onClick={() => setVisible(true)}
        className="px-6 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-colors font-bold text-base"
      >
        Sign In with Wallet
      </button>
    </div>
  );
}

