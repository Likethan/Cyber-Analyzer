// src/components/ScanHistory.tsx
import React, { useEffect, useState } from 'react';
import { History, X, Trash2, Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ResultData } from '../pages/Dashboard/types-and-constants';

export interface HistoryItem {
  id: string;
  domain: string;
  timestamp: string;
  score: number;
  results: ResultData;
}

interface ScanHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScan: (domain: string, results: ResultData) => void;
}

const ScanHistory: React.FC<ScanHistoryProps> = ({ isOpen, onClose, onSelectScan }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem('cyberanalyzer_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  };

  const deleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = history.filter(item => item.id !== id);
      localStorage.setItem('cyberanalyzer_history', JSON.stringify(updated));
      setHistory(updated);
    } catch (err) {
      console.error('Failed to delete history item', err);
    }
  };

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear all scan history?')) {
      try {
        localStorage.removeItem('cyberanalyzer_history');
        setHistory([]);
      } catch (err) {
        console.error('Failed to clear history', err);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full pl-10 flex">
        <div className="w-screen max-w-md">
          <div className="h-full flex flex-col bg-gray-950 border-l border-gray-800 shadow-2xl overflow-y-scroll">
            
            {/* Header */}
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                <h2 className="text-xl font-bold text-white tracking-wide">Scan History</h2>
              </div>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-gray-900 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 p-6 space-y-4">
              {history.length > 0 && (
                <div className="flex justify-end">
                  <button 
                    onClick={clearAll}
                    className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1.5 p-1.5 hover:bg-red-500/10 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear History
                  </button>
                </div>
              )}

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20 text-gray-500 space-y-3">
                  <History className="w-12 h-12 stroke-[1.5]" />
                  <div>
                    <p className="font-semibold text-gray-400 text-sm">No Scans Recorded</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs">Scan details will automatically appear here once domain analysis is completed.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map(item => {
                    const date = new Date(item.timestamp).toLocaleString();
                    const isHigh = item.score >= 80;
                    
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectScan(item.domain, item.results);
                          onClose();
                        }}
                        className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-cyan-500/40 hover:bg-gray-900 transition duration-300 cursor-pointer flex items-center justify-between group"
                      >
                        <div className="space-y-1.5 min-w-0 pr-4">
                          <h4 className="font-bold text-sm text-white truncate">{item.domain}</h4>
                          <div className="flex items-center gap-1 text-[11px] text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{date}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {/* Score Badge */}
                          <div className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${
                            isHigh ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            item.score >= 60 ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                            'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {isHigh ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                            <span>{item.score}</span>
                          </div>
                          
                          {/* Delete Item */}
                          <button
                            onClick={(e) => deleteItem(item.id, e)}
                            className="text-gray-500 hover:text-red-400 transition p-1 hover:bg-gray-800 rounded opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanHistory;
