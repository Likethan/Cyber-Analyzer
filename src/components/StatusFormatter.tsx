// src/components/StatusFormatter.tsx
import React from 'react';
import { Power, PowerOff, ShieldAlert, Clock } from 'lucide-react';

interface StatusFormatterProps {
  data: string;
}

const StatusFormatter: React.FC<StatusFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No status data available.</div>;
  }

  // Parse status characteristics
  const isUp = data.includes('✅') || data.toLowerCase().includes('website is up');
  const isSslFailed = data.toLowerCase().includes('ssl verification failed');
  const isTimeout = data.includes('⏳') || data.toLowerCase().includes('timeout');
  const isClientError = data.toLowerCase().includes('client error');
  const isServerError = data.toLowerCase().includes('server error');

  // Extract response time if present (e.g. "Response Time: 0.12s")
  const timeMatch = data.match(/Response Time:\s*([\d\.]+)s/i);
  const responseTime = timeMatch ? `${timeMatch[1]}s` : '';

  // Extract status code if present (e.g. "Status: 200")
  const codeMatch = data.match(/Status:\s*(\d+)/i);
  const statusCode = codeMatch ? codeMatch[1] : '';

  // Format cleaned description (removing emojis)
  const cleanDescription = data
    .replace(/[✅⚠️🚨ℹ️⏳]/g, '')
    .trim();

  let stateStyle = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
  let Icon = Power;
  let statusText = 'Online';

  if (isSslFailed) {
    stateStyle = 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400';
    Icon = ShieldAlert;
    statusText = 'Insecure';
  } else if (isTimeout) {
    stateStyle = 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400';
    Icon = Clock;
    statusText = 'Timeout';
  } else if (isClientError || isServerError || !isUp) {
    stateStyle = 'bg-red-500/10 border-red-500/20 text-red-400';
    Icon = PowerOff;
    statusText = 'Offline';
  }

  return (
    <div className="space-y-3.5 text-sm text-gray-200">
      {/* Main Status Indicator Banner */}
      <div className={`p-4 rounded-xl border flex items-center gap-3.5 ${stateStyle}`}>
        <div className="p-2 bg-current/10 rounded-lg shrink-0">
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-base flex items-center gap-2">
            <span>Website Status: {statusText}</span>
            {statusCode && (
              <span className="text-[10px] font-mono font-bold bg-current/10 border border-current/25 px-1.5 py-0.5 rounded">
                HTTP {statusCode}
              </span>
            )}
          </h4>
          <p className="text-xs opacity-80 mt-0.5 truncate leading-relaxed">
            {cleanDescription}
          </p>
        </div>
      </div>

      {/* Latency details */}
      {responseTime && (
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex items-center justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Server Response Time</span>
          </span>
          <span className="font-mono text-sm text-white font-bold">{responseTime}</span>
        </div>
      )}
    </div>
  );
};

export default StatusFormatter;
