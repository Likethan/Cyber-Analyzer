import React from 'react';
import { ShieldCheck, ShieldX, ShieldAlert, Clock, Globe, Bookmark } from 'lucide-react';

interface HstsData {
  compatible?: boolean;
  hsts_header?: string | null;
  message?: string;
}

interface HstsFormatterProps {
  data: HstsData;
}

function parseDirectives(header: string) {
  const parts = header.split(';').map((s) => s.trim());
  let maxAge: number | null = null;
  let includeSubDomains = false;
  let preload = false;

  for (const part of parts) {
    if (part.toLowerCase().startsWith('max-age')) {
      const val = part.split('=')[1];
      if (val) maxAge = parseInt(val, 10);
    }
    if (part.toLowerCase() === 'includesubdomains') includeSubDomains = true;
    if (part.toLowerCase() === 'preload') preload = true;
  }

  return { maxAge, includeSubDomains, preload };
}

function formatDuration(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  if (days >= 365) return `${Math.floor(days / 365)} year${Math.floor(days / 365) > 1 ? 's' : ''}`;
  if (days >= 30) return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''}`;
  return `${days} day${days > 1 ? 's' : ''}`;
}

const DirectiveRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  status: 'pass' | 'fail' | 'warn';
  description: string;
}> = ({ icon, label, value, status, description }) => {
  const colors = {
    pass: 'border-emerald-500/30 bg-emerald-500/5',
    fail: 'border-red-500/30 bg-red-500/5',
    warn: 'border-yellow-500/30 bg-yellow-500/5',
  };
  const valueColors = {
    pass: 'text-emerald-400',
    fail: 'text-red-400',
    warn: 'text-yellow-400',
  };
  const iconColors = {
    pass: 'text-emerald-400',
    fail: 'text-red-400',
    warn: 'text-yellow-400',
  };

  return (
    <div className={`rounded-xl border p-3 flex items-start gap-3 ${colors[status]}`}>
      <div className={`mt-0.5 shrink-0 ${iconColors[status]}`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold text-gray-200">{label}</span>
          <span className={`text-xs font-mono font-bold ${valueColors[status]}`}>{value}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
    </div>
  );
};

const HstsFormatter: React.FC<HstsFormatterProps> = ({ data }) => {
  const { compatible, hsts_header, message } = data;
  const hasHeader = !!hsts_header;
  const parsed = hasHeader ? parseDirectives(hsts_header!) : null;

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div
        className={`flex items-center gap-3 p-3 rounded-xl border ${
          compatible
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-red-500/10 border-red-500/30'
        }`}
      >
        {compatible ? (
          <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0" />
        ) : hasHeader ? (
          <ShieldAlert className="w-7 h-7 text-yellow-400 shrink-0" />
        ) : (
          <ShieldX className="w-7 h-7 text-red-400 shrink-0" />
        )}
        <div>
          <p className={`font-bold text-sm ${compatible ? 'text-emerald-300' : 'text-red-300'}`}>
            {compatible ? 'HSTS Properly Configured' : 'HSTS Not Fully Configured'}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">{message}</p>
        </div>
      </div>

      {/* Directive Checklist */}
      <div className="space-y-2">
        {/* Max-Age */}
        {parsed ? (
          <DirectiveRow
            icon={<Clock className="w-4 h-4" />}
            label="max-age"
            value={parsed.maxAge !== null ? `${formatDuration(parsed.maxAge)} (${parsed.maxAge}s)` : 'Not set'}
            status={
              parsed.maxAge === null
                ? 'fail'
                : parsed.maxAge >= 10886400
                ? 'pass'
                : 'warn'
            }
            description={
              parsed.maxAge === null
                ? 'No max-age directive found. Browsers will ignore the HSTS policy.'
                : parsed.maxAge < 10886400
                ? 'max-age is too short. Minimum recommended is 10,886,400 seconds (~18 weeks) for preloading.'
                : 'max-age is long enough. Browsers will remember to use HTTPS for this duration.'
            }
          />
        ) : (
          <DirectiveRow
            icon={<Clock className="w-4 h-4" />}
            label="max-age"
            value="Not set"
            status="fail"
            description="No max-age directive found. Without this, the HSTS policy has no duration."
          />
        )}

        {/* includeSubDomains */}
        <DirectiveRow
          icon={<Globe className="w-4 h-4" />}
          label="includeSubDomains"
          value={parsed?.includeSubDomains ? 'Present' : 'Missing'}
          status={parsed?.includeSubDomains ? 'pass' : hasHeader ? 'warn' : 'fail'}
          description={
            parsed?.includeSubDomains
              ? 'All subdomains (api., mail., etc.) also use HTTPS enforced by this policy.'
              : 'Missing. Subdomains can still be accessed over insecure HTTP, which is a risk.'
          }
        />

        {/* preload */}
        <DirectiveRow
          icon={<Bookmark className="w-4 h-4" />}
          label="preload"
          value={parsed?.preload ? 'Present' : 'Missing'}
          status={parsed?.preload ? 'pass' : hasHeader ? 'warn' : 'fail'}
          description={
            parsed?.preload
              ? 'Eligible for browser preload list. Even first-time visitors will use HTTPS.'
              : 'Missing. The site must add "preload" to be eligible for the browser HSTS preload list.'
          }
        />
      </div>

      {/* Raw Header */}
      {hsts_header && (
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wide">Raw Header</p>
          <pre className="text-xs font-mono bg-gray-800/60 text-gray-300 rounded-lg p-3 whitespace-pre-wrap break-all">
            Strict-Transport-Security: {hsts_header}
          </pre>
        </div>
      )}

      {!hsts_header && (
        <div className="mt-1 p-3 rounded-xl bg-gray-800/40 border border-gray-700 text-xs text-gray-400">
          <strong className="text-gray-300">What to do:</strong> Ask your server admin to add the following
          response header to all HTTPS responses:
          <pre className="mt-2 text-cyan-400 font-mono bg-gray-900 p-2 rounded-lg whitespace-pre-wrap break-all">
            Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
          </pre>
        </div>
      )}
    </div>
  );
};

export default HstsFormatter;
