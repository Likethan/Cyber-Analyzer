// src/components/PageRankFormatter.tsx
import React from 'react';
import { Award, Globe, RefreshCw } from 'lucide-react';

interface PageRankResponse {
  page_rank_integer?: number;
  page_rank_decimal?: number;
  rank?: string | number;
  domain?: string;
}

interface PageRankData {
  status_code?: number;
  response?: PageRankResponse[];
  last_updated?: string;
}

interface PageRankFormatterProps {
  data: PageRankData | string;
}

const PageRankFormatter: React.FC<PageRankFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No page rank data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  const responseItems = data.response || [];
  const item = responseItems[0] || {};
  
  const rankDecimal = item.page_rank_decimal ?? item.page_rank_integer ?? 0;
  const globalRank = item.rank || 'N/A';
  const lastUpdated = data.last_updated || 'N/A';

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* Visual Rank Gauge Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Page Rank authority indicator */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col justify-between h-28">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-cyan-400" />
            <span>PageRank Authority</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-white">{rankDecimal.toFixed(2)}</span>
              <span className="text-gray-500 text-xs">/ 10</span>
            </div>
            {/* Linear Progress Bar */}
            <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden border border-gray-700/50">
              <div 
                className="bg-cyan-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, rankDecimal * 10)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Global popular ranking */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col justify-between h-28">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>Global Traffic Rank</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-white font-mono">
              {globalRank !== 'N/A' && !String(globalRank).startsWith('#') ? '#' : ''}
              {globalRank}
            </p>
            <span className="text-gray-400 text-xs mt-1 block">Estimate based on web presence traffic</span>
          </div>
        </div>
      </div>

      {/* Meta update details */}
      <div className="flex items-center gap-1.5 px-1 text-xs text-gray-500 font-semibold uppercase tracking-wider">
        <RefreshCw className="w-3 h-3 text-cyan-500 animate-spin" style={{ animationDuration: '6s' }} />
        <span>Authority index updated: {lastUpdated}</span>
      </div>
    </div>
  );
};

export default PageRankFormatter;
