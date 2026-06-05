import { useEffect, useRef, useState } from "react";
import { WHEEL } from "@/lib/rewards";

const SLICE_COLORS = [
  "oklch(0.55 0.24 18)", // red
  "oklch(0.32 0.12 10)", // wine
  "oklch(0.72 0.18 5)", // rose
  "oklch(0.42 0.18 12)", // deep red
];

type Props = {
  spinning: boolean;
  targetIndex: number | null;
  onRest: () => void;
};

export function Roulette({ spinning, targetIndex, onRest }: Props) {
  const [rotation, setRotation] = useState(0);
  const prevSpinning = useRef(false);

  useEffect(() => {
    if (spinning && !prevSpinning.current && targetIndex !== null) {
      const slice = 360 / WHEEL.length;
      // Pointer is at top (12 o'clock). To bring targetIndex to top, slice center must be at 270 deg (or -90).
      const sliceCenter = targetIndex * slice + slice / 2;
      const turns = 6 + Math.floor(Math.random() * 3);
      const final = turns * 360 + (360 - sliceCenter) + 270;
      setRotation((r) => r + final - (r % 360));
      if (navigator.vibrate) navigator.vibrate([20, 40, 20, 40, 80]);
      const t = setTimeout(onRest, 5200);
      prevSpinning.current = true;
      return () => clearTimeout(t);
    }
    if (!spinning) prevSpinning.current = false;
  }, [spinning, targetIndex, onRest]);

  const slice = 360 / WHEEL.length;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[360px]">
      {/* Glow ring */}
      <div className="absolute inset-0 rounded-full animate-pulse-glow" />
      {/* Outer gold ring */}
      <div
        className="absolute inset-0 rounded-full p-[6px]"
        style={{ background: "var(--gradient-gold)", boxShadow: "var(--shadow-gold)" }}
      >
        <div
          className="relative h-full w-full rounded-full overflow-hidden"
          style={{ background: "var(--wine)" }}
        >
          <svg
            viewBox="-100 -100 200 200"
            className="h-full w-full transition-transform"
            style={{
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? "5s" : "0s",
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.18, 1)",
            }}
          >
            {WHEEL.map((prize, i) => {
              const start = (i * slice - 90) * (Math.PI / 180);
              const end = ((i + 1) * slice - 90) * (Math.PI / 180);
              const x1 = Math.cos(start) * 100;
              const y1 = Math.sin(start) * 100;
              const x2 = Math.cos(end) * 100;
              const y2 = Math.sin(end) * 100;
              const large = slice > 180 ? 1 : 0;
              const mid = (i * slice + slice / 2 - 90) * (Math.PI / 180);
              const tx = Math.cos(mid) * 62;
              const ty = Math.sin(mid) * 62;
              const rot = i * slice + slice / 2;
              const color = SLICE_COLORS[i % SLICE_COLORS.length];
              return (
                <g key={i}>
                  <path
                    d={`M0 0 L${x1} ${y1} A100 100 0 ${large} 1 ${x2} ${y2} Z`}
                    fill={color}
                    stroke="oklch(0.82 0.16 85)"
                    strokeWidth="0.6"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${rot} ${tx} ${ty})`}
                    fill="white"
                    fontSize="8"
                    fontWeight="600"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}
                  >
                    {prize.label.split(" ")[0]}
                  </text>
                </g>
              );
            })}
            <circle
              cx="0"
              cy="0"
              r="14"
              fill="oklch(0.82 0.16 85)"
              stroke="oklch(0.3 0.1 10)"
              strokeWidth="1.5"
            />
            <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="14">
              ❤
            </text>
          </svg>
        </div>
      </div>

      {/* Pointer */}
      <div className="absolute left-1/2 top-[-10px] -translate-x-1/2 z-10">
        <div
          className="h-0 w-0"
          style={{
            borderLeft: "16px solid transparent",
            borderRight: "16px solid transparent",
            borderTop: "28px solid oklch(0.82 0.16 85)",
            filter: "drop-shadow(0 4px 8px oklch(0.82 0.16 85 / 0.7))",
          }}
        />
      </div>
    </div>
  );
}
