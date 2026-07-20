// src/components/OpenPortsFormatter.tsx
import React from 'react';
import { ShieldCheck, ShieldAlert, Wifi, WifiOff } from 'lucide-react';

interface OpenPortsFormatterProps {
  data: {
    open_ports?: number[];
    closed_p?: number[];
  } | string;
}

const portServices: Record<number, { name: string; desc: string; risk: "low" | "medium" | "high" }> = {
  80: { name: 'HTTP', desc: 'Standard plaintext web traffic', risk: 'low' },
  443: { name: 'HTTPS', desc: 'Encrypted secure web traffic', risk: 'low' },
  21: { name: 'FTP', desc: 'Plaintext file transfer protocol', risk: 'high' },
  22: { name: 'SSH', desc: 'Secure remote command shell', risk: 'medium' },
  23: { name: 'Telnet', desc: 'Plaintext remote access terminal', risk: 'high' },
  25: { name: 'SMTP', desc: 'Simple mail transfer agent protocol', risk: 'medium' },
  445: { name: 'SMB', desc: 'Microsoft active directory file sharing', risk: 'high' },
  3306: { name: 'MySQL', desc: 'Database server network socket connection', risk: 'high' },
  3389: { name: 'RDP', desc: 'Remote desktop visual interface management', risk: 'high' }
};

const OpenPortsFormatter: React.FC<OpenPortsFormatterProps> = ({ data }) => {
  if (!data || typeof data === 'string') {
    return <div className="text-gray-400 text-sm">{data || 'No port scanning details available.'}</div>;
  }

  const openList = data.open_ports || [];
  const closedList = data.closed_p || [];

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* Overview Stat Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/10 flex items-center gap-3">
          <Wifi className="w-6 h-6 text-red-400 shrink-0" />
          <div>
            <span className="text-xs text-gray-400 block font-medium">Open Ports</span>
            <span className="text-lg font-bold text-white">{openList.length} detected</span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-3">
          <WifiOff className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <span className="text-xs text-gray-400 block font-medium">Closed / Blocked</span>
            <span className="text-lg font-bold text-white">{closedList.length} secured</span>
          </div>
        </div>
      </div>

      {/* Port Grid */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Detailed Port Analysis</div>
        
        {openList.map(port => {
          const service = portServices[port] || { name: 'Unknown', desc: 'Unrecognized network service port', risk: 'medium' };
          const isRisky = service.risk === 'high';
          
          return (
            <div 
              key={port} 
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isRisky 
                  ? 'bg-red-500/10 border-red-500/25 text-red-400 shadow-lg shadow-red-500/5' 
                  : 'bg-gray-900/60 border-gray-800 text-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg font-mono text-sm font-bold tracking-tight ${
                  isRisky ? 'bg-red-500/20 text-red-400' : 'bg-gray-800 text-cyan-400'
                }`}>
                  Port {port}
                </div>
                <div>
                  <div className="font-bold text-white tracking-wide text-sm flex items-center gap-1.5">
                    <span>{service.name}</span>
                    {isRisky && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-400 font-bold border border-red-500/30 rounded uppercase tracking-wider">
                        Risky
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{service.desc}</p>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                {isRisky ? (
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                )}
              </div>
            </div>
          );
        })}

        {closedList.map(port => {
          const service = portServices[port] || { name: 'Closed', desc: 'Securely closed port service access', risk: 'low' };
          
          return (
            <div key={port} className="p-3 rounded-xl bg-gray-900/20 border border-gray-900 flex items-center justify-between gap-3 opacity-60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-900/50 text-gray-500 font-mono text-xs font-semibold rounded">
                  Port {port}
                </div>
                <div>
                  <div className="font-bold text-gray-300 text-xs tracking-wider uppercase">{service.name}</div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">Closed / Secured</p>
                </div>
              </div>
              <ShieldCheck className="w-4 h-4 text-emerald-500/60 shrink-0" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OpenPortsFormatter;
