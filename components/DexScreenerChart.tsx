'use client';

interface DexScreenerChartProps {
  tokenAddress: string;
}

export default function DexScreenerChart({ tokenAddress }: DexScreenerChartProps) {
  if (!tokenAddress) {
    return null;
  }

  return (
    <div className="w-full h-full min-h-0">
      <style dangerouslySetInnerHTML={{
        __html: `
          #dexscreener-embed {
            position: relative;
            width: 100%;
            height: 100%;
            min-height: 500px;
            overflow: visible;
            background: #000000;
          }
          #dexscreener-embed iframe {
            position: absolute;
            width: 100%;
            height: 100%;
            top: 0;
            left: 0;
            border: 0;
            min-height: 500px;
            background: #000000;
          }
        `
      }} />
      <div id="dexscreener-embed">
        <iframe
          src={`https://dexscreener.com/solana/${tokenAddress}?embed=1&loadChartSettings=0&tabs=0&chartLeftToolbar=0&chartDefaultOnMobile=1&chartTheme=dark&theme=dark&chartStyle=0&chartType=usd&interval=15`}
          title="DexScreener Chart"
          allow="clipboard-write"
          loading="lazy"
        />
      </div>
    </div>
  );
}

