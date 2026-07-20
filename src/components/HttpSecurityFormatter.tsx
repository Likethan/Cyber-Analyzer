// src/components/HttpSecurityFormatter.tsx
import React from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface HttpSecurityFormatterProps {
  data: Record<string, string> | string;
}

const headerDescriptions: Record<string, { desc: string; risk: string }> = {
  'Strict-Transport-Security': {
    desc: 'Forces browsers to only communicate via secure HTTPS connections.',
    risk: 'Allows man-in-the-middle attacks via HTTP downgrades.'
  },
  'Content-Security-Policy': {
    desc: 'Restricts resource loading (scripts, styles, images) to trusted sources.',
    risk: 'Leaves the site vulnerable to Cross-Site Scripting (XSS) and code injection.'
  },
  'X-Frame-Options': {
    desc: 'Prevents the website from being embedded inside frames or iframes.',
    risk: 'Exposes the site to clickjacking attacks, tricking users into clicking hidden buttons.'
  },
  'X-Content-Type-Options': {
    desc: 'Prevents the browser from MIME-sniffing and forces compliance with declared content types.',
    risk: 'Allows browsers to execute files as scripts/stylesheets when they shouldn\'t, causing security risks.'
  },
  'X-XSS-Protection': {
    desc: 'Older header designed to trigger built-in XSS filters in legacy browsers.',
    risk: 'No significant risk in modern browsers, as modern CSP is preferred.'
  },
  'Referrer-Policy': {
    desc: 'Controls how much referrer information is sent with requests to other domains.',
    risk: 'May leak sensitive user information or internal path structure in URL parameters.'
  },
  'Permissions-Policy': {
    desc: 'Controls which hardware features (camera, geolocation) are allowed in the browser.',
    risk: 'Malicious scripts could access client hardware details if not explicitly restricted.'
  }
};

const HttpSecurityFormatter: React.FC<HttpSecurityFormatterProps> = ({ data }) => {
  if (!data || typeof data === 'string') {
    return <div className="text-gray-400 text-sm">{data || 'No HTTP security data available.'}</div>;
  }

  return (
    <div className="space-y-3.5 text-gray-200 text-sm">
      {Object.entries(data).map(([header, value]) => {
        const isPresent = value !== 'Not Present';
        const meta = headerDescriptions[header] || { desc: 'Standard security header constraint.', risk: 'No details available.' };

        return (
          <div 
            key={header} 
            className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors duration-300 ${
              isPresent 
                ? 'bg-emerald-500/5 border-emerald-500/10 hover:bg-emerald-500/10' 
                : 'bg-red-500/5 border-red-500/10 hover:bg-red-500/10'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {isPresent ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span className="font-bold text-white tracking-wide break-all">{header}</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">{meta.desc}</p>
              {!isPresent && (
                <p className="text-xs text-red-400/90 italic font-medium mt-1">Risk: {meta.risk}</p>
              )}
            </div>

            {/* Value badge */}
            <div className="shrink-0 flex items-center">
              {isPresent ? (
                <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono rounded max-w-xs truncate block" title={value}>
                  {value}
                </span>
              ) : (
                <span className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-bold rounded">
                  Missing
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HttpSecurityFormatter;
