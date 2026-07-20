// src/components/DnsFormatter.tsx
import React, { useState } from 'react';
import { Copy, Check, Server, Mail, Shield, BookOpen, ToggleLeft } from 'lucide-react';

interface DnsFormatterProps {
  data: {
    host?: string;
    a?: string[];
    aaaa?: string[];
    mx?: string[];
    ns?: string[];
    txt?: string[];
  } | string;
}

const DnsFormatter: React.FC<DnsFormatterProps> = ({ data }) => {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  if (!data || typeof data === 'string') {
    return <div className="text-gray-400 text-sm">{data || 'No DNS records found.'}</div>;
  }

  const copyToClipboard = (text: string, index: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(index);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const records = [
    { key: 'a', label: 'A Records (IPv4 Mapping)', icon: <Server className="w-4 h-4 text-cyan-400" />, items: data.a || [] },
    { key: 'aaaa', label: 'AAAA Records (IPv6 Mapping)', icon: <Server className="w-4 h-4 text-blue-400" />, items: data.aaaa || [] },
    { key: 'mx', label: 'MX Records (Mail Exchange)', icon: <Mail className="w-4 h-4 text-purple-400" />, items: data.mx || [] },
    { key: 'ns', label: 'NS Records (Name Server)', icon: <Shield className="w-4 h-4 text-emerald-400" />, items: data.ns || [] },
    { key: 'txt', label: 'TXT Records (Text metadata / SPF / DKIM)', icon: <BookOpen className="w-4 h-4 text-amber-400" />, items: data.txt || [] }
  ];

  return (
    <div className="space-y-4 text-sm text-gray-200">
      <div className="text-xs text-gray-400">
        DNS Configuration resolved for apex host: <span className="font-mono font-semibold text-gray-300">{data.host}</span>
      </div>

      <div className="space-y-3">
        {records.map(rec => {
          const hasItems = rec.items.length > 0;
          
          return (
            <div key={rec.key} className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {rec.icon}
                <span>{rec.label}</span>
                <span className="ml-1 text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded font-bold">
                  {rec.items.length}
                </span>
              </div>
              
              {hasItems ? (
                <div className="space-y-1.5">
                  {rec.items.map((item, idx) => {
                    const copyId = `${rec.key}-${idx}`;
                    return (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between gap-3 p-2 bg-black/25 rounded border border-gray-900 font-mono text-xs text-gray-300 hover:border-gray-800 transition"
                      >
                        <span className="break-all select-all">{item}</span>
                        <button
                          onClick={() => copyToClipboard(item, copyId)}
                          className="text-gray-500 hover:text-white transition shrink-0 p-1 rounded hover:bg-gray-800"
                          title="Copy record content"
                        >
                          {copiedText === copyId ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">No records present for this host entry.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DnsFormatter;
