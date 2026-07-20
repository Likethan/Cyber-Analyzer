// src/components/SslResultFormatter.tsx

import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Calendar, User, Building, Key, Fingerprint, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface SslResultFormatterProps {
  data: Record<string, any> | string;
}

const SslResultFormatter: React.FC<SslResultFormatterProps> = ({ data }) => {
  const [showFingerprint, setShowFingerprint] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!data) {
    return <div className="text-gray-400 text-sm">No SSL data available.</div>;
  }

  // Handle case where data is string (e.g., error string or message)
  if (typeof data === 'string') {
    return (
      <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">SSL Certificate Error</div>
          <p className="mt-1 text-xs opacity-90">{data}</p>
        </div>
      </div>
    );
  }

  // Handle explicitly returned error object
  if (data.error) {
    return (
      <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">SSL Certificate Retrieval Failed</div>
          <p className="mt-1 text-xs opacity-90">{String(data.error)}</p>
        </div>
      </div>
    );
  }

  const isValid = data.valid ?? false;
  const expiresInDays = data.expires_in_days ?? 0;
  const subjectName = data.subject?.common_name || 'Unknown Subject';
  const issuerName = data.issuer?.common_name || 'Unknown Issuer';
  const issuerOrg = data.issuer?.organization || 'Unknown Organization';
  const issuerCountry = data.issuer?.country || '';
  const validFrom = data.valid_from || 'N/A';
  const validUntil = data.valid_until || 'N/A';
  const serialNumber = data.serial_number || 'N/A';
  const fingerprint = data.fingerprint || '';

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-4 text-gray-200">
      {/* Header Banner */}
      <div className={`p-4 rounded-xl border flex items-center gap-3 ${
        isValid 
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
          : 'bg-red-500/10 border-red-500/20 text-red-400'
      }`}>
        {isValid ? (
          <ShieldCheck className="w-8 h-8 shrink-0" />
        ) : (
          <ShieldAlert className="w-8 h-8 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-base">
            {isValid ? 'Secure SSL Connection' : 'Insecure SSL Connection'}
          </h4>
          <p className="text-xs opacity-80 truncate">
            {isValid 
              ? `Certificate is valid and active. Expires in ${expiresInDays} days.` 
              : 'The SSL certificate is invalid, expired, or failed verification.'}
          </p>
        </div>
      </div>

      {/* Structured Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        {/* Subject Details */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>Subject (Common Name)</span>
          </div>
          <p className="font-medium text-white break-all text-sm">{subjectName}</p>
        </div>

        {/* Issuer Details */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Building className="w-3.5 h-3.5 text-cyan-400" />
            <span>Issuer Information</span>
          </div>
          <div className="space-y-0.5">
            <p className="font-medium text-white break-all text-sm">{issuerName}</p>
            <p className="text-xs text-gray-400">
              {issuerOrg} {issuerCountry ? `(${issuerCountry})` : ''}
            </p>
          </div>
        </div>

        {/* Validity Period */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 md:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Validity Period</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
            <div>
              <span className="text-xs text-gray-400 block">Valid From</span>
              <span className="text-sm font-medium text-gray-300">{validFrom}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">Valid Until</span>
              <span className="text-sm font-medium text-gray-300">{validUntil}</span>
            </div>
          </div>
        </div>

        {/* Serial Number */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span>Serial Number</span>
            </div>
            <button
              onClick={() => copyToClipboard(serialNumber, 'serial')}
              className="text-gray-400 hover:text-white transition p-1 rounded hover:bg-gray-800"
              title="Copy Serial Number"
            >
              {copiedField === 'serial' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <p className="font-mono text-xs text-gray-300 break-all select-all">{serialNumber}</p>
        </div>
      </div>

      {/* PEM Fingerprint / Collapsible Certificate */}
      {fingerprint && (
        <div className="border border-gray-800 rounded-xl overflow-hidden bg-gray-900/40">
          <button
            onClick={() => setShowFingerprint(!showFingerprint)}
            className="w-full flex items-center justify-between p-3 text-sm text-gray-300 hover:text-white hover:bg-gray-800/30 transition"
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span>View Certificate PEM Fingerprint</span>
            </div>
            {showFingerprint ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showFingerprint && (
            <div className="p-3 border-t border-gray-850 bg-black/30 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">PEM Encoded Certificate Data</span>
                <button
                  onClick={() => copyToClipboard(fingerprint, 'pem')}
                  className="text-xs flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition"
                >
                  {copiedField === 'pem' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy PEM</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-[10px] font-mono leading-relaxed bg-black/40 p-2.5 rounded border border-gray-850 max-h-40 overflow-y-auto text-gray-400 whitespace-pre scrollbar-thin">
                {fingerprint}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SslResultFormatter;
