import React from 'react'

const FrostedGlassCard = () => {
  return (
    <div
        className="absolute -inset-8 pointer-events-none z-0"
        style={{
            borderRadius: "30px",
            background: "rgba(255, 255, 255, 0.25)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(255, 255, 255, 0.35)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
        }}
    />
  )
}

export default FrostedGlassCard