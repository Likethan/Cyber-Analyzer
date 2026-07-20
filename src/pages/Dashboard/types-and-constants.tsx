// src/pages/Dashboard/types-and-constants.tsx

import React from "react";
import {
  Shield,
  List,
  Filter,
  Eye,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

// ------------------- Types -------------------

export type SeverityLevel = "low" | "medium" | "high" | "info";

// No `null` allowed — compatible with strict Record typing
export type ResultData = Record<string, string | Record<string, unknown>>;

export type EndpointResult = Record<string, unknown>;

export interface Category {
  title: string;
  endpoints: string[];
  icon?: React.ReactNode;
}

export interface EndpointMeta {
  title: string;
  description: string;
  priority: number;
  icon?: React.ReactNode;
}

export type CategoryMap = Record<string, EndpointMeta>;

// ------------------- Constants -------------------

export const BASE_URL = "http://127.0.0.1:5000/api";

export const endpointCategories: Record<string, Category> = {
  security: {
    title: "Security",
    endpoints: ["ssl", "http_security", "hsts", "phishing"],
    icon: <Shield className="w-5 h-5" />
  },
  infrastructure: {
    title: "Infrastructure",
    endpoints: ["ip", "dns", "open_ports", "server_info", "traceroute", "associated_hosts"],
    icon: <List className="w-5 h-5" />
  },
  metadata: {
    title: "Metadata",
    endpoints: ["whois", "domain_details", "carbon", "page_rank", "status"],
    icon: <Filter className="w-5 h-5" />
  },
  visual: {
    title: "Visual",
    endpoints: ["screenshot", "wayback"],
    icon: <Eye className="w-5 h-5" />
  }
};

export const endpointMeta: CategoryMap = {
  status: {
    title: "Status Check",
    description: "Website availability status",
    priority: 1
  },
  wayback: {
    title: "Wayback Machine",
    description: "Historical snapshots from Internet Archive",
    priority: 5
  },
  carbon: {
    title: "Carbon Footprint",
    description: "Environmental impact of the website",
    priority: 7
  },
  dns: {
    title: "DNS Records",
    description: "Domain Name System configuration",
    priority: 2
  },
  whois: {
    title: "WHOIS Data",
    description: "Domain registration information",
    priority: 4
  },
  hsts: {
    title: "HSTS Policy",
    description: "HTTP Strict Transport Security",
    priority: 5
  },
  http_security: {
    title: "HTTP Headers",
    description: "Security-related HTTP headers",
    priority: 3
  },
  open_ports: {
    title: "Open Ports",
    description: "Network ports accessible from outside",
    priority: 4
  },
  page_rank: {
    title: "Page Rank",
    description: "Website search engine ranking metrics",
    priority: 6
  },
  screenshot: {
    title: "Screenshot",
    description: "Visual snapshot of the website",
    priority: 2
  },
  server_info: {
    title: "Server Information",
    description: "Server location and configuration",
    priority: 3
  },
  ssl: {
    title: "SSL Certificate",
    description: "HTTPS certificate details and status",
    priority: 1
  },
  ip: {
    title: "IP Address",
    description: "Website's IP address information",
    priority: 2
  },
  traceroute: {
    title: "Traceroute",
    description: "Network path to the server",
    priority: 5
  },
  domain_details: {
    title: "Domain Details",
    description: "General domain information",
    priority: 3
  },
  phishing: {
    title: "Phishing Detection",
    description: "Analyzes if the URL is potentially a phishing site",
    priority: 1
  },
  associated_hosts: {
    title: "Associated Hosts",
    description: "Discovered subdomains and linked domains",
    priority: 4
  }
};

// ------------------- Helpers -------------------

export const allEndpoints: string[] = Object.values(endpointCategories).flatMap(
  category => category.endpoints
);

export const isDomainBased = (endpoint: string): boolean =>
  [
    "dns",
    "whois",
    "open_ports",
    "page_rank",
    "server_info",
    "ip",
    "traceroute",
    "domain_details",
    "associated_hosts"
  ].includes(endpoint);

export const severityColors: Record<SeverityLevel, string> = {
  info: "bg-blue-500/10 border-blue-500/30 text-blue-400",
  low: "bg-green-500/10 border-green-500/30 text-green-400",
  medium: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
  high: "bg-red-500/10 border-red-500/30 text-red-400"
};

export const severityIcons: Record<SeverityLevel, React.ReactNode> = {
  info: <CheckCircle className="w-4 h-4 text-blue-400" />,
  low: <CheckCircle className="w-4 h-4 text-green-400" />,
  medium: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
  high: <AlertTriangle className="w-4 h-4 text-red-400" />
};