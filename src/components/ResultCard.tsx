import React, { useCallback } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2, CheckCircle, Copy, RefreshCcw,
  Maximize2, Minimize2, Download
} from "lucide-react";
import { severityColors, severityIcons, endpointMeta } from "../pages/Dashboard/types-and-constants";
import { getSeverityLevel } from "../pages/Dashboard/utility-functions";
import PhishingResultFormatter from './PhishingResultFormatter';
import SslResultFormatter from './SslResultFormatter';
import HttpSecurityFormatter from './HttpSecurityFormatter';
import OpenPortsFormatter from './OpenPortsFormatter';
import ServerInfoFormatter from './ServerInfoFormatter';
import DnsFormatter from './DnsFormatter';
import HstsFormatter from './HstsFormatter';
import TracerouteFormatter from './TracerouteFormatter';
import AssociatedHostsFormatter from './AssociatedHostsFormatter';
import WhoisFormatter from './WhoisFormatter';
import DomainDetailsFormatter from './DomainDetailsFormatter';
import CarbonFormatter from './CarbonFormatter';
import PageRankFormatter from './PageRankFormatter';
import WaybackFormatter from './WaybackFormatter';
import StatusFormatter from './StatusFormatter';


interface ResultCardProps {
  endpoint: string;
  data: Record<string, unknown> | string;
  loading: boolean;
  onCopy: (text: string) => void;
  onReload: () => void;
  copied: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({
  endpoint,
  data,
  loading,
  onCopy,
  onReload,
  copied,
  expanded,
  onToggleExpand
}) => {
  const severity = loading ? "info" : getSeverityLevel(endpoint, data);
  const isImage = endpoint === "screenshot" && typeof data === "object" && "screenshot" in data;
  const isPhishing = endpoint === "phishing" && typeof data === "object";
  const meta = endpointMeta[endpoint];

  const handleCopy = useCallback(() => {
    const textToCopy = typeof data === "object" ? JSON.stringify(data, null, 2) : String(data);
    onCopy(textToCopy);
  }, [data, onCopy]);

  const handleDownload = useCallback(() => {
    const content = typeof data === "object" ? JSON.stringify(data, null, 2) : String(data);
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${endpoint}-data.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data, endpoint]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 120 }}
      className={`
        bg-gray-900 rounded-2xl shadow-xl border
        ${severityColors[severity]}
        flex flex-col h-full
        ${expanded ? "col-span-full row-span-2 z-10" : ""}
      `}
    >
      <div className="p-4 flex justify-between items-center border-b border-gray-800">
        <div className="flex items-center space-x-2">
          {severityIcons[severity]}
          <h3 className="font-bold text-base tracking-wide">
            {meta?.title || endpoint}
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <AnimatePresence>
            {copied && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="text-green-400 text-sm flex items-center gap-1"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Copied</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={onToggleExpand}
            className="p-1 rounded-md hover:bg-gray-800 transition text-gray-400 hover:text-white"
            aria-label={expanded ? "Minimize" : "Maximize"}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="p-4 flex-grow overflow-auto">
        {meta?.description && (
          <p className="text-xs text-gray-400 mb-2">{meta.description}</p>
        )}

        {loading ? (
          <div className="animate-pulse space-y-3 py-3">
            <div className="h-4 bg-gray-800 rounded w-1/3"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-800 rounded"></div>
              <div className="h-3 bg-gray-800 rounded w-5/6"></div>
              <div className="h-3 bg-gray-800 rounded w-2/3"></div>
            </div>
          </div>
        ) : isImage ? (
          <img
            src={(data as { screenshot: string }).screenshot}
            alt="Screenshot"
            className="w-full max-w-full rounded-lg shadow-md"
          />
        ) : isPhishing ? (
          <PhishingResultFormatter data={data as Record<string, unknown>} />
        ) : endpoint === "ssl" ? (
          <SslResultFormatter data={data as Record<string, any>} />
        ) : endpoint === "http_security" ? (
          <HttpSecurityFormatter data={data as Record<string, string>} />
        ) : endpoint === "open_ports" ? (
          <OpenPortsFormatter data={data as any} />
        ) : endpoint === "server_info" ? (
          <ServerInfoFormatter data={data as any} />
        ) : endpoint === "dns" ? (
          <DnsFormatter data={data as any} />
        ) : endpoint === "hsts" ? (
          <HstsFormatter data={data as any} />
        ) : endpoint === "traceroute" ? (
          <TracerouteFormatter data={data as any} />
        ) : endpoint === "associated_hosts" ? (
          <AssociatedHostsFormatter data={data as any} />
        ) : endpoint === "whois" ? (
          <WhoisFormatter data={data as any} />
        ) : endpoint === "domain_details" ? (
          <DomainDetailsFormatter data={data as any} />
        ) : endpoint === "carbon" ? (
          <CarbonFormatter data={data as any} />
        ) : endpoint === "page_rank" ? (
          <PageRankFormatter data={data as any} />
        ) : endpoint === "wayback" ? (
          <WaybackFormatter data={data as any} />
        ) : endpoint === "status" ? (
          <StatusFormatter data={data as string} />
        ) : (
          <pre className={`
            text-sm bg-gray-800/50 p-3 rounded-md overflow-x-auto text-gray-200 
            whitespace-pre-wrap break-words h-full min-h-24
            ${expanded ? "max-h-none" : "max-h-48"}
          `}>
            {typeof data === "object" ? JSON.stringify(data, null, 2) : data}
          </pre>
        )}
      </div>

      {!loading && (
        <div className="p-3 border-t border-gray-800 flex justify-between items-center">
          <div className="text-xs text-gray-400">
            {endpoint === "ssl" &&
              typeof data === "object" &&
              "expires_in_days" in data &&
              typeof data.expires_in_days === "number" && (
                <span>Expires in {data.expires_in_days} days</span>
            )}
            {endpoint === "phishing" &&
              typeof data === "object" &&
              "prediction" in data && (
                <span>Detection: <span className={data.prediction === "phishing" ? "text-red-400" : "text-green-400"}>
                  {data.prediction === "phishing" ? "Potential Threat" : "Safe"}
                </span></span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={onReload}
              className="text-gray-300 hover:text-white px-2 py-1 rounded-md bg-gray-800 hover:bg-gray-700 transition flex items-center gap-1"
              aria-label="Reload data"
            >
              <RefreshCcw className="w-3 h-3" />
              <span className="text-xs hidden sm:inline">Reload</span>
            </button>
            <button
              onClick={handleCopy}
              className="text-cyan-500 hover:text-cyan-300 px-2 py-1 rounded-md bg-gray-800 hover:bg-gray-700 transition flex items-center gap-1"
              aria-label="Copy data"
            >
              <Copy className="w-3 h-3" />
              <span className="text-xs hidden sm:inline">Copy</span>
            </button>
            <button
              onClick={handleDownload}
              className="text-gray-300 hover:text-white px-2 py-1 rounded-md bg-gray-800 hover:bg-gray-700 transition flex items-center gap-1"
              aria-label="Download data"
            >
              <Download className="w-3 h-3" />
              <span className="text-xs hidden sm:inline">Download</span>
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ResultCard;