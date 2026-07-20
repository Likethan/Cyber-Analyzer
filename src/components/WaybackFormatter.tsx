// src/components/WaybackFormatter.tsx
import React from 'react';
import { Calendar, Layers, Activity, Clock } from 'lucide-react';

interface ScanFrequency {
  days_between_scans?: number | null;
  days_between_changes?: number | null;
  scans_per_day?: number | null;
  changes_per_day?: number | null;
}

interface WaybackData {
  first_scan?: string;
  last_scan?: string;
  total_scans?: number;
  change_count?: number;
  average_page_size?: number;
  scan_frequency?: ScanFrequency;
}

interface WaybackFormatterProps {
  data: WaybackData | string;
}

const WaybackFormatter: React.FC<WaybackFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No Wayback data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  const firstScan = data.first_scan || 'N/A';
  const lastScan = data.last_scan || 'N/A';
  const totalScans = data.total_scans ?? 0;
  const changeCount = data.change_count ?? 0;
  const avgSize = data.average_page_size ?? 0;
  const freq = data.scan_frequency || {};

  const formatBytes = (b: number): string => {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* 2-Column Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Total Snapshots */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Total Archives</span>
            <p className="text-lg font-bold text-white font-mono">{totalScans.toLocaleString()}</p>
          </div>
        </div>

        {/* Change Count */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Layout Changes</span>
            <p className="text-lg font-bold text-white font-mono">{changeCount.toLocaleString()}</p>
          </div>
        </div>

        {/* First & Last Scan Timeline */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2.5 sm:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Archive Timeline</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            <div className="relative border-l border-cyan-500/30 pl-4 py-0.5">
              <span className="text-[10px] text-gray-400 block font-medium">First Recorded Snapshot</span>
              <span className="text-xs font-mono font-medium text-gray-300">{firstScan.split(' ')[0]}</span>
            </div>
            <div className="relative border-l border-cyan-500/30 pl-4 py-0.5">
              <span className="text-[10px] text-gray-400 block font-medium">Last Recorded Snapshot</span>
              <span className="text-xs font-mono font-medium text-gray-300">{lastScan.split(' ')[0]}</span>
            </div>
          </div>
        </div>

        {/* Archive Frequencies */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 sm:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Scanning Frequencies</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-400 block">Scans / Day</span>
              <span className="font-mono font-semibold text-white">
                {freq.scans_per_day != null ? freq.scans_per_day.toFixed(2) : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block">Changes / Day</span>
              <span className="font-mono font-semibold text-white">
                {freq.changes_per_day != null ? freq.changes_per_day.toFixed(2) : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block">Avg Page Weight</span>
              <span className="font-mono font-semibold text-white">{formatBytes(avgSize)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaybackFormatter;
