// Navbar.tsx
import React, { useState } from "react";
import { Shield, Menu, X, Sun, Moon } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light") {
      document.body.classList.add("light-theme");
      return true;
    }
    return false;
  });

  const toggleTheme = () => {
    setIsLightTheme((prev) => {
      const next = !prev;
      if (next) {
        document.body.classList.add("light-theme");
        localStorage.setItem("theme", "light");
      } else {
        document.body.classList.remove("light-theme");
        localStorage.setItem("theme", "dark");
      }
      return next;
    });
  };

  return (
    <nav className="bg-gray-900 border-b border-gray-700 shadow-lg relative z-40">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-cyan-500" />
            <span className="text-xl font-semibold tracking-wide text-white">
              CyberAnalyzer
            </span>
          </Link>

          {/* Navigation Links (Desktop) */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-300 hover:text-cyan-400 transition">
              Home
            </Link>
            <Link to="/about" className="text-gray-300 hover:text-cyan-400 transition">
              About
            </Link>
            <button
              onClick={toggleTheme}
              className="text-gray-300 hover:text-cyan-400 transition p-2 rounded-md hover:bg-gray-800"
              title={isLightTheme ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {isLightTheme ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>

          {/* Hamburger Menu Toggle (Mobile) */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-300 hover:text-white p-2 rounded-md transition"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-gray-900 border-b border-gray-750 px-6 py-4 space-y-3 shadow-inner">
          <Link
            to="/"
            onClick={() => setIsMenuOpen(false)}
            className="block text-gray-300 hover:text-cyan-400 transition text-sm font-medium"
          >
            Home
          </Link>
          <Link
            to="/about"
            onClick={() => setIsMenuOpen(false)}
            className="block text-gray-300 hover:text-cyan-400 transition text-sm font-medium"
          >
            About
          </Link>
          <div className="border-t border-gray-800 pt-3">
            <button
              onClick={() => {
                toggleTheme();
                setIsMenuOpen(false);
              }}
              className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition text-sm font-medium"
            >
              {isLightTheme ? (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
