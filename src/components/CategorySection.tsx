import React, { useState, useCallback } from 'react';
import { motion, LayoutGroup } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import ResultCard from './ResultCard';
import { getCardSize } from '../pages/Dashboard/utility-functions';
import { ResultData } from '../pages/Dashboard/types-and-constants';

interface CategorySectionProps {
  category: string;
  title: string;
  endpoints: string[];
  icon?: React.ReactNode;

  results: ResultData;
  loadingStates: Record<string, boolean>;
  copiedEndpoint: string;
  expandedEndpoint: string;
  onCopy: (endpoint: string, text: string) => void;
  onReload: (endpoint: string) => void;
  onToggleExpand: (endpoint: string) => void;
  viewMode: "grid" | "list";
  currentlyRunning: string | null;
}

const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  title,
  endpoints,
  icon,
  results,
  loadingStates,
  copiedEndpoint,
  expandedEndpoint,
  onCopy,
  onReload,
  onToggleExpand,
  viewMode,
  currentlyRunning
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapse = useCallback(() => {
    setCollapsed(!collapsed);
  }, [collapsed]);

  const availableEndpoints = endpoints.filter(ep => results[ep] !== undefined);

  if (availableEndpoints.length === 0) return null;

  return (
    <div className="mb-8">
      <div 
        className="flex items-center justify-between mb-4 cursor-pointer"
        onClick={toggleCollapse}
      >
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-xl font-bold text-cyan-400">{title}</h2>
          <span className="text-sm text-gray-400">({availableEndpoints.length})</span>
        </div>
        <button 
          className="text-gray-400 hover:text-white"
          aria-label={collapsed ? "Expand section" : "Collapse section"}
        >
          {collapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        </button>
      </div>

      {!collapsed && (
        <LayoutGroup id={category}>
          <div className={
            viewMode === "grid" 
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
              : "flex flex-col gap-4"
          }>
            {availableEndpoints.map(endpoint => {
              const result = results[endpoint];
              const { cols, rows } = getCardSize(endpoint);
              const isExpanded = expandedEndpoint === endpoint;
              const isLoading = loadingStates[endpoint];

              return (
                <motion.div
                  key={endpoint}
                  layout
                  className={
                    viewMode === "grid" && !isExpanded 
                      ? `${cols > 1 ? 'sm:col-span-2' : ''} ${rows > 1 ? 'row-span-2' : ''}` 
                      : ''
                  }
                >
                  <ResultCard
                    endpoint={endpoint}
                    data={result!}
                    loading={isLoading}
                    copied={copiedEndpoint === endpoint}
                    expanded={isExpanded}
                    onCopy={(text) => onCopy(endpoint, text)}
                    onReload={() => onReload(endpoint)}
                    onToggleExpand={() => onToggleExpand(endpoint)}
                  />
                </motion.div>
              );
            })}
          </div>
        </LayoutGroup>
      )}
    </div>
  );
};

export default CategorySection;