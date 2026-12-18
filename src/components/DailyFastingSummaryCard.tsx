import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CountUp, MetricAurora, MetricHeader, metricTile } from '@/components/metrics/MetricShell';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Timer, Trophy, Flame, Zap, Sparkles, Battery, Utensils } from 'lucide-react';
import { BentoCard } from '@/components/home/BentoCard';

const QUICK_PROTOCOLS = [
  { label: '16:8', hours: 16 },
  { label: '18:6', hours: 18 },
  { label: '20:4', hours: 20 },
];

const FAST_PHASES = [
  { max: 4, label: 'Digestão', Icon: Utensils, color: 'text-amber-200' },
  { max: 8, label: 'Reservas', Icon: Battery, color: 'text-sky-200' },
  { max: 14, label: 'Queima de gordura', Icon: Flame, color: 'text-orange-200' },
  { max: 18, label: 'Cetose', Icon: Zap, color: 'text-yellow-200' },
  { max: Infinity, label: 'Autofagia', Icon: Sparkles, color: 'text-emerald-200' },
];

const getPhase = (hours: number) =>
  FAST_PHASES.find(p => hours < p.max) ?? FAST_PHASES[FAST_PHASES.length - 1];

interface DailyFastingSummaryCardProps {
  variant?: 'slide' | 'bento';
}

export const DailyFastingSummaryCard = ({ variant = 'slide' }: DailyFastingSummaryCardProps) => {
  const isBento = variant === 'bento';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isFasting, setIsFasting] = useState(false);
  const [elapsedHours, setElapsedHours] = useState(0);
  const [targetHours, setTargetHours] = useState(16);
  const [protocol, setProtocol] = useState('16:8');
  const [busy, setBusy] = useState(false);

  const loadActive = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('fasting_records')
      .select('*')
      .eq('user_id', user.id)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      const r = data[0];
      setActiveId(r.id);
      setIsFasting(true);
      setTargetHours(r.target_hours);
      setProtocol(r.protocol);
      setElapsedHours((Date.now() - new Date(r.started_at).getTime()) / 3_600_000);
    } else {
      setActiveId(null);
      setIsFasting(false);
      setElapsedHours(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadActive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Live timer
  useEffect(() => {
    if (!isFasting) return;
    const interval = setInterval(() => {
      setElapsedHours(prev => prev + 1 / 3600);
    }, 1000);
    return () => clearInterval(interval);
  }, [isFasting]);

  const percentage = Math.min(Math.round((elapsedHours / targetHours) * 100), 100);
  const remainingHours = Math.max(targetHours - elapsedHours, 0);
  const goalReached = isFasting && elapsedHours >= targetHours;
  const phase = getPhase(elapsedHours);

  const formatTime = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h}h${m.toString().padStart(2, '0')}`;
  };

  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const startFast = async (e: React.MouseEvent, p: typeof QUICK_PROTOCOLS[number]) => {
    e.stopPropagation();
    if (!user?.id || busy) return;
    setBusy(true);
    const { data, error } = await supabase
      .from('fasting_records')
      .insert({ user_id: user.id, target_hours: p.hours, protocol: p.label })
      .select()
      .single();
    setBusy(false);
    if (error || !data) {
      toast.error('Erro ao iniciar jejum');
      return;
    }
    setActiveId(data.id);
    setIsFasting(true);
    setTargetHours(p.hours);
    setProtocol(p.label);
    setElapsedHours(0);
    toast.success(`Jejum ${p.label} iniciado 🔥`);
  };

  const stopFast = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeId || busy) return;
    setBusy(true);
    const { error } = await supabase
      .from('fasting_records')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', activeId);
    setBusy(false);
    if (error) {
      toast.error('Erro ao encerrar jejum');
      return;
    }
    setIsFasting(false);
    setActiveId(null);
    setElapsedHours(0);
    toast.success('Jejum encerrado ✨');
  };

  if (loading) {
    return (
      <div className={`w-full bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-600 flex items-center justify-center ${isBento ? 'min-h-[320px] rounded-3xl shadow-bento' : 'h-full'}`}>
        <div className="animate-pulse text-white/80 text-sm">Carregando...</div>
      </div>
    );
  }

  const gradient = goalReached
    ? 'from-amber-400 via-orange-400 to-emerald-500'
    : 'from-purple-500 via-violet-500 to-indigo-600';

  const ringStroke = goalReached ? '#fde68a' : 'white';

  if (isBento) {
    return (
      <BentoCard
        tone="fasting"
        onClick={() => navigate('/jejum')}
        className="flex min-h-[320px] w-full cursor-pointer flex-col p-4 hover:shadow-bento-lg"
        aria-label="Abrir Jejum Intermitente"
      >
        <MetricAurora />
        <div className="relative flex items-center justify-between gap-2">
          <p className="text-base text-bento-on">Jejum</p>
          <span className="rounded-full border border-bento-glass/20 bg-bento-glass/15 px-2 py-0.5 text-[11px] text-bento-on">{protocol}</span>
        </div>

        <div className="relative mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            {isFasting ? (
              <>
                <p className="text-2xl min-[420px]:text-3xl font-black leading-none text-bento-on">
                  {goalReached ? formatTime(elapsedHours) : formatTime(remainingHours)}
                </p>
                <p className="mt-1.5 text-[11px] text-bento-on/70">{goalReached ? 'meta atingida' : 'restantes'}</p>
                <div className={`mt-3 flex items-center gap-1 ${phase.color}`}>
                  <phase.Icon className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-semibold">{phase.label}</span>
                </div>
                <p className="mt-1.5 text-[10px] leading-tight text-bento-on/60">Decorrido {formatTime(elapsedHours)}</p>
              </>
            ) : (
              <>
                <p className="text-xl font-black leading-tight text-bento-on">Pronto?</p>
                <p className="mt-1.5 text-[11px] leading-snug text-bento-on/70">Escolha um protocolo para começar.</p>
              </>
            )}
          </div>

          <div className="relative h-16 w-16 min-[420px]:h-[84px] min-[420px]:w-[84px] shrink-0">
            <svg viewBox="0 0 92 92" className="h-full w-full -rotate-90">
              <circle cx="46" cy="46" r={radius} fill="none" stroke="hsl(var(--bento-glass) / 0.2)" strokeWidth="7" />
              <circle
                cx="46" cy="46" r={radius} fill="none" stroke="hsl(var(--bento-glass))" strokeWidth="7" strokeLinecap="round"
                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-700"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-bento-on"><CountUp value={percentage} />%</span>
          </div>
        </div>

        <div className="relative z-10 mt-auto pt-4">
          {isFasting ? (
            <button
              onClick={stopFast}
              disabled={busy}
              className="w-full rounded-full border border-bento-glass/30 bg-bento-glass/20 py-2 text-xs font-bold text-bento-on backdrop-blur-md transition-all hover:bg-bento-glass/30 active:scale-95 disabled:opacity-50"
            >
              Encerrar jejum
            </button>
          ) : (
            <div className="flex gap-1.5">
              {QUICK_PROTOCOLS.map((p) => (
                <button
                  key={p.label}
                  onClick={(e) => startFast(e, p)}
                  disabled={busy}
                  className="flex-1 rounded-full border border-bento-glass/30 bg-bento-glass/20 py-1.5 text-[11px] font-bold text-bento-on backdrop-blur-md transition-all hover:bg-bento-glass/30 active:scale-95 disabled:opacity-50"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </BentoCard>
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${gradient} transition-colors duration-500 flex flex-col px-3 pt-2.5 pb-6 cursor-pointer relative overflow-hidden`}
      onClick={() => navigate('/jejum')}
    >
      <MetricAurora />
      <MetricHeader title="Jejum Intermitente" />

      {isFasting && (
        <span className="absolute right-3 top-14 text-white text-base font-bold bg-white/25 rounded-full px-3 py-1.5 leading-none z-10">
          {protocol}
        </span>
      )}

      {/* Hero: ring + text */}
      <div className={`relative flex items-center gap-3 flex-1 min-h-0 px-2 ${metricTile}`}>
        {/* Ring */}
        <div className="relative w-[92px] h-[92px] flex items-center justify-center shrink-0">
          <svg width="92" height="92" className="rotate-[-90deg]">
            <circle cx="46" cy="46" r={radius} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="7" />
            <circle
              cx="46" cy="46" r={radius} fill="none"
              stroke={ringStroke} strokeWidth="7" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {goalReached ? (
              <Trophy className="w-5 h-5 text-white" />
            ) : (
              <Timer className="w-4 h-4 text-white/90" />
            )}
            <span className="text-white text-lg font-black leading-tight"><CountUp value={percentage} />%</span>
          </div>
        </div>

        {/* Text column */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {isFasting ? (
            <>
              <span className="text-white text-3xl font-black leading-none tracking-tight">
                {goalReached ? formatTime(elapsedHours) : formatTime(remainingHours)}
              </span>
              <span className="text-white/80 text-[11px] mt-0.5">
                {goalReached ? 'meta atingida!' : 'restantes'}
              </span>
              <div className={`flex items-center gap-1 mt-1.5 ${phase.color}`}>
                <phase.Icon className={`w-3.5 h-3.5 ${phase.label === 'Queima de gordura' ? 'animate-pulse' : ''}`} />
                <span className="text-[11px] font-semibold">{phase.label}</span>
              </div>
              <span className="text-white/80 text-[11px] mt-0.5">
                Decorrido {formatTime(elapsedHours)} · Meta {targetHours}h
              </span>
            </>
          ) : (
            <>
              <span className="text-white text-2xl font-black leading-tight">Pronto?</span>
              <span className="text-white/80 text-[11px] mt-1 leading-snug">
                Escolha um protocolo abaixo e começe agora.
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action row */}
      <div className="relative z-10 mt-2">
        {isFasting ? (
          <button
            onClick={stopFast}
            disabled={busy}
            className="w-full py-2 text-xs relative z-10 rounded-full font-bold flex items-center justify-center gap-1 bg-white/20 border border-white/30 backdrop-blur-md text-white hover:bg-white/30 active:scale-95 disabled:opacity-50 transition-all"
          >
            Encerrar jejum
          </button>
        ) : (
          <div className="flex gap-1.5">
            {QUICK_PROTOCOLS.map(p => (
              <button
                key={p.label}
                onClick={(e) => startFast(e, p)}
                disabled={busy}
                className="flex-1 py-1.5 text-[12px] relative z-10 rounded-full font-bold flex items-center justify-center gap-1 bg-white/20 border border-white/30 backdrop-blur-md text-white hover:bg-white/30 active:scale-95 disabled:opacity-50 transition-all"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
