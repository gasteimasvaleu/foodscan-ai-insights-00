import { useEffect, useRef, useState } from 'react';

/** Animated number that counts up from 0 to `value` on mount/change. */
export const useCountUp = (value: number, duration = 900) => {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !Number.isFinite(value)) { setDisplay(value); fromRef.current = value; return; }
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(from + (value - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
};

export const CountUp = ({ value, decimals = 0, comma = true, grouped = false }: { value: number; decimals?: number; comma?: boolean; grouped?: boolean }) => {
  const v = useCountUp(value);
  if (grouped) {
    return <>{v.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
  }
  const s = v.toFixed(decimals);
  return <>{comma ? s.replace('.', ',') : s}</>;
};

/** Soft blurred "aurora" glows + subtle grain, placed inside a relative overflow-hidden card. */
export const MetricAurora = ({ tone = 'light' }: { tone?: 'light' | 'primary' }) => {
  const glow = tone === 'primary' ? 'bg-primary/25' : 'bg-white/25';
  const glow2 = tone === 'primary' ? 'bg-primary/15' : 'bg-white/15';
  return (
    <>
      <div aria-hidden className={`pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full ${glow} blur-3xl`} />
      <div aria-hidden className={`pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full ${glow2} blur-3xl`} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: 'radial-gradient(hsl(0 0% 100%) 1px, transparent 1px)', backgroundSize: '6px 6px' }}
      />
    </>
  );
};

export const MetricHeader = ({ title, badge, dark = false }: { title: string; badge?: string; dark?: boolean }) => (
  <div className="relative flex items-center justify-between mb-2">
    <div className="flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? 'bg-primary' : 'bg-white'} shadow-[0_0_8px_currentColor]`} />
      <p className={`${dark ? 'text-foreground/80' : 'text-white/90'} text-[11px] font-semibold uppercase tracking-wider`}>{title}</p>
    </div>
    {badge && (
      <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 backdrop-blur-md border ${dark ? 'bg-white/60 border-white/80 text-foreground/70' : 'bg-white/20 border-white/30 text-white'}`}>
        {badge}
      </span>
    )}
  </div>
);

export const metricTile = 'rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md shadow-[inset_0_1px_0_hsl(0_0%_100%/0.25)]';
export const metricTileLight = 'rounded-2xl bg-white/60 border border-white/80 backdrop-blur-md shadow-sm';
export const metricBtn = 'relative z-10 bg-white text-primary shadow-[0_6px_16px_-6px_hsl(0_0%_0%/0.35)] hover:bg-white/90 active:scale-95 disabled:opacity-50 transition-all rounded-full font-bold flex items-center justify-center gap-1';
