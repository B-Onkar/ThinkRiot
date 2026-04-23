const BottomGlassCard = () => {
  return (
    <div className="absolute w-[25%] h-[6%] bottom-4 right-4 flex items-center justify-center z-0">
      
      {/* Glass base */}
      <div
        className="absolute inset-0 rounded-[20px]"
        style={{
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255, 255, 255, 0.35)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.08)",
        }}
      />

      {/* Gradient overlay (separate layer) */}
      <div
        className="absolute inset-0 rounded-[20px] pointer-events-none"
        style={{
          background:
            "linear-gradient(to left, rgba(0,0,0,0.6), rgba(0,0,0,0))",
        }}
      />

      {/* Content */}
      <p className="relative text-2xl font-bold text-white">
        Debate. Learn. Evolve.
      </p>
    </div>
  );
};

export default BottomGlassCard;

// const BottomGlassCard = () => {
//   return (
//     <div
//       className="absolute w-[25%] h-[6%] bottom-4 right-4 flex items-center justify-center z-0"
//       style={{
//           borderRadius: "20px",
//           background: "linear-gradient(to left, rgba(0,0,0,0.6), rgba(0,0,0,0)), rgba(255, 255, 255, 0.25)",
//           backdropFilter: "blur(16px)",
//           WebkitBackdropFilter: "blur(16px)",
//           border: "1px solid rgba(255, 255, 255, 0.35)",
//           boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
//       }}
//     >
//         <p className="text-2xl font-bold">Debate. Learn. Evolve.</p>
//     </div>
//   )
// }

// export default BottomGlassCard