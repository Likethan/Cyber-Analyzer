import React from "react";

const DynamicGridSquares: React.FC = () => {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-0 opacity-10 animate-pulse"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    />
  );
};

export default DynamicGridSquares;