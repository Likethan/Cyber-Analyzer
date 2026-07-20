// src/components/TracerouteFormatter.tsx
import React from 'react';
import { GitCommit, ArrowDown } from 'lucide-react';

interface Hop {
  hop: string;
  ip: string;
  delay: string;
}

interface TracerouteFormatterProps {
  data: Hop[] | string;
}

const TracerouteFormatter: React.FC<TracerouteFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No traceroute data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  if (!Array.isArray(data) || data.length === 0) {
    return <div className="text-gray-400 text-sm">No network hops resolved.</div>;
  }

  return (
    <div className="space-y-2 py-1 max-h-64 overflow-y-auto pr-1 text-sm text-gray-200">
      <div className="flex items-center justify-between text-xs text-gray-400 font-semibold uppercase tracking-wider px-1 pb-1">
        <span>Hop / Path</span>
        <span>Latency</span>
      </div>

      <div className="relative border-l border-cyan-500/20 ml-3 pl-5 space-y-4 py-2">
        {data.map((hop, index) => {
          const isLast = index === data.length - 1;
          return (
            <div key={hop.hop || index} className="relative group">
              {/* Dot Icon Indicator */}
              <span className="absolute -left-7 top-0.5 bg-gray-950 border border-cyan-400 text-cyan-400 p-0.5 rounded-full flex items-center justify-center w-4 h-4 shadow-sm shadow-cyan-400/20 group-hover:scale-110 transition-transform">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
              </span>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-xs text-cyan-400 font-semibold font-mono mr-2">#{hop.hop}</span>
                  <span className="font-mono text-white tracking-wide break-all text-xs sm:text-sm">{hop.ip}</span>
                </div>
                <div className="shrink-0">
                  <span className="bg-gray-800 text-cyan-400 font-mono text-xs px-2 py-0.5 rounded-full border border-gray-700">
                    {hop.delay}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TracerouteFormatter;
