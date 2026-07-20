import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import About from "./pages/About";
import Navbar from "./components/Navbar";
import { ToastProvider } from "./context/ToastContext";

const App: React.FC = () => {
  return (
    <ToastProvider>
      <Router>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

        body {
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
          background-size: 200% 200%;
          animation: gradientBG 15s ease infinite;
          margin: 0;
          padding: 0;
        }

        @keyframes gradientBG {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .bg-texture {
          background-image: radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 10px 10px;
        }
      `}</style>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
      </Routes>
      </Router>
    </ToastProvider>
  );
};

export default App;
