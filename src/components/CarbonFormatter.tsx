// src/components/CarbonFormatter.tsx
import React from 'react';
import { Leaf, Info, Zap, Weight } from 'lucide-react';

interface CarbonData {
  green?: boolean;
  bytes?: number;
  co2_per_page_view?: number;
  energy_consumed?: number;
}

interface CarbonFormatterProps {
  data: CarbonData | string;
}

const CarbonFormatter: React.FC<CarbonFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No carbon data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  const isGreen = data.green ?? false;
  const bytes = data.bytes ?? 0;
  const co2 = data.co2_per_page_view ?? 0;
  const energy = data.energy_consumed ?? 0;

  // Format bytes to human readable size
  const formatBytes = (b: number): string => {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Determine Letter Grade (A+ to F)
  const getLetterGrade = (co2Val: number): { grade: string; color: string } => {
    if (co2Val <= 0.095) return { grade: 'A+', color: 'text-emerald-400 border-emerald-400 bg-emerald-500/10' };
    if (co2Val <= 0.186) return { grade: 'A', color: 'text-emerald-500 border-emerald-500 bg-emerald-500/5' };
    if (co2Val <= 0.355) return { grade: 'B', color: 'text-teal-400 border-teal-400 bg-teal-500/5' };
    if (co2Val <= 0.678) return { grade: 'C', color: 'text-yellow-400 border-yellow-400 bg-yellow-500/5' };
    if (co2Val <= 1.293) return { grade: 'D', color: 'text-orange-400 border-orange-400 bg-orange-500/5' };
    if (co2Val <= 2.470) return { grade: 'E', color: 'text-red-400 border-red-400 bg-red-500/5' };
    return { grade: 'F', color: 'text-rose-500 border-rose-500 bg-rose-500/10' };
  };

  const { grade, color } = getLetterGrade(co2);

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* Grade and Green Hosting Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch">
        {/* Eco Grade Box */}
        <div className="flex-1 p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Carbon Rating</span>
            <span className="text-xs text-gray-400 block font-normal">Environmental efficiency score</span>
          </div>
          <div className={`w-12 h-12 flex items-center justify-center font-bold text-xl rounded-xl border ${color} shrink-0`}>
            {grade}
          </div>
        </div>

        {/* Green Hosting Status */}
        <div className="flex-1 p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex items-center gap-3">
          <div className={`p-2.5 rounded-lg shrink-0 ${
            isGreen 
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
              : 'bg-gray-800 border border-gray-700 text-gray-400'
          }`}>
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Green Hosting</span>
            <span className="text-xs font-semibold text-white">
              {isGreen ? 'Hosted on sustainable servers' : 'Standard hosting infrastructure'}
            </span>
          </div>
        </div>
      </div>

      {/* Numerical Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* CO2 emitted */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-1">
          <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">CO2/Page View</span>
          <p className="text-lg font-bold text-white font-mono">{co2.toFixed(3)}g</p>
        </div>

        {/* Page Weight */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-1">
          <div className="flex items-center gap-1">
            <Weight className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Page Size</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">{formatBytes(bytes)}</p>
        </div>

        {/* Energy consumed */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-1">
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Energy/View</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">{energy.toFixed(6)} kWh</p>
        </div>
      </div>

      {/* Context/Tip banner */}
      <div className="p-3 bg-gray-950/40 border border-gray-850 rounded-xl text-xs text-gray-400 flex items-start gap-2 leading-relaxed">
        <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
        <p>
          An average website page view emits <span className="font-semibold text-gray-300">0.5g of CO2</span>. Clean, well-optimized sites keep this figure below <span className="font-semibold text-emerald-400">0.15g</span>.
        </p>
      </div>
    </div>
  );
};

export default CarbonFormatter;
