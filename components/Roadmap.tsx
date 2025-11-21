'use client';

import Image from 'next/image';
import { useConfig } from '@/contexts/ConfigContext';

interface RoadmapPhase {
  title: string;
  description: string;
  timeframe: string;
  status: 'completed' | 'in-progress' | 'coming-soon' | 'future';
  hidden?: boolean; // For Boss Tools - only show when enabled
  image?: string; // Optional image path
}

export default function Roadmap() {
  const { config } = useConfig();
  const bossToolsEnabled = config?.bossToolsEnabled === 'true';

  const phases: RoadmapPhase[] = [
    {
      title: 'Social Media Creation',
      description: 'Building our presence across social platforms',
      timeframe: 'November 2025',
      status: 'completed',
    },
    {
      title: 'Token and Website Launch',
      description: 'Official launch of BossDuck token and website',
      timeframe: 'November 2025',
      status: 'completed',
      image: '/images/other/head_sticker.png',
    },
    {
      title: 'Quack Polls or Duck Bank (First Launch)',
      description: 'Community decides: Quack Polls (voting) or Duck Bank (staking) launches first',
      timeframe: 'November 2025 / December 2025',
      status: 'coming-soon',
    },
    {
      title: 'CEX Listing (First)',
      description: 'First centralized exchange listing for wider accessibility',
      timeframe: 'December 2025',
      status: 'coming-soon',
    },
    {
      title: 'Quack Polls or Duck Bank (Second Launch)',
      description: 'The second feature launches: whichever one the community didn\'t choose first',
      timeframe: 'December 2025 / January 2026',
      status: 'coming-soon',
    },
    {
      title: 'Marketing Campaigns',
      description: 'Major marketing push starting with Quack Polls or Duck Bank launch',
      timeframe: 'December 2025 / January 2026',
      status: 'coming-soon',
    },
    {
      title: 'CEX Listing (Second)',
      description: 'Second centralized exchange listing for expanded reach',
      timeframe: 'January 2026',
      status: 'coming-soon',
    },
    {
      title: 'Boss Tools Launch',
      description: 'Advanced tools for token analysis and insights',
      timeframe: 'February 2026',
      status: 'future',
      hidden: !bossToolsEnabled, // Only show when Boss Tools is enabled
    },
    {
      title: 'Future Expansion',
      description: 'Boss will see - exciting developments ahead',
      timeframe: 'TBA',
      status: 'future',
    },
  ];

  // Filter out hidden phases
  const visiblePhases = phases.filter(phase => !phase.hidden);

  const getStatusIcon = (status: RoadmapPhase['status']) => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'in-progress':
        return '→';
      case 'coming-soon':
        return '•';
      case 'future':
        return '○';
      default:
        return '•';
    }
  };

  const getStatusColor = (status: RoadmapPhase['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-gradient-to-br from-yellow-400 to-yellow-500';
      case 'in-progress':
        return 'bg-gradient-to-br from-yellow-500 to-orange-600 animate-pulse';
      case 'coming-soon':
        return 'bg-gradient-to-br from-stone-400 to-stone-600';
      case 'future':
        return 'bg-gradient-to-br from-gray-500 to-gray-700';
      default:
        return 'bg-gradient-to-br from-gray-500 to-gray-700';
    }
  };

  const getStatusText = (status: RoadmapPhase['status']) => {
    switch (status) {
      case 'completed':
        return 'text-yellow-400';
      case 'in-progress':
        return 'text-yellow-500';
      case 'coming-soon':
        return 'text-stone-400';
      case 'future':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 backdrop-blur-xl border-2 border-yellow-400/50 rounded-2xl shadow-2xl shadow-yellow-500/20 p-6 md:p-8">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/10 pointer-events-none rounded-2xl"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-1 h-10 bg-gradient-to-b from-yellow-400 to-yellow-400/50 rounded-full"></div>
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
            Roadmap
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative pl-8 md:pl-12">
          {/* Vertical line */}
          <div className="absolute left-4 md:left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-yellow-400/60 via-yellow-400/40 to-yellow-400/20 rounded-full"></div>
          
          <div className="space-y-6">
            {visiblePhases.map((phase, index) => (
              <div 
                key={index} 
                className="relative"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Marker */}
                <div className={`absolute left-[-2.5rem] md:left-[-3rem] top-2 w-4 h-4 rounded-full border-4 border-black/80 shadow-lg ${getStatusColor(phase.status)} z-10`}></div>
                
                {/* Card */}
                <div className={`bg-gradient-to-br from-black/60 via-black/80 to-black/60 backdrop-blur-sm border rounded-xl p-5 md:p-6 transition-all hover:shadow-lg ${
                  phase.image 
                    ? 'border-yellow-400/60 border-2 shadow-2xl shadow-yellow-500/30 hover:border-yellow-400 hover:shadow-yellow-500/50' 
                    : 'border-yellow-400/30 hover:border-yellow-400/50 hover:shadow-yellow-500/10'
                }`}>
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      {phase.image && (
                        <div className="flex-shrink-0 relative">
                          {/* Animated glow effect */}
                          <div className="absolute inset-0 bg-yellow-400/30 rounded-full blur-xl animate-pulse"></div>
                          <div className="relative animate-bounce" style={{ animationDuration: '2s' }}>
                            <Image
                              src={phase.image}
                              alt={phase.title}
                              width={80}
                              height={80}
                              className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]"
                            />
                          </div>
                          {/* Pointer indicator */}
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center animate-pulse">
                            <span className="text-black text-xs font-bold">!</span>
                          </div>
                        </div>
                      )}
                      <h3 className={`text-lg md:text-xl font-bold ${phase.image ? 'text-yellow-400' : 'text-white'}`}>
                        {phase.title}
                        {phase.image && (
                          <span className="ml-2 text-sm font-normal text-yellow-300/80">← We are here!</span>
                        )}
                      </h3>
                    </div>
                    <span className={`${getStatusText(phase.status)} text-xs md:text-sm font-semibold flex items-center gap-1 whitespace-nowrap`}>
                      {getStatusIcon(phase.status)} 
                      <span className="hidden md:inline">
                        {phase.status === 'completed' ? 'Completed' : phase.status === 'in-progress' ? 'In Progress' : phase.status === 'coming-soon' ? 'Coming Soon' : 'Future'}
                      </span>
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm md:text-base mb-3">{phase.description}</p>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-yellow-400/90 text-sm font-semibold">{phase.timeframe}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
