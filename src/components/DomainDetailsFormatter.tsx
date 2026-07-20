// src/components/DomainDetailsFormatter.tsx
import React from 'react';
import { Bot } from 'lucide-react';

interface DomainDetailsFormatterProps {
  data: { description?: string } | string;
}

const DomainDetailsFormatter: React.FC<DomainDetailsFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No domain details description available.</div>;
  }

  const description = typeof data === 'object' 
    ? data.description || 'No description found.' 
    : data;

  return (
    <div className="space-y-3 text-sm text-gray-200">
      <div className="flex items-start gap-3 p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10 shadow-lg shadow-cyan-500/5">
        <div className="bg-cyan-500/10 border border-cyan-500/30 p-2 rounded-lg text-cyan-400 shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <span className="text-xs text-cyan-400 font-semibold uppercase tracking-wider block">AI-Assisted Domain Analysis</span>
          <p className="text-gray-200 leading-relaxed text-xs sm:text-sm select-text">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DomainDetailsFormatter;
