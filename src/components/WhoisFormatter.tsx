// src/components/WhoisFormatter.tsx
import React from 'react';
import { Calendar, ShieldAlert, Award, Server } from 'lucide-react';

interface WhoisFormatterProps {
  data: Record<string, any> | string;
}

const WhoisFormatter: React.FC<WhoisFormatterProps> = ({ data }) => {
  if (!data) {
    return <div className="text-gray-400 text-sm">No WHOIS data available.</div>;
  }

  if (typeof data === 'string') {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
        {data}
      </div>
    );
  }

  // Helper to extract first item if data field is an array, or format lists nicely
  const getSingleVal = (val: any): string => {
    if (Array.isArray(val)) {
      return val[0] ? String(val[0]) : 'N/A';
    }
    return val ? String(val) : 'N/A';
  };

  const getListVal = (val: any): string[] => {
    if (Array.isArray(val)) {
      return val.map(String);
    }
    return val ? [String(val)] : [];
  };

  const registrar = getSingleVal(data.registrar || data.Registrar);
  const org = getSingleVal(data.org || data.organization || data.Organization);
  const creationDate = getSingleVal(data.creation_date || data['Creation Date'] || data.creationDate);
  const expirationDate = getSingleVal(data.expiration_date || data['Expiration Date'] || data.expirationDate);
  const updatedDate = getSingleVal(data.updated_date || data['Updated Date'] || data.updatedDate);
  const statusList = getListVal(data.status || data.Status);
  const nameServers = getListVal(data.name_servers || data['Name Servers'] || data.nameservers);

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* 2-Column Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Registrar & Org */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-cyan-400" />
            <span>Registrar & Organization</span>
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-white">{registrar}</p>
            <p className="text-xs text-gray-400">{org !== 'N/A' ? org : 'Organization Private'}</p>
          </div>
        </div>

        {/* Name Servers */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Server className="w-3.5 h-3.5 text-cyan-400" />
            <span>Name Servers</span>
          </div>
          <div className="max-h-24 overflow-y-auto space-y-0.5 scrollbar-thin">
            {nameServers.length > 0 ? (
              nameServers.slice(0, 4).map((ns, idx) => (
                <p key={idx} className="font-mono text-xs text-gray-300">{ns}</p>
              ))
            ) : (
              <p className="text-xs text-gray-500">No name servers listed.</p>
            )}
          </div>
        </div>

        {/* Critical Dates */}
        <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 md:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Domain Lifespan / Key Dates</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <span className="text-[10px] text-gray-400 block font-medium">Created On</span>
              <span className="text-xs font-mono font-medium text-gray-300">{creationDate.split(' ')[0]}</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block font-medium">Expires On</span>
              <span className="text-xs font-mono font-medium text-gray-300">{expirationDate.split(' ')[0]}</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block font-medium">Updated On</span>
              <span className="text-xs font-mono font-medium text-gray-300">{updatedDate.split(' ')[0]}</span>
            </div>
          </div>
        </div>

        {/* Domain Status Indicators */}
        {statusList.length > 0 && (
          <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 md:col-span-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
              <span>Registry Status Codes</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {statusList.slice(0, 4).map((status, idx) => {
                const cleanStatus = status.split(' ')[0];
                return (
                  <span
                    key={idx}
                    className="text-[10px] bg-gray-800 text-gray-300 border border-gray-700 px-2 py-0.5 rounded-full font-mono"
                  >
                    {cleanStatus}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WhoisFormatter;
