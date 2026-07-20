// src/components/AssociatedHostsFormatter.tsx
import React, { useState } from 'react';
import { Network, ExternalLink, Copy, Check } from 'lucide-react';

interface AssociatedHosts {
  primary_domain?: string;
  subdomains?: string[];
  linked_domains?: string[];
}

interface AssociatedHostsFormatterProps {
  data: AssociatedHosts | string;
}

const AssociatedHostsFormatter: React.FC<AssociatedHostsFormatterProps> = ({ data }) => {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  if (!data) {
    return <div className="text-gray-400 text-sm">No associated host data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  const subdomains = data.subdomains || [];
  const linkedDomains = data.linked_domains || [];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-4 text-sm text-gray-200">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Subdomains Column */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col h-60">
          <div className="flex items-center justify-between border-b border-gray-850 pb-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <Network className="w-3.5 h-3.5 text-cyan-400" />
              <span>Subdomains</span>
            </div>
            <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full text-xs font-bold font-mono">
              {subdomains.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {subdomains.length > 0 ? (
              subdomains.map((sub, index) => (
                <div key={index} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-gray-950/40 border border-gray-850 hover:border-gray-800 transition text-xs">
                  <span className="font-mono text-gray-300 truncate">{sub}</span>
                  <button
                    onClick={() => handleCopy(sub, `sub-${index}`)}
                    className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition"
                    title="Copy Domain"
                  >
                    {copiedIndex === `sub-${index}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))
            ) : (
              <div className="text-gray-500 text-xs text-center py-6">No subdomains found.</div>
            )}
          </div>
        </div>

        {/* Linked Domains Column */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col h-60">
          <div className="flex items-center justify-between border-b border-gray-850 pb-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span>Linked Domains</span>
            </div>
            <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full text-xs font-bold font-mono">
              {linkedDomains.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {linkedDomains.length > 0 ? (
              linkedDomains.map((domain, index) => (
                <div key={index} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-gray-950/40 border border-gray-850 hover:border-gray-800 transition text-xs">
                  <span className="font-mono text-gray-300 truncate">{domain}</span>
                  <button
                    onClick={() => handleCopy(domain, `linked-${index}`)}
                    className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition"
                    title="Copy Domain"
                  >
                    {copiedIndex === `linked-${index}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))
            ) : (
              <div className="text-gray-500 text-xs text-center py-6">No linked domains found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssociatedHostsFormatter;
