// src/pages/Dashboard/utility-functions.tsx

import { SeverityLevel } from "./types-and-constants";

export const getSeverityLevel = (endpoint: string, data: unknown): SeverityLevel => {
  if (endpoint === "ssl") {
    if (typeof data === "object" && data !== null) {
      const sslData = data as Record<string, unknown>;
      if ("valid" in sslData && !sslData.valid) {
        return "high";
      }
      if ("expires_in_days" in sslData && typeof sslData.expires_in_days === "number") {
        return sslData.expires_in_days < 7 ? "high" : sslData.expires_in_days < 30 ? "medium" : "low";
      }
    }
  }
  
  if (endpoint === "http_security") {
    if (typeof data === "object" && data !== null) {
      const securityData = data as Record<string, string>;
      const keyHeaders = [
        'Strict-Transport-Security',
        'Content-Security-Policy',
        'X-Frame-Options',
        'X-Content-Type-Options'
      ];
      let missingCount = 0;
      keyHeaders.forEach(header => {
        if (!securityData[header] || securityData[header] === 'Not Present') {
          missingCount++;
        }
      });
      return missingCount >= 3 ? "high" : missingCount >= 1 ? "medium" : "low";
    }
  }
  
  if (endpoint === "open_ports") {
    if (typeof data === "object" && data !== null) {
      const portsData = data as { open_ports?: number[] };
      const openList = portsData.open_ports || [];
      const riskyPorts = [21, 23, 445, 3389];
      if (openList.some(p => riskyPorts.includes(p))) {
        return "high";
      }
      return openList.length > 3 ? "medium" : "low";
    }
  }
  
  if (endpoint === "hsts") {
    if (typeof data === "object" && data !== null) {
      const hstsData = data as { compatible?: boolean };
      return hstsData.compatible ? "low" : "high";
    }
  }

  if (endpoint === "carbon") {
    if (typeof data === "object" && data !== null) {
      const carbonData = data as { co2_per_page_view?: number };
      const co2 = carbonData.co2_per_page_view ?? 0;
      return co2 > 1.5 ? "high" : co2 > 0.5 ? "medium" : "low";
    }
  }
  
  // Add phishing detection severity level logic
  if (endpoint === "phishing") {
    if (typeof data === "object" && data !== null && "prediction" in data) {
      const prediction = (data as { prediction: string }).prediction;
      return prediction === "phishing" ? "high" : "low";
    }
    return "info";
  }
  
  // Default severities based on endpoint
  const highSeverityEndpoints: string[] = [];
  const mediumSeverityEndpoints = ["traceroute"];
  const infoEndpoints = ["screenshot", "wayback", "whois", "domain_details", "status", "page_rank", "ip", "dns", "server_info", "associated_hosts"];
  
  if (highSeverityEndpoints.includes(endpoint)) return "high";
  if (mediumSeverityEndpoints.includes(endpoint)) return "medium";
  if (infoEndpoints.includes(endpoint)) return "info";
  
  return "low";
};

// Add the getCardSize function but remove the unused data parameter
export const getCardSize = (endpoint: string): { cols: number; rows: number } => {
  // Default size
  const defaultSize = { cols: 1, rows: 1 };
  
  // Determine sizes based on endpoint types
  switch (endpoint) {
    case "screenshot":
    case "wayback":
      return { cols: 2, rows: 2 }; // Large cards for visual content
      
    case "whois":
    case "traceroute":
    case "dns":
      return { cols: 2, rows: 1 }; // Wide cards for detailed text data
      
    case "ssl":
    case "http_security":
    case "open_ports":
    case "phishing":
      // These might need more space depending on content
      return { cols: 1, rows: 1 };
      
    default:
      return defaultSize;
  }
};

export const calculateSecurityScore = (results: Record<string, any>): number => {
  let score = 100;
  
  // 1. SSL check (max penalty: -25)
  const ssl = results.ssl;
  if (ssl && typeof ssl === 'object') {
    if (ssl.valid === false) {
      score -= 25;
    } else {
      const days = ssl.expires_in_days;
      if (typeof days === 'number') {
        if (days < 7) score -= 15;
        else if (days < 30) score -= 5;
      }
    }
  } else if (results.ssl === "Error fetching data") {
    score -= 10;
  }
  
  // 2. HSTS check (max penalty: -15)
  const hsts = results.hsts;
  if (hsts && typeof hsts === 'object') {
    if (hsts.compatible === false) {
      score -= 15;
    }
  } else if (results.hsts === "Error fetching data") {
    score -= 5;
  }
  
  // 3. HTTP Security Headers check (max penalty: -20, -4 per missing key header)
  const http = results.http_security;
  if (http && typeof http === 'object') {
    const keyHeaders = [
      'Strict-Transport-Security',
      'Content-Security-Policy',
      'X-Frame-Options',
      'X-Content-Type-Options',
      'Referrer-Policy'
    ];
    let missingCount = 0;
    keyHeaders.forEach(header => {
      if (!http[header] || http[header] === 'Not Present') {
        missingCount++;
      }
    });
    score -= missingCount * 4;
  } else if (results.http_security === "Error fetching data") {
    score -= 10;
  }
  
  // 4. Open Ports (max penalty: -15)
  const ports = results.open_ports;
  if (ports && typeof ports === 'object') {
    const openList = ports.open_ports || [];
    const riskyPorts = [21, 22, 23, 25, 445, 3389, 3306];
    const openRisky = openList.filter((p: number) => riskyPorts.includes(p));
    if (openRisky.length > 0) {
      score -= Math.min(15, openRisky.length * 5);
    }
  }
  
  // 5. Phishing detection (max penalty: -15)
  const phishing = results.phishing;
  if (phishing && typeof phishing === 'object') {
    if (phishing.prediction === 'phishing') {
      score -= 15;
    }
  }
  
  // 6. Up/Down Status (max penalty: -10)
  const status = results.status;
  if (typeof status === 'string') {
    if (!status.includes('✅') && !status.includes('UP')) {
      score -= 10;
    }
  }
  
  return Math.max(0, Math.min(100, score));
};