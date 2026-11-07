

import React from "react";

export function HeroVisual() {
  return (
    <div className="relative w-full max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto aspect-square sm:aspect-[4/3] flex items-center justify-center select-none overflow-hidden">
      {/* Dynamic Background Planes & Energy Circles */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Deep blue concentric orbital rings */}
        <div className="absolute w-[90%] h-[90%] rounded-full border border-electric-blue/15 animate-[spin_60s_linear_infinite]" />
        <div className="absolute w-[70%] h-[70%] rounded-full border border-dashed border-electric-blue/25 animate-[spin_40s_linear_infinite_reverse]" />
        <div className="absolute w-[48%] h-[48%] rounded-full border border-electric-blue/30" />

        {/* Diagonal aerodynamic guide lines */}
        <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-electric-blue/20 to-transparent rotate-[-25deg]" />
        <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-hot-orange/30 to-transparent rotate-[35deg]" />
      </div>

      {/* Main SVG Telemetry & Geometry Matrix */}
      <svg aria-label="Ilustración conceptual, no representa datos ni rendimientos reales" role="img"
        className="w-full h-full relative z-10 p-4"
        viewBox="0 0 600 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradients */}
          <linearGradient
            id="curveGradient"
            x1="0%"
            y1="100%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#2638D9" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#2638D9" stopOpacity="1" />
            <stop offset="100%" stopColor="#FF6A00" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2638D9" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2638D9" stopOpacity="0" />
          </linearGradient>

          <pattern
            id="dotPattern"
            x="0"
            y="0"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="#2638D9" fillOpacity="0.15" />
          </pattern>
        </defs>

        {/* Coordinate Grid Background */}
        <rect x="50" y="40" width="500" height="340" fill="url(#dotPattern)" />
        <rect
          x="50"
          y="40"
          width="500"
          height="340"
          stroke="#C5D0F8"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Axes & Technical Calipers */}
        <line
          x1="50"
          y1="380"
          x2="550"
          y2="380"
          stroke="#101B73"
          strokeWidth="1.5"
        />
        <line
          x1="50"
          y1="40"
          x2="50"
          y2="380"
          stroke="#101B73"
          strokeWidth="1.5"
        />

        {/* Axis Ticks and Labels (DM Mono) */}
        <text
          x="50"
          y="400"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
        >
          T+0
        </text>
        <text
          x="175"
          y="400"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
        >
          T+5Y
        </text>
        <text
          x="300"
          y="400"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
        >
          T+15Y
        </text>
        <text
          x="425"
          y="400"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
        >
          T+25Y
        </text>
        <text
          x="530"
          y="400"
          fill="#2638D9"
          fontSize="10"
          fontWeight="bold"
          fontFamily="var(--font-dm-mono)"
        >
          T+30Y
        </text>

        <text
          x="32"
          y="380"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
          textAnchor="end"
        >
          $0
        </text>
        <text
          x="32"
          y="270"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
          textAnchor="end"
        >
          50K
        </text>
        <text
          x="32"
          y="160"
          fill="#707DA8"
          fontSize="10"
          fontFamily="var(--font-dm-mono)"
          textAnchor="end"
        >
          150K
        </text>
        <text
          x="32"
          y="55"
          fill="#FF6A00"
          fontSize="10"
          fontWeight="bold"
          fontFamily="var(--font-dm-mono)"
          textAnchor="end"
        >
          350K
        </text>

        {/* Compounding Area Fill */}
        <path
          d="M 50 380 Q 240 370 360 260 T 520 70 L 520 380 Z"
          fill="url(#areaGradient)"
        />

        {/* Primary High-Speed Trajectory Path (Electric Blue to Hot Orange) */}
        <path
          d="M 50 380 Q 240 370 360 260 T 520 70"
          stroke="url(#curveGradient)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Linear Savings Baseline (Comparison Trajectory) */}
        <line
          x1="50"
          y1="380"
          x2="520"
          y2="240"
          stroke="#707DA8"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        {/* Trajectory Key Points */}
        <circle cx="240" cy="355" r="4" fill="#2638D9" />
        <circle
          cx="360"
          cy="260"
          r="5"
          fill="#2638D9"
          stroke="#EEF1FF"
          strokeWidth="2"
        />
        <circle
          cx="450"
          cy="155"
          r="5"
          fill="#2638D9"
          stroke="#EEF1FF"
          strokeWidth="2"
        />

        {/* Apex Hot Orange Trajectory Point */}
        <circle
          cx="520"
          cy="70"
          r="7"
          fill="#FF6A00"
          className="animate-ping"
          opacity="0.4"
        />
        <circle
          cx="520"
          cy="70"
          r="6"
          fill="#FF6A00"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Target Tangent Vector Indicator */}
        <line
          x1="480"
          y1="120"
          x2="550"
          y2="30"
          stroke="#FF6A00"
          strokeWidth="1.5"
        />
        <circle cx="550" cy="30" r="2.5" fill="#FF6A00" />

        {/* Technical Coordinate Callout Overlay 1 (Mid Point) */}
        <g transform="translate(240, 210)">
          <rect x="0" y="0" width="130" height="42" fill="#0A0F2E" rx="2" />
          <line x1="0" y1="0" x2="0" y2="42" stroke="#2638D9" strokeWidth="3" />
          <text
            x="12"
            y="16"
            fill="#94A3D3"
            fontSize="8.5"
            fontFamily="var(--font-dm-mono)"
          >
            T+15Y // EXPONENTIAL
          </text>
          <text
            x="12"
            y="32"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="bold"
            fontFamily="var(--font-dm-mono)"
          >
            US$ 84,200
          </text>
        </g>
        <line
          x1="305"
          y1="252"
          x2="360"
          y2="260"
          stroke="#0A0F2E"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {/* Technical Coordinate Callout Overlay 2 (Apex Horizon) */}
        <g transform="translate(370, 48)">
          <rect
            x="0"
            y="0"
            width="145"
            height="46"
            fill="#FFFFFF"
            stroke="#C5D0F8"
            strokeWidth="1"
            rx="2"
            filter="drop-shadow(0 4px 12px rgba(10,15,46,0.08))"
          />
          <line x1="0" y1="0" x2="4" y2="0" stroke="#FF6A00" strokeWidth="4" />
          <text
            x="12"
            y="18"
            fill="#707DA8"
            fontSize="8.5"
            fontFamily="var(--font-dm-mono)"
          >
            OBJETIVO T+30Y
          </text>
          <text
            x="12"
            y="36"
            fill="#0A0F2E"
            fontSize="14"
            fontWeight="bold"
            fontFamily="var(--font-dm-mono)"
          >
            US$ 342,850
          </text>
          <text
            x="110"
            y="36"
            fill="#FF6A00"
            fontSize="10"
            fontWeight="bold"
            fontFamily="var(--font-dm-mono)"
          >
            ▲ 8.4x
          </text>
        </g>

        {/* Telemetry Corner Markings */}
        <text
          x="60"
          y="60"
          fill="#101B73"
          fontSize="9"
          fontWeight="bold"
          fontFamily="var(--font-dm-mono)"
        >
          SYS_MODEL // COMPOUND_V1
        </text>
        <text
          x="60"
          y="74"
          fill="#707DA8"
          fontSize="8"
          fontFamily="var(--font-dm-mono)"
        >
          INFLATION_ADJUSTED: TRUE
        </text>
      </svg>
    </div>
  );
}
