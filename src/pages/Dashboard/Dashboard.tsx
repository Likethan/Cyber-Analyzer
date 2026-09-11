import React, { useState, useMemo, useCallback, useEffect } from "react";
import axios from "axios";
import {
  Search, Shield, Grid3x3, List, AlertTriangle,
  CheckCircle, Loader2, History, Printer
} from "lucide-react";

import CategorySection from "../../components/CategorySection";
import SecurityScoreGauge from "../../components/SecurityScoreGauge";
import ScanHistory from "../../components/ScanHistory";
import { useToast } from "../../context/ToastContext";
import { getSeverityLevel, calculateSecurityScore } from "./utility-functions";
import {
  ResultData,
  allEndpoints,
  isDomainBased,
  endpointCategories,
  endpointMeta
} from "./types-and-constants";

const BASE_URL = "/api";

const Dashboard: React.FC = () => {
  const { showToast } = useToast();
  const [domain, setDomain] = useState("");
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [results, setResults] = useState<ResultData>({});
  const [error, setError] = useState("");
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [copiedEndpoint, setCopiedEndpoint] = useState("");
  const [expandedEndpoint, setExpandedEndpoint] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [completedEndpoints, setCompletedEndpoints] = useState(0);
  const [currentlyRunning, setCurrentlyRunning] = useState<string | null>(null);
  const [showOnlyIssues, setShowOnlyIssues] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const checkBackend = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE_URL}/health`, { timeout: 2500 });
      if (res.status === 200) {
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
      }
    } catch {
      setBackendStatus('offline');
    }
  }, []);

  useEffect(() => {
    checkBackend();
    const interval = setInterval(checkBackend, 20000);
    return () => clearInterval(interval);
  }, [checkBackend]);

  const handleSelectHistoryScan = useCallback((historicalDomain: string, historicalResults: ResultData) => {
    setDomain(historicalDomain);
    setResults(historicalResults);
    showToast(`Restored scan results for ${historicalDomain} from history.`, 'info');
  }, [showToast]);

  const progress = useMemo(() => {
    if (!isAnalyzing) return 0;
    return (completedEndpoints / allEndpoints.length) * 100;
  }, [completedEndpoints, isAnalyzing]);

  const filteredResults = useMemo(() => {
    if (!showOnlyIssues) return results;
    return Object.entries(results).reduce((filtered, [key, value]) => {
      const severity = getSeverityLevel(key, value);
      if (severity === "medium" || severity === "high") {
        filtered[key] = value;
      }
      return filtered;
    }, {} as ResultData);
  }, [results, showOnlyIssues]);

  const securityScore = useMemo(() => {
    if (Object.keys(results).length === 0) return 0;
    return calculateSecurityScore(results);
  }, [results]);

  const getCurrentModuleDisplay = useCallback(() => {
    if (!currentlyRunning) return "";
    return endpointMeta[currentlyRunning]?.title || currentlyRunning;
  }, [currentlyRunning]);

  const analyzeDomain = useCallback(async () => {
    if (!domain.trim()) return;
    setError("");
    setResults({});
    setIsAnalyzing(true);
    setCompletedEndpoints(0);
    setExpandedEndpoint("");
    setCurrentlyRunning(null);
    showToast(`Launching OSINT security audit for ${domain.trim()}...`, 'info');

    const formattedURL = domain.trim().startsWith("http")
      ? domain.trim()
      : `https://${domain.trim()}`;
    
    const cleanDomain = domain.trim().replace(/^(https?:\/\/)/, "");

    const endpoints = allEndpoints.map((name) => ({
      name,
      url: isDomainBased(name)
        ? `${BASE_URL}/${name}?domain=${cleanDomain}`
        : `${BASE_URL}/${name}?url=${formattedURL}`,
    }));

    const collectedResults: ResultData = {};
    const activeEndpoints = new Set(allEndpoints);
    setLoadingStates(Object.fromEntries(allEndpoints.map((n) => [n, true])));

    await Promise.allSettled(
      endpoints.map(async ({ name, url }) => {
        try {
          setCurrentlyRunning(name);
          const res = await axios.get(url);
          collectedResults[name] = res.data;
          setResults((prev) => ({ ...prev, [name]: res.data }));
        } catch (err: any) {
          console.error(`Error fetching ${name}:`, err);
          const isNetworkError = err?.code === "ERR_NETWORK" || !err?.response;
          const msg = isNetworkError
            ? "Backend offline (port 5000)"
            : (err?.response?.data?.error || "Error fetching data");
          collectedResults[name] = msg;
          setResults((prev) => ({
            ...prev,
            [name]: msg
          }));
        } finally {
          activeEndpoints.delete(name);
          const nextActive = Array.from(activeEndpoints)[0] || null;
          setCurrentlyRunning(nextActive);
          setLoadingStates((prev) => ({ ...prev, [name]: false }));
          setCompletedEndpoints((prev) => prev + 1);
        }
      })
    );

    setIsAnalyzing(false);
    setCurrentlyRunning(null);

    // Save scan to localStorage history
    try {
      const score = calculateSecurityScore(collectedResults);
      const newHistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        domain: domain.trim(),
        timestamp: new Date().toISOString(),
        score,
        results: collectedResults
      };
      const existing = localStorage.getItem('cyberanalyzer_history');
      const historyList = existing ? JSON.parse(existing) : [];
      const filteredList = historyList.filter((item: any) => item.domain !== domain.trim());
      filteredList.unshift(newHistoryItem);
      localStorage.setItem('cyberanalyzer_history', JSON.stringify(filteredList.slice(0, 20)));
      showToast(`Security sweep for ${domain.trim()} completed! Score: ${score}/100`, score >= 70 ? 'success' : 'warning');
    } catch (e) {
      console.error("Failed to save scan history", e);
      showToast(`Security sweep completed, but history saving failed.`, 'error');
    }
  }, [domain]);

  const refreshEndpoint = useCallback(async (endpoint: string) => {
    if (!domain.trim()) return;
    
    const cleanDomain = domain.trim().replace(/^(https?:\/\/)/, "");
    const formattedURL = domain.trim().startsWith("http")
      ? domain.trim()
      : `https://${domain.trim()}`;
    
    const url = isDomainBased(endpoint)
      ? `${BASE_URL}/${endpoint}?domain=${cleanDomain}`
      : `${BASE_URL}/${endpoint}?url=${formattedURL}`;

    setLoadingStates((prev) => ({ ...prev, [endpoint]: true }));
    setCurrentlyRunning(endpoint);

    try {
      const res = await axios.get(url);
      setResults((prev) => ({ ...prev, [endpoint]: res.data }));
    } catch (err: any) {
      console.error(`Error refreshing ${endpoint}:`, err);
      const isNetworkError = err?.code === "ERR_NETWORK" || !err?.response;
      const msg = isNetworkError
        ? "Backend offline (port 5000)"
        : (err?.response?.data?.error || "Error fetching data");
      setResults((prev) => ({
        ...prev,
        [endpoint]: msg
      }));
    } finally {
      setLoadingStates((prev) => ({ ...prev, [endpoint]: false }));
      setCurrentlyRunning(null);
    }
  }, [domain]);

  const copyToClipboard = useCallback((endpoint: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(endpoint);
    setTimeout(() => setCopiedEndpoint(""), 2000);
    showToast(`Copied ${endpointMeta[endpoint]?.title || endpoint} results to clipboard!`, 'success');
  }, [showToast]);

  const toggleExpandEndpoint = useCallback((endpoint: string) => {
    setExpandedEndpoint((prev) => (prev === endpoint ? "" : endpoint));
  }, []);

  const securitySummary = useMemo(() => {
    if (Object.keys(results).length === 0) return null;
    const issues = { high: 0, medium: 0, low: 0, info: 0 };
    Object.entries(results).forEach(([endpoint, data]) => {
      const severity = getSeverityLevel(endpoint, data);
      issues[severity]++;
    });
    return issues;
  }, [results]);

  return (
    <div className="bg-gray-950 text-white min-h-screen">
      <div className="max-w-8xl mx-auto px-4 sm:px-6">
        <header className="py-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-cyan-500" />
              <h1 className="text-2xl font-bold tracking-wide">Website Security Analyzer</h1>
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Backend Status Pill */}
              <div 
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-800 cursor-pointer hover:bg-gray-800 transition"
                onClick={checkBackend}
                title="Click to recheck backend connection"
              >
                <span className={`w-2.5 h-2.5 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : backendStatus === 'offline'
                    ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]'
                    : 'bg-amber-400 animate-pulse'
                }`} />
                <span className={
                  backendStatus === 'online'
                    ? 'text-emerald-400'
                    : backendStatus === 'offline'
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }>
                  {backendStatus === 'online' ? 'API Online' : backendStatus === 'offline' ? 'API Offline' : 'Connecting...'}
                </span>
              </div>

              <button
                onClick={() => setIsHistoryOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition text-sm font-medium"
                title="View Scan History"
              >
                <History className="w-4 h-4 text-cyan-400" />
                <span>History</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md ${viewMode === "grid" ? "bg-gray-800 text-cyan-400" : "text-gray-400 hover:text-white"}`}
                aria-label="Grid view"
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md ${viewMode === "list" ? "bg-gray-800 text-cyan-400" : "text-gray-400 hover:text-white"}`}
                aria-label="List view"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="py-8">
          {backendStatus === 'offline' && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-300">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <div className="text-sm">
                  <span className="font-semibold">Backend API is currently offline on port 5000.</span>
                  <span className="text-rose-300/80 ml-1">Running <code className="bg-gray-900 px-2 py-0.5 rounded text-rose-200">npm run dev</code> or <code className="bg-gray-900 px-2 py-0.5 rounded text-rose-200">start.bat</code> will automatically start both frontend and backend for you!</span>
                </div>
              </div>
              <button
                onClick={checkBackend}
                className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition flex-shrink-0"
              >
                Check Connection
              </button>
            </div>
          )}

          <div className="bg-gray-900 rounded-2xl p-6 shadow-xl border border-gray-800">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label htmlFor="domain-input" className="block text-sm font-medium text-gray-400 mb-1">
                  Domain or URL
                </label>
                <input
                  id="domain-input"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && domain.trim() && !isAnalyzing && analyzeDomain()}
                  placeholder="Enter domain (e.g. example.com)"
                  className="w-full px-5 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={analyzeDomain}
                  disabled={!domain.trim() || isAnalyzing}
                  className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 px-6 py-3 rounded-lg flex items-center justify-center gap-2 h-12"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze
                      <Search className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {isAnalyzing && (
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <div className="flex items-center gap-2">
                    <span>Analyzing {domain}</span>
                    {currentlyRunning && (
                      <span className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-xs font-medium flex items-center">
                        <Loader2 className="w-3 h-3 animate-spin mr-1" />
                        Running: {getCurrentModuleDisplay()}
                      </span>
                    )}
                  </div>
                  <span>{completedEndpoints} of {allEndpoints.length} checks completed</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2.5">
                  <div
                    className="bg-cyan-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {allEndpoints.map(endpoint => {
                    const isComplete = !loadingStates[endpoint];
                    const isActive = currentlyRunning === endpoint;

                    return (
                      <div 
                        key={endpoint} 
                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center justify-between ${
                          isComplete ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                          isActive ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20' :
                          'bg-gray-800 text-gray-400 border border-gray-700'
                        }`}
                      >
                        <span className="truncate">{endpointMeta[endpoint]?.title || endpoint}</span>
                        {isActive && <Loader2 className="w-3 h-3 animate-spin ml-1" />}
                        {isComplete && <CheckCircle className="w-3 h-3 ml-1" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-600/20 border border-red-500/30 rounded-lg text-center text-red-400 font-medium">
                {error}
              </div>
            )}
          </div>
        </div>

        {Object.keys(results).length > 0 && (
          <div className="pb-16">
            <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-6">
                <h2 className="text-xl font-bold">Results for {domain}</h2>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white transition text-xs font-semibold border border-gray-800"
                  title="Export report to PDF / Print"
                >
                  <Printer className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Export PDF</span>
                </button>
                {securitySummary && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-red-500/20 text-red-400 px-2 py-1 rounded">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm">{securitySummary.high}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm">{securitySummary.medium}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-green-500/20 text-green-400 px-2 py-1 rounded">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">{securitySummary.low + securitySummary.info}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="showOnlyIssues"
                    checked={showOnlyIssues}
                    onChange={() => setShowOnlyIssues(!showOnlyIssues)}
                    className="rounded border-gray-700 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
                  />
                  <label htmlFor="showOnlyIssues" className="text-sm text-gray-300">
                    Show only issues
                  </label>
                </div>
                <select
                  value={selectedCategory || ""}
                  onChange={(e) => setSelectedCategory(e.target.value || null)}
                  className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="">All Categories</option>
                  {Object.entries(endpointCategories).map(([key, cat]) => (
                    <option key={key} value={key}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Overall Security Score Gauge */}
            <div className="mb-8">
              <SecurityScoreGauge score={securityScore} />
            </div>

            {Object.entries(endpointCategories)
              .filter(([key]) => !selectedCategory || key === selectedCategory)
              .map(([key, { title, endpoints, icon }]) => (
                <CategorySection
                  key={key}
                  category={key}
                  title={title}
                  endpoints={endpoints}
                  icon={icon}
                  results={filteredResults}
                  loadingStates={loadingStates}
                  copiedEndpoint={copiedEndpoint}
                  expandedEndpoint={expandedEndpoint}
                  onCopy={copyToClipboard}
                  onReload={refreshEndpoint}
                  onToggleExpand={toggleExpandEndpoint}
                  viewMode={viewMode}
                  currentlyRunning={currentlyRunning}
                />
              ))}
          </div>
        )}
      </div>
      <ScanHistory 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        onSelectScan={handleSelectHistoryScan} 
      />
    </div>
  );
};

export default Dashboard;