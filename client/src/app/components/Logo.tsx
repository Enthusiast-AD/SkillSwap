import React from "react";

interface LogoProps {
  className?: string;
  tone?: "brand" | "light";
}

/**
 * Peersy geometric mark: two interlocking reciprocal arcs representing
 * two-way skill exchange. Crisp at 16px favicon up to full hero scale.
 */
export function Logo({ className = "w-8 h-8", tone = "brand" }: LogoProps) {
  const isLight = tone === "light";

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Peersy"
      role="img"
    >
      <rect
        width="36"
        height="36"
        rx="10"
        fill={isLight ? "rgba(255,255,255,0.16)" : "#2563EB"}
      />
      {isLight && (
        <rect
          x="0.5"
          y="0.5"
          width="35"
          height="35"
          rx="9.5"
          stroke="rgba(255,255,255,0.28)"
        />
      )}
      <path
        d="M11 14.5C11 11.4624 13.4624 9 16.5 9H22.25C23.7688 9 25 10.2312 25 11.75C25 13.2688 23.7688 14.5 22.25 14.5H16.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M25 21.5C25 24.5376 22.5376 27 19.5 27H13.75C12.2312 27 11 25.7688 11 24.25C11 22.7312 12.2312 21.5 13.75 21.5H19.5"
        stroke="#BFDBFE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="11" cy="18" r="2.2" fill="#FFFFFF" />
      <circle cx="25" cy="18" r="2.2" fill="#BFDBFE" />
    </svg>
  );
}

export function Wordmark({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <span
      className={`font-display font-semibold tracking-tight ${
        tone === "light" ? "text-white" : "text-slate-950"
      } ${className}`}
    >
      Peersy
    </span>
  );
}
