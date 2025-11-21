'use client';

interface InfoCardsProps {
  tokenConfig: any;
}

export default function InfoCards({ tokenConfig }: InfoCardsProps) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Security Card - Enhanced with blue accent */}
      <div className="bg-gradient-to-br from-blue-950/20 via-black/90 to-black/90 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-2xl shadow-blue-500/10 p-6 md:p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-blue-500/10 pointer-events-none rounded-2xl"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute -top-4 -right-4 w-24 h-24 border-2 border-blue-500/20 rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>
        <div className="absolute -bottom-4 -left-4 w-24 h-24 border-2 border-blue-500/20 rounded-full"></div>
        <div className="relative z-10">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent">Security & Infrastructure</h3>
            <svg className="w-10 h-10 text-blue-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">Smart Contract Audited</strong>
              <p className="text-white/80 text-sm">All smart contracts undergo comprehensive security audits to ensure the safety of user funds and operations.</p>
            </div>
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">Wallet-Based Admin Access</strong>
              <p className="text-white/80 text-sm">Administrative functions are secured through wallet-based authentication, ensuring only authorized personnel can make critical changes.</p>
            </div>
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">Secure Database Migrations</strong>
              <p className="text-white/80 text-sm">Database schema changes are managed through version-controlled migrations with checksum verification to prevent unauthorized modifications.</p>
            </div>
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">Production-Ready Deployment</strong>
              <p className="text-white/80 text-sm">Infrastructure is designed for high availability with Docker containerization, PostgreSQL database, and scalable cloud deployment.</p>
            </div>
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">Rate Limiting & Queue System</strong>
              <p className="text-white/80 text-sm">Server-side rate limiting protects against API abuse and ensures fair resource distribution across all users.</p>
            </div>
            <div className="p-4 bg-blue-950/20 rounded-lg hover:bg-blue-950/40 transition-all border border-blue-500/20 hover:border-blue-500/40">
              <strong className="text-blue-400 block mb-2">HTTPS & Secure RPC</strong>
              <p className="text-white/80 text-sm">All blockchain communications use encrypted HTTPS connections through trusted RPC providers (drpc.org) with API key authentication.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
