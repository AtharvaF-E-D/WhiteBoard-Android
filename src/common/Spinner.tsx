import React from "react";

const Spinner: React.FC = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px",
      }}
      role="status"
      aria-live="polite"
    >
      <div
        style={{
          width: "48px",
          height: "48px",
          border: "4px solid #3498db",
          borderRadius: "50%",
          borderTopColor: "transparent",
          animation: "spin 1s linear infinite",
        }}
      ></div>

      <p
        style={{
          marginTop: "12px",
          fontSize: "14px",
          color: "#3498db",
          fontWeight: 500,
          fontFamily: "Arial, sans-serif",
        }}
      >
        Loading...
      </p>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Spinner;
