import React from "react";
import { motion } from "framer-motion";
import {
  BarChart2,
  CheckCircle,
  Code,
  Layout,
  Zap,
  Award,
} from "lucide-react";

const cards = [
  {
    title: "Overview",
    icon: <Award className="w-10 h-10 text-white" />,
    content: "Cutting-edge security analysis for your website.",
    bg: "bg-gradient-to-r from-purple-600 to-indigo-600",
  },
  {
    title: "Key Features",
    icon: <Zap className="w-10 h-10 text-white" />,
    content: "Multi-endpoint scans, real-time progress, instant insights.",
    bg: "bg-gradient-to-r from-pink-500 to-red-500",
  },
  {
    title: "Tech Stack",
    icon: <Code className="w-10 h-10 text-white" />,
    content: "React, TypeScript, Tailwind, Framer Motion, Axios, & more.",
    bg: "bg-gradient-to-r from-green-500 to-teal-500",
  },
  {
    title: "Architecture",
    icon: <Layout className="w-10 h-10 text-white" />,
    content: "Modular components & robust API integration.",
    bg: "bg-gradient-to-r from-yellow-500 to-orange-500",
  },
  {
    title: "Dashboard",
    icon: <BarChart2 className="w-10 h-10 text-white" />,
    content: "Interactive, dynamic, and responsive UI.",
    bg: "bg-gradient-to-r from-blue-500 to-cyan-500",
  },
  {
    title: "Impact",
    icon: <CheckCircle className="w-10 h-10 text-white" />,
    content: "Actionable insights to secure and optimize your site.",
    bg: "bg-gradient-to-r from-indigo-500 to-violet-500",
  },
];

const ProjectDetails: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 text-white p-8"
    >
      {/* Hero Section */}
      <header className="text-center mb-12">
        <motion.h1
          initial={{ y: -30 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500"
        >
          Website Analyzer
        </motion.h1>
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-4 text-2xl font-medium text-gray-300"
        >
          The ultimate tool for website security & performance
        </motion.h2>
      </header>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.2, duration: 0.6 }}
            className={`p-6 rounded-xl shadow-2xl transform hover:scale-105 transition duration-300 ${card.bg}`}
          >
            <div className="flex items-center justify-center mb-4">
              {card.icon}
            </div>
            <h3 className="text-2xl font-bold mb-2 text-center">{card.title}</h3>
            <p className="text-center text-sm">{card.content}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ProjectDetails;