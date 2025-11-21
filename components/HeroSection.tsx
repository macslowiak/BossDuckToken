'use client';

import Image from 'next/image';
import Link from 'next/link';

interface HeroSectionProps {
  tokenConfig: any;
  tokenMintAddress: string;
}

export default function HeroSection({ tokenConfig, tokenMintAddress }: HeroSectionProps) {
  const xUrl = tokenConfig?.config_data?.xUrl || tokenConfig?.xUrl || '';
  const telegramUrl = tokenConfig?.config_data?.telegramUrl || tokenConfig?.telegramUrl || '';

  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-8 md:p-12 relative">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none rounded-2xl"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl -ml-48 -mb-48 pointer-events-none"></div>
      
      <div className="relative z-10">
        <div className="flex justify-center mb-8">
          <div className="animate-float">
            <Image
              src="/images/logos/logo_transparent.png"
              alt="BossDuck Logo"
              width={180}
              height={180}
              className="h-32 w-32 md:h-40 md:w-40 lg:h-48 lg:w-48 drop-shadow-[0_0_30px_rgba(251,191,36,0.7)]"
            />
          </div>
        </div>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent mb-8 leading-tight text-center">
          BossDuck
        </h1>
        
        <div className="max-w-4xl mx-auto space-y-6 text-gray-300">
          <p className="text-lg md:text-xl leading-relaxed">
            BossDuck is more than just a token, it is the <strong className="text-yellow-400">governing and utility currency</strong> for the powerful <strong className="text-yellow-400">BossDuck Cartel</strong>, a decentralized movement driving innovation in the crypto space.
          </p>
          
          <p className="text-lg md:text-xl leading-relaxed">
            At the core of the Cartel is <strong className="text-yellow-400">Quack</strong>, the dynamic ecosystem built to empower both our community and other ambitious projects.
          </p>
          
          <div className="bg-gradient-to-br from-yellow-400/10 via-yellow-400/5 to-transparent border border-yellow-400/30 rounded-xl p-6 md:p-8 my-8">
            <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent mb-6 text-center">
              The Quack Ecosystem: Built for Growth
            </h3>
            <p className="text-base md:text-lg leading-relaxed mb-6">
              The BossDuck Cartel is launching a suite of essential, community-focused tools designed for mass adoption and cross-project utility:
            </p>
            
            <div className="space-y-6">
              <div className="bg-black/40 rounded-lg p-5 border border-yellow-400/20">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h4 className="text-xl font-bold text-yellow-400">
                    Quack Polls
                  </h4>
                  <Link 
                    href="/voting"
                    className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg transition-all border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm flex items-center gap-2"
                  >
                    <span>Explore</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
                <p className="text-sm text-gray-400 mb-3">(Community Governance)</p>
                <p className="text-gray-300 leading-relaxed">
                  This is where the Cartel's voice is heard. Quack Polls is our bespoke decentralized voting platform, giving BossDuck holders the power to shape the future of the ecosystem. Other projects can integrate Quack Polls to instantly launch secure and transparent governance for their own communities, making it the premier destination for on-chain decision-making.
                </p>
              </div>
              
              <div className="bg-black/40 rounded-lg p-5 border border-yellow-400/20">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h4 className="text-xl font-bold text-yellow-400">
                    Duck Bank
                  </h4>
                  <Link 
                    href="/staking"
                    className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg transition-all border border-yellow-400/50 hover:border-yellow-400 font-semibold text-sm flex items-center gap-2"
                  >
                    <span>Explore</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
                <p className="text-sm text-gray-400 mb-3">(Staking & Treasury)</p>
                <p className="text-gray-300 leading-relaxed">
                  Secure your future and maximize your yield with the Duck Bank. Serving as our primary staking mechanism, the Duck Bank offers competitive returns and stability. Critically, the Duck Bank is also engineered as a <strong className="text-yellow-400">yield-as-a-service solution</strong>, enabling new and existing crypto projects to leverage its battle-tested smart contracts to launch their own customized staking and treasury solutions with ease.
                </p>
              </div>
            </div>
          </div>
          
          <div className="text-center space-y-4">
            <p className="text-lg md:text-xl leading-relaxed font-semibold text-yellow-400">
              Join the BossDuck Cartel and be part of the movement that is defining the next generation of decentralized utility.
            </p>
            
            {(xUrl || telegramUrl) && (
              <div className="flex items-center justify-center gap-4 mt-6">
                {xUrl && (
                  <a
                    href={xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg transition-all border border-yellow-400/50 hover:border-yellow-400 font-semibold flex items-center gap-2"
                    title="Follow us on X"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    <span>X (Twitter)</span>
                  </a>
                )}
                {telegramUrl && (
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg transition-all border border-yellow-400/50 hover:border-yellow-400 font-semibold flex items-center gap-2"
                    title="Join our Telegram"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                    </svg>
                    <span>Telegram</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

