import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CountUp, MetricAurora, metricTile } from '@/components/metrics/MetricShell';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Droplet, Plus, Trophy } from 'lucide-react';
import { BentoCard } from '@/components/home/BentoCard';
import { toast } from 'sonner';

const QUICK_ADDS = [200, 300, 500];
const DAY_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']; // seg→dom

const formatDateOnly = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Index 0 = segunda, 6 = domingo
const getDayIndex = (d: Date) => {
  const js = d.getDay(); // 0 = dom
  return (js + 6) % 7;
};

const getMonday = (d: Date) => {
  const m = new Date(d);
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - getDayIndex(m));
  return m;
};

interface DailyHydrationSummaryCardProps {
  variant?: 'slide' | 'bento';
}

export const DailyHydrationSummaryCard = ({ variant = 'slide' }: DailyHydrationSummaryCardProps) => {
  const isBento = variant === 'bento';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [goalMl, setGoalMl] = useState(3000);
  const [consumedMl, setConsumedMl] = useState(0);
  const [weekly, setWeekly] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]); // ml por dia
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState<number | null>(null);

  const todayIdx = getDayIndex(new Date());

  const fetchData = async () => {
    if (!user?.id) return;
    const today = new Date();
    const monday = getMonday(today);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const mondayISO = formatDateOnly(monday);
    const sundayISO = formatDateOnly(sunday);
    const todayISO = formatDateOnly(today);

    const [profileRes, hydrationRes] = await Promise.all([
      supabase.from('profiles').select('hydration_goal_ml').eq('id', user.id).single(),
      supabase
        .from('hydration_records')
        .select('hydration_impact_ml, consumption_date')
        .eq('user_id', user.id)
        .gte('consumption_date', mondayISO)
        .lte('consumption_date', sundayISO),
    ]);

    if (profileRes.data?.hydration_goal_ml) setGoalMl(profileRes.data.hydration_goal_ml);

    const week = [0, 0, 0, 0, 0, 0, 0];
    let todaySum = 0;
    if (hydrationRes.data) {
      for (const r of hydrationRes.data as Array<{ hydration_impact_ml: number; consumption_date: string }>) {
        const [y, mo, da] = r.consumption_date.split('-').map(Number);
        const dt = new Date(y, mo - 1, da);
        const idx = getDayIndex(dt);
        const val = Number(r.hydration_impact_ml) || 0;
        if (idx >= 0 && idx < 7) week[idx] += val;
        if (r.consumption_date === todayISO) todaySum += val;
      }
    }
    setWeekly(week);
    setConsumedMl(todaySum);
    setLoading(false);
  };

  useEffect(() => {
    if (!user?.id) return;
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const percentage = Math.min(Math.round((consumedMl / goalMl) * 100), 100);
  const goalReached = consumedMl >= goalMl && goalMl > 0;

  const quickAdd = async (e: React.MouseEvent, ml: number) => {
    e.stopPropagation();
    if (!user || adding !== null) return;
    setAdding(ml);
    setConsumedMl((prev) => prev + ml);
    setWeekly((prev) => {
      const next = [...prev];
      next[todayIdx] = (next[todayIdx] || 0) + ml;
      return next;
    });
    const now = new Date();
    const { error } = await supabase.from('hydration_records').insert({
      user_id: user.id,
      beverage_key: 'water',
      beverage_name: 'Água',
      volume_ml: ml,
      calories: 0,
      hydration_factor: 100,
      hydration_impact_ml: ml,
      consumed_at: now.toISOString(),
      consumption_date: formatDateOnly(now),
    } as never);
    setAdding(null);
    if (error) {
      setConsumedMl((prev) => prev - ml);
      setWeekly((prev) => {
        const next = [...prev];
        next[todayIdx] = Math.max(0, (next[todayIdx] || 0) - ml);
        return next;
      });
      toast.error('Erro ao registrar');
    } else {
      toast.success(`+${ml}ml registrados 💧`);
    }
  };

  if (loading) {
    return (
      <div className={`w-full bg-gradient-to-br from-blue-400 via-cyan-400 to-teal-500 flex items-center justify-center ${isBento ? 'min-h-[320px] rounded-3xl shadow-bento' : 'h-full'}`}>
        <div className="animate-pulse text-white/80 text-sm">Carregando...</div>
      </div>
    );
  }

  // Bottle fill height (visual)
  const BOTTLE_W = 56;
  const BOTTLE_H = 110;
  const BODY_TOP = 22;
  const BODY_BOTTOM = 108;
  const BODY_RANGE = BODY_BOTTOM - BODY_TOP;
  const fillY = BODY_BOTTOM - (percentage / 100) * BODY_RANGE;

  const bgClass = goalReached
    ? 'bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500'
    : 'bg-gradient-to-br from-blue-400 via-cyan-400 to-teal-500';

  if (isBento) {
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (percentage / 100) * circumference;

    return (
      <BentoCard
        tone="hydration"
        onClick={() => navigate('/hidratacao')}
        className="min-h-[320px] w-full cursor-pointer p-4 hover:shadow-bento-lg"
        aria-label="Abrir Hidratação"
      >
        <MetricAurora />
        <div className="relative flex items-center justify-between gap-2">
          <p className="text-base text-bento-on">Hidratação</p>
          {goalReached && <Trophy className="h-4 w-4 text-bento-on" />}
        </div>

        <div className="relative mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl min-[420px]:text-4xl font-black leading-none text-bento-on"><CountUp value={percentage} /></span>
              <span className="text-lg font-semibold text-bento-on/75">%</span>
            </div>
            <p className="mt-2 flex flex-wrap gap-x-1 text-[12px] leading-tight text-bento-on/80">
              <span className="whitespace-nowrap"><CountUp value={consumedMl} /></span>
              <span className="whitespace-nowrap">/ {goalMl} ml</span>
            </p>
          </div>
          <div className="relative h-16 w-16 min-[420px]:h-[76px] min-[420px]:w-[76px] shrink-0">
            <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
              <circle cx="38" cy="38" r={radius} fill="none" stroke="hsl(var(--bento-glass) / 0.2)" strokeWidth="6" />
              <circle
                cx="38" cy="38" r={radius} fill="none" stroke="hsl(var(--bento-glass))" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={circumference} strokeDashoffset={dashOffset} className="transition-all duration-700"
              />
            </svg>
            <Droplet className="absolute inset-0 m-auto h-5 w-5 text-bento-on" />
          </div>
        </div>

        <div className="relative mt-4 rounded-2xl border border-bento-glass/20 bg-bento-glass/15 px-3 py-2 backdrop-blur-md">
          <div className="flex h-12 items-end justify-between gap-1.5">
            {weekly.map((ml, i) => {
              const rawPct = goalMl > 0 ? (ml / goalMl) * 100 : 0;
              const heightPct = ml > 0 ? Math.max(8, Math.min(100, rawPct)) : 4;
              return (
                <div key={i} className="relative h-full w-2 overflow-hidden rounded-full bg-bento-glass/20">
                  <div
                    className={`absolute bottom-0 w-full rounded-full ${i === todayIdx ? 'bg-bento-on' : 'bg-bento-on/75'}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between gap-1">
            {DAY_LABELS.map((label, i) => (
              <span key={i} className={`w-2 text-center text-[9px] ${i === todayIdx ? 'font-bold text-bento-on' : 'text-bento-on/65'}`}>{label}</span>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-3 flex items-center gap-1.5">
          {QUICK_ADDS.map((ml) => (
            <button
              key={ml}
              onClick={(e) => quickAdd(e, ml)}
              disabled={adding !== null}
              className="flex-1 rounded-full border border-bento-glass/30 bg-bento-glass/20 px-1 py-1.5 text-[11px] font-bold text-bento-on backdrop-blur-md transition-all hover:bg-bento-glass/30 active:scale-95 disabled:opacity-50"
              aria-label={`Adicionar ${ml}ml`}
            >
              +{ml}
            </button>
          ))}
        </div>
      </BentoCard>
    );
  }

  return (
    <div
      className={`w-full h-full ${bgClass} flex flex-col px-3 pt-2.5 pb-6 cursor-pointer relative overflow-hidden transition-colors duration-500`}
      onClick={() => navigate('/hidratacao')}
    >
      {/* Decorative bubbles */}
      <MetricAurora />

      {/* Top row: bottle | text stack | weekly chart */}
      <div className="flex items-center gap-3 flex-1 min-h-0 relative">
        {/* Bottle (left, big) */}
        <div className="flex items-center justify-center shrink-0 relative">
          <svg width={BOTTLE_W} height={BOTTLE_H} viewBox="0 0 56 112" className="drop-shadow-md">
            <defs>
              <clipPath id="bottleClip">
                <path d="M12 22 Q12 17 20 17 L36 17 Q44 17 44 22 L44 102 Q44 108 37 108 L19 108 Q12 108 12 102 Z" />
              </clipPath>
            </defs>
            <rect x="20" y="0" width="16" height="8" rx="2" fill="white" opacity="0.95" />
            <rect x="22" y="8" width="12" height="9" fill="white" opacity="0.95" />
            <path
              d="M12 22 Q12 17 20 17 L36 17 Q44 17 44 22 L44 102 Q44 108 37 108 L19 108 Q12 108 12 102 Z"
              fill="rgba(255,255,255,0.18)"
              stroke="white"
              strokeWidth="2"
            />
            <rect
              x="12"
              y={fillY}
              width="32"
              height={BODY_BOTTOM - fillY}
              fill="white"
              clipPath="url(#bottleClip)"
              className="transition-all duration-700 ease-out"
            />
            {percentage > 0 && (
              <ellipse
                cx="28"
                cy={fillY}
                rx="16"
                ry="2.5"
                fill="white"
                opacity="0.7"
                clipPath="url(#bottleClip)"
                className="transition-all duration-700 ease-out"
              />
            )}
          </svg>
        </div>

        {/* Middle column: title + percent + ml */}
        <div className={`flex-1 flex flex-col justify-center min-w-0 self-stretch px-3 py-2 ${metricTile}`}>
          <p className="text-white/90 text-xs font-semibold uppercase tracking-wider leading-tight break-words">
            Hidratação do Dia
          </p>

          {goalReached ? (
            <div className="flex items-center gap-1.5 mt-1">
              <Trophy className="w-6 h-6 text-white" />
              <span className="text-white text-lg font-bold">Meta batida!</span>
            </div>
          ) : (
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-white text-5xl font-black leading-none"><CountUp value={percentage} /></span>
              <span className="text-white/80 text-xl font-semibold">%</span>
            </div>
          )}

          <span className="text-white/85 text-[13px] min-[360px]:text-sm mt-1 leading-tight flex flex-wrap gap-x-1">
            <span className="whitespace-nowrap"><CountUp value={consumedMl} /></span>
            <span className="whitespace-nowrap">/ {goalMl} ml</span>
          </span>
        </div>

        {/* Right column: weekly mini chart */}
        <div
          className={`flex flex-col items-center justify-center shrink-0 mr-1 px-2 py-1.5 ${metricTile}`}
          aria-label="Constância semanal de hidratação"
        >
          <p className="text-white/90 text-[11px] font-semibold uppercase tracking-wider mb-1">
            Semana
          </p>
          <div className="flex items-end gap-[4px] h-20">
            {weekly.map((ml, i) => {
              const rawPct = goalMl > 0 ? (ml / goalMl) * 100 : 0;
              const clamped = Math.min(100, rawPct);
              const isToday = i === todayIdx;
              const reached = rawPct >= 100;
              const heightPct = ml > 0 ? Math.max(8, clamped) : 4;
              return (
                <div key={i} className="relative flex items-end w-[7px] h-full">
                  <div className="absolute inset-0 rounded-sm bg-white/15" />
                  <div
                    className={`relative w-full rounded-sm transition-[height] duration-500 ease-out ${
                      isToday ? 'bg-white ring-1 ring-white/70' : 'bg-white/85'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  >
                    {reached && (
                      <span
                        aria-hidden
                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-[5px] h-[5px] rounded-full bg-yellow-300 shadow"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-end gap-[4px] mt-1">
            {DAY_LABELS.map((lbl, i) => (
              <span
                key={i}
                className={`w-[7px] text-center text-[10px] leading-none ${
                  i === todayIdx ? 'text-white font-bold' : 'text-white/70'
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row: quick add buttons spanning full width */}
      <div className="flex items-center gap-1.5 mt-1.5 relative z-10">
        {QUICK_ADDS.map((ml) => (
          <button
            key={ml}
            onClick={(e) => quickAdd(e, ml)}
            disabled={adding !== null}
            className="relative z-10 flex-1 px-1.5 py-1.5 text-[12px] rounded-full font-bold flex items-center justify-center gap-1 bg-white/20 border border-white/30 backdrop-blur-md text-white hover:bg-white/30 active:scale-95 disabled:opacity-50 transition-all"
            aria-label={`Adicionar ${ml}ml`}
          >
            <Plus className="w-3 h-3" strokeWidth={3} />
            {ml}
          </button>
        ))}
      </div>
    </div>
  );
};
