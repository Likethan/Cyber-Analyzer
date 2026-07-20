// src/components/PhishingResultFormatter.tsx

import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface PhishingResultFormatterProps {
  data: Record<string, unknown>;
}

const PhishingResultFormatter: React.FC<PhishingResultFormatterProps> = ({ data }) => {
  if (!data || typeof data !== 'object') {
    return <pre className="text-gray-300">Invalid data format</pre>;
  }

  const prediction = data.prediction as string;
  const url = data.url as string;
  const isPotentialPhishing = prediction === 'phishing';

  return (
    <div className="p-2">
      <div className="flex items-center gap-3 mb-3">
        {isPotentialPhishing ? (
          <AlertTriangle className="w-8 h-8 text-red-400" />
        ) : (
          <ShieldCheck className="w-8 h-8 text-green-400" />
        )}
        <div>
          <div className={`text-lg font-medium ${isPotentialPhishing ? 'text-red-400' : 'text-green-400'}`}>
            {isPotentialPhishing ? 'Potential Phishing Site Detected' : 'No Phishing Detected'}
          </div>
          <div className="text-sm text-gray-400">{url}</div>
        </div>
      </div>

      <div className={`mt-4 p-3 rounded-md border ${
        isPotentialPhishing 
          ? 'bg-red-500/10 border-red-400/20 text-red-300' 
          : 'bg-green-500/10 border-green-400/20 text-green-300'
      }`}>
        {isPotentialPhishing ? (
          <div>
            <p className="mb-2">This URL shows characteristics common in phishing websites.</p>
            <p className="text-sm">Recommendation: Exercise caution and verify the legitimacy of this site before providing any sensitive information.</p>
          </div>
        ) : (
          <div>
            <p className="mb-2">No phishing indicators detected.</p>
            <p className="text-sm">This URL doesn't show common phishing patterns, but always remain vigilant.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhishingResultFormatter;