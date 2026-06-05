import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Heart, Sparkles as SparkIcon, History, RotateCw, Send, X } from "lucide-react";
import { FloatingHearts, Sparkles } from "@/components/FloatingHearts";
import { Roulette } from "@/components/Roulette";
import { WHEEL, randomPhrase, type Prize } from "@/lib/rewards";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Roleta do Casal" },
      { name: "description", content: "Uma brincadeira simples de casal." },
      { property: "og:title", content: "Roleta do Casal" },
      { property: "og:description", content: "Gire a roleta e veja no que vai dar." },
    ],
  }),
  component: Index,
});

const WHATSAPP = "5581994115126";
const HISTORY_KEY = "roleta_casal_historico";

type HistoryEntry = { date: string; label: string; short: string };

function Index() {
  const [screen, setScreen] = useState<"welcome" | "wheel" | "result">("welcome");
  const [spinning, setSpinning] = useState(false);
  const [target, setTarget] = useState<number | null>(null);
  const [prize, setPrize] = useState<Prize | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [phrase, setPhrase] = useState("Preparada?");

  useEffect(() => {
    setPhrase(randomPhrase());

    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const playClick = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();

      o.connect(g);
      g.connect(ctx.destination);
      o.type = "triangle";
      o.frequency.value = 760;

      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      o.start();
      o.stop(ctx.currentTime + 0.12);
    } catch {}
  };

  const playSpin = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const duration = 4.5;
      const o = ctx.createOscillator();
      const g = ctx.createGain();

      o.type = "square";
      o.connect(g);
      g.connect(ctx.destination);

      g.gain.value = 0.025;

      const start = ctx.currentTime;

      for (let t = 0; t < duration; t += 0.08) {
        o.frequency.setValueAtTime(360 + Math.random() * 160, start + t);
      }

      g.gain.setValueAtTime(0.025, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + duration);

      o.start(start);
      o.stop(start + duration);
    } catch {}
  };

  const spin = () => {
    if (spinning) return;

    playSpin();

    const idx = Math.floor(Math.random() * WHEEL.length);

    setTarget(idx);
    setSpinning(true);
  };

  const onRest = () => {
    if (target === null) return;

    const p = WHEEL[target];

    setPrize(p);
    setSpinning(false);
    playClick();
    fireConfetti();

    if (navigator.vibrate) navigator.vibrate([50, 30, 90]);

    const entry: HistoryEntry = {
      date: new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      label: p.label,
      short: p.short,
    };

    const next = [entry, ...history].slice(0, 50);

    setHistory(next);

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {}

    setTimeout(() => setScreen("result"), 600);
  };

  const sendWhats = () => {
    if (!prize) return;

    const data = new Date().toLocaleString("pt-BR");

    const msg =
      `🎡 Roleta do Casal\n\n` +
      `Resultado:\n${prize.label}\n\n` +
      `Data:\n${data}\n\n` +
      `Agora vou ter que cumprir isso 😂`;

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const playAgain = () => {
    setPrize(null);
    setTarget(null);
    setPhrase(randomPhrase());
    setScreen("wheel");
  };

  return (
    <main className="relative min-h-[100dvh] overflow-hidden">
      <Sparkles count={30} />
      <FloatingHearts count={10} />

      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 py-6">
        <AnimatePresence mode="wait">
          {screen === "welcome" && (
            <WelcomeScreen
              key="welcome"
              phrase={phrase}
              onContinue={() => {
                playClick();
                setScreen("wheel");
              }}
            />
          )}

          {screen === "wheel" && (
            <WheelScreen
              key="wheel"
              spinning={spinning}
              target={target}
              onSpin={spin}
              onRest={onRest}
              onHistory={() => setShowHistory(true)}
              phrase={phrase}
            />
          )}

          {screen === "result" && prize && (
            <ResultScreen
              key="result"
              prize={prize}
              onSend={sendWhats}
              onAgain={playAgain}
              onHistory={() => setShowHistory(true)}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showHistory && <HistoryModal history={history} onClose={() => setShowHistory(false)} />}
      </AnimatePresence>
    </main>
  );
}

function fireConfetti() {
  const colors = ["#ff3b6b", "#ff7aa8", "#ffd166", "#8b1e3f"];

  confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.6 },
    colors,
  });

  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      colors,
    });
  }, 200);

  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      colors,
    });
  }, 350);
}

function WelcomeScreen({ phrase, onContinue }: { phrase: string; onContinue: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-1 flex-col items-center justify-center text-center"
    >
      <motion.div
        animate={{ rotate: [0, -8, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="mb-5 text-6xl"
      >
        🎡
      </motion.div>

      <h1 className="font-display text-4xl leading-tight text-gradient-rose mb-3">
        Roleta do
        <br />
        Casal
      </h1>

      <p className="text-sm italic text-muted-foreground mb-8 px-4">"{phrase}"</p>

      <div className="glass-strong rounded-3xl p-6 mb-8 w-full">
        <p className="text-lg font-medium text-foreground/90 mb-3">Antes de começar...</p>

        <p className="text-base text-foreground/80 leading-relaxed">
          Aqui não tem mistério.
          <br />
          Girou, caiu, cumpriu.
          <br />
          <span className="text-gradient-gold font-medium">Sem reclamar depois 😏</span>
        </p>
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.03 }}
        onClick={onContinue}
        className="relative w-full rounded-2xl py-4 px-8 font-semibold text-base text-white overflow-hidden animate-pulse-glow"
        style={{ background: "var(--gradient-romantic)" }}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          <SparkIcon className="h-5 w-5" /> Começar brincadeira
        </span>
      </motion.button>
    </motion.section>
  );
}

function WheelScreen({
  spinning,
  target,
  onSpin,
  onRest,
  onHistory,
  phrase,
}: {
  spinning: boolean;
  target: number | null;
  onSpin: () => void;
  onRest: () => void;
  onHistory: () => void;
  phrase: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-1 flex-col"
    >
      <header className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-primary fill-primary" />
          <span className="font-display text-lg text-gradient-rose">Roleta do Casal</span>
        </div>

        <button onClick={onHistory} className="glass rounded-full p-2.5" aria-label="Histórico">
          <History className="h-4 w-4 text-foreground/80" />
        </button>
      </header>

      <div className="text-center mb-6 mt-2">
        <h2 className="font-display text-3xl text-gradient-gold mb-2">
          Gire a roleta
          <br />e tente a sorte
        </h2>

        <p className="text-sm text-muted-foreground">Pode cair coisa boa... ou não 😂</p>
      </div>

      <div className="my-4 flex-1 flex items-center justify-center">
        <Roulette spinning={spinning} targetIndex={target} onRest={onRest} />
      </div>

      <motion.button
        whileTap={{ scale: 0.94 }}
        disabled={spinning}
        onClick={onSpin}
        className="relative w-full rounded-2xl py-5 font-bold text-lg text-white mt-6 disabled:opacity-60"
        style={{
          background: spinning ? "var(--wine)" : "var(--gradient-romantic)",
          boxShadow: spinning ? "none" : "var(--shadow-glow)",
        }}
      >
        <span className="flex items-center justify-center gap-2">
          {spinning ? (
            <>
              <RotateCw className="h-5 w-5 animate-spin" /> Girando...
            </>
          ) : (
            <>
              <SparkIcon className="h-5 w-5" /> GIRAR
            </>
          )}
        </span>
      </motion.button>

      <p className="text-center text-xs italic text-muted-foreground mt-4 px-6">"{phrase}"</p>
    </motion.section>
  );
}

function ResultScreen({
  prize,
  onSend,
  onAgain,
  onHistory,
}: {
  prize: Prize;
  onSend: () => void;
  onAgain: () => void;
  onHistory: () => void;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-1 flex-col items-center justify-center text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -160 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.15, type: "spring", stiffness: 180 }}
        className="mb-4 text-7xl"
      >
        🎯
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="font-display text-4xl text-gradient-gold mb-2 tracking-wide"
      >
        Caiu isso aqui
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-sm text-muted-foreground mb-6"
      >
        Agora não tem como fugir:
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="glass-strong rounded-3xl p-7 mb-6 w-full animate-pulse-glow"
      >
        <p className="text-2xl font-display leading-snug text-foreground">{prize.label}</p>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-sm text-foreground/80 mb-6"
      >
        Manda o resultado pra <span className="text-gradient-rose font-semibold">Raylan</span> ver
        😂
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileTap={{ scale: 0.95 }}
        onClick={onSend}
        className="w-full rounded-2xl py-5 font-bold text-base text-white mb-3"
        style={{
          background: "linear-gradient(135deg, #25d366, #128c7e)",
          boxShadow: "0 0 30px rgba(37, 211, 102, 0.45)",
        }}
      >
        <span className="flex items-center justify-center gap-2">
          <Send className="h-5 w-5" /> Enviar no WhatsApp
        </span>
      </motion.button>

      <div className="flex gap-3 w-full">
        <button
          onClick={onAgain}
          className="glass-strong flex-1 rounded-2xl py-3.5 font-medium text-sm text-foreground/90"
        >
          <span className="flex items-center justify-center gap-2">
            <RotateCw className="h-4 w-4" /> Girar de novo
          </span>
        </button>

        <button
          onClick={onHistory}
          className="glass-strong flex-1 rounded-2xl py-3.5 font-medium text-sm text-foreground/90"
        >
          <span className="flex items-center justify-center gap-2">
            <History className="h-4 w-4" /> Histórico
          </span>
        </button>
      </div>
    </motion.section>
  );
}

function HistoryModal({ history, onClose }: { history: HistoryEntry[]; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "oklch(0.1 0.04 10 / 0.7)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong rounded-3xl p-6 w-full max-w-md max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-2xl text-gradient-rose">Histórico</h3>

          <button onClick={onClose} className="glass rounded-full p-2">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto -mx-2 px-2">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-10 text-sm italic">
              Ainda não tem nada aqui.
              <br />
              Gira a roleta primeiro 😄
            </p>
          ) : (
            <ul className="space-y-2">
              {history.map((h, i) => (
                <motion.li
                  key={`${h.date}-${h.short}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass rounded-2xl px-4 py-3 flex items-center gap-3"
                >
                  <span className="text-primary">✅</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{h.date}</span>
                  <span className="text-sm text-foreground/90 flex-1">{h.short}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
