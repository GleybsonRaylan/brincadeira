import { useEffect, useState } from "react";

type Heart = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

type Dot = {
  id: number;
  top: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
};

export function FloatingHearts({ count = 14 }: { count?: number }) {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    setHearts(
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 12 + Math.random() * 22,
        duration: 9 + Math.random() * 12,
        delay: Math.random() * 10,
        drift: (Math.random() - 0.5) * 120,
        opacity: 0.35 + Math.random() * 0.5,
      })),
    );
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="absolute animate-float-heart"
          style={
            {
              left: `${h.left}%`,
              fontSize: `${h.size}px`,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              opacity: h.opacity,
              "--drift": `${h.drift}px`,
              filter: "drop-shadow(0 0 8px oklch(0.72 0.2 15 / 0.6))",
            } as React.CSSProperties
          }
        >
          ❤
        </span>
      ))}
    </div>
  );
}

export function Sparkles({ count = 30 }: { count?: number }) {
  const [dots, setDots] = useState<Dot[]>([]);

  useEffect(() => {
    setDots(
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        delay: Math.random() * 3,
        duration: 2 + Math.random() * 3,
      })),
    );
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {dots.map((d) => (
        <span
          key={d.id}
          className="absolute rounded-full bg-white animate-shimmer"
          style={{
            top: `${d.top}%`,
            left: `${d.left}%`,
            width: `${d.size}px`,
            height: `${d.size}px`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
            boxShadow: "0 0 6px white, 0 0 12px oklch(0.82 0.16 85 / 0.7)",
          }}
        />
      ))}
    </div>
  );
}
