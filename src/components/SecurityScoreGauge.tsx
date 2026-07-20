// src/components/SecurityScoreGauge.tsx
import React from 'react';
import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface SecurityScoreGaugeProps {
  score: number;
}

const SecurityScoreGauge: React.FC<SecurityScoreGaugeProps> = ({ score }) => {
  // Determine grade letter and colors
  let grade = 'F';
  let gradeColor = 'text-red-500';
  let strokeColor = '#f43f5e'; // rose-500
  let glowColor = 'shadow-red-500/20 border-red-500/20 bg-red-950/10';
  let statusText = 'Critical Security Issues Found';

  if (score >= 90) {
    grade = 'A';
    gradeColor = 'text-emerald-400';
    strokeColor = '#34d399'; // emerald-400
    glowColor = 'shadow-emerald-500/20 border-emerald-500/20 bg-emerald-950/10';
    statusText = 'Excellent Security Posture';
  } else if (score >= 80) {
    grade = 'B';
    gradeColor = 'text-green-400';
    strokeColor = '#4ade80'; // green-400
    glowColor = 'shadow-green-500/20 border-green-500/20 bg-green-950/10';
    statusText = 'Strong Security Configuration';
  } else if (score >= 70) {
    grade = 'C';
    gradeColor = 'text-yellow-400';
    strokeColor = '#fbbf24'; // yellow-400
    glowColor = 'shadow-yellow-500/20 border-yellow-500/20 bg-yellow-950/10';
    statusText = 'Moderate Security Concerns';
  } else if (score >= 60) {
    grade = 'D';
    gradeColor = 'text-orange-400';
    strokeColor = '#fb923c'; // orange-400
    glowColor = 'shadow-orange-500/20 border-orange-500/20 bg-orange-950/10';
    statusText = 'Significant Security Gaps';
  }

  // Radial progress calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row items-center gap-6 transition-all duration-300 ${glowColor}`}>
      {/* Radial Gauge SVG */}
      <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-gray-800"
            strokeWidth="10"
            fill="transparent"
          />
          {/* Animated progress circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke={strokeColor}
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-4xl font-extrabold tracking-tight ${gradeColor}`}>{grade}</span>
          <span className="text-xs font-semibold text-gray-400 mt-0.5">{score} / 100</span>
        </div>
      </div>

      {/* Score Description & Badges */}
      <div className="text-center md:text-left flex-1 space-y-2">
        <div className="flex items-center justify-center md:justify-start gap-2">
          {score >= 80 ? (
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          ) : score >= 60 ? (
            <Shield className="w-6 h-6 text-yellow-400" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-red-500" />
          )}
          <h3 className="text-xl font-bold text-white tracking-wide">Overall Security Grade</h3>
        </div>
        <p className="text-sm font-medium text-gray-300">{statusText}</p>
        <p className="text-xs text-gray-400 leading-relaxed max-w-lg">
          This grade represents a compiled rating based on SSL certificate health, HSTS implementation, security-related HTTP headers, risky open network ports, and direct phishing evaluation patterns.
        </p>
      </div>
    </div>
  );
};

export default SecurityScoreGauge;
