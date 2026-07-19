export default function AuroraBackground() {
  return (
    <div className="aurora-bg" aria-hidden="true">
      <div
        className="aurora-blob animate-drift"
        style={{
          top: "-10%",
          left: "-10%",
          width: "55vw",
          height: "55vw",
          background: "#FF6FB5",
          animationDelay: "0s",
        }}
      />
      <div
        className="aurora-blob animate-drift"
        style={{
          top: "10%",
          right: "-15%",
          width: "50vw",
          height: "50vw",
          background: "#8B5CF6",
          animationDelay: "-6s",
        }}
      />
      <div
        className="aurora-blob animate-drift"
        style={{
          bottom: "-20%",
          left: "20%",
          width: "45vw",
          height: "45vw",
          background: "#5EEAD4",
          animationDelay: "-12s",
          opacity: 0.35,
        }}
      />
      {/* subtle grain/noise overlay for premium texture */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.03]">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  );
}
