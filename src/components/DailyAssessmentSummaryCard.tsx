import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CountUp, MetricAurora, MetricHeader, metricTile, metricBtn } from '@/components/metrics/MetricShell';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { normalizeHeightCm } from '@/lib/height';
import { Scale, ArrowDown, ArrowUp, Minus, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BentoAction, BentoCard, BentoSkeleton, BentoSupport, BentoValue } from '@/components/home/BentoCard';
import { BentoProgress } from '@/components/home/BentoProgress';

interface Assessment {
  weight: number | null;
  height: number | null;
  body_fat_percentage: number | null;
  assessment_date: string;
}

const bmiClass = (bmi: number) => {
  if (bmi < 18.5) return { label: 'Abaixo', chip: 'bg-white/85 text-sky-600' };
  if (bmi < 25) return { label: 'Normal', chip: 'bg-white/85 text-emerald-600' };
  if (bmi < 30) return { label: 'Sobrepeso', chip: 'bg-white/85 text-amber-600' };
  return { label: 'Obesidade', chip: 'bg-white/85 text-rose-600' };
};

const daysAgoLabel = (date: string) => {
  const today = new Date();
  const a = new Date(date);
  const d = Math.floor((+today - +a) / 86400000);
  if (d <= 0) return 'hoje';
  if (d === 1) return 'ontem';
  if (d < 30) return `há ${d}d`;
  return `há ${Math.floor(d / 30)}m`;
};

interface DailyAssessmentSummaryCardProps {
  variant?: 'slide' | 'bento';
}

export const DailyAssessmentSummaryCard = ({ variant = 'slide' }: DailyAssessmentSummaryCardProps) => {
  const isBento = variant === 'bento';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('physical_assessments')
      .select('weight, height, body_fat_percentage, assessment_date')
      .eq('user_id', user.id)
      .order('assessment_date', { ascending: false })
      .limit(7);
    setHistory((data as Assessment[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setWeightInput(history[0]?.weight ? String(history[0].weight) : '');
    setOpen(true);
  };

  const handleSave = async () => {
    if (!user?.id) return;
    const w = parseFloat(weightInput.replace(',', '.'));
    if (!w || w < 20 || w > 400) {
      toast.error('Informe um peso válido (kg)');
      return;
    }
    setSaving(true);
    const latest = history[0];
    const { error } = await supabase.from('physical_assessments').insert({
      user_id: user.id,
      weight: w,
      height: latest?.height ?? null,
      body_fat_percentage: latest?.body_fat_percentage ?? null,
      assessment_date: new Date().toISOString().slice(0, 10),
    });
    setSaving(false);
    if (error) {
      toast.error('Erro ao registrar peso');
      return;
    }
    toast.success('Peso registrado ✨');
    setOpen(false);
    fetchData();
  };

  if (isBento) {
    const bLatest = history[0] ?? null;
    const bWeight = bLatest?.weight ? Number(bLatest.weight) : null;
    const bPrev = history[1]?.weight ? Number(history[1].weight) : null;
    const bDelta = bWeight && bPrev ? +(bWeight - bPrev).toFixed(1) : null;
    const bHeight = normalizeHeightCm(bLatest?.height);
    const bRawBmi = bWeight && bHeight ? bWeight / Math.pow(bHeight / 100, 2) : null;
    const bBmi = bRawBmi && bRawBmi >= 10 && bRawBmi <= 80 ? bRawBmi : null;
    const points = history.map((h) => (h.weight ? Number(h.weight) : null)).filter((w): w is number => w !== null).reverse();
    const min = Math.min(...points);
    const span = Math.max(...points) - min || 1;
    const line = points
      .map((w, i) => `${(i / Math.max(points.length - 1, 1)) * 100},${11 - ((w - min) / span) * 10}`)
      .join(' ');

    return (
      <>
        <BentoCard
          tone="graph"
          title="Peso"
          aside={
            loading || bDelta === null
              ? undefined
              : bDelta === 0
                ? 'estável'
                : `${bDelta > 0 ? '+' : '−'}${Math.abs(bDelta).toString().replace('.', ',')} kg`
          }
          onClick={() => navigate('/profile/assessment')}
          aria-label="Abrir Avaliação Física"
          footer={
            <BentoAction onClick={handleOpen} disabled={loading}>
              {bLatest || loading ? 'Registrar peso' : 'Registrar agora'}
            </BentoAction>
          }
        >
          {loading ? (
            <BentoSkeleton />
          ) : (
            <>
              <BentoValue unit={bWeight ? 'kg' : undefined}>
                {bWeight ? <CountUp value={bWeight} decimals={1} /> : '—'}
              </BentoValue>
              <BentoSupport>
                {!bLatest
                  ? 'Sem avaliação ainda'
                  : bBmi
                    ? `IMC ${bBmi.toFixed(1).replace('.', ',')} · ${bmiClass(bBmi).label}`
                    : 'Informe sua altura'}
              </BentoSupport>
              {points.length > 1 ? (
                <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="mt-2 h-3 w-full shrink-0 overflow-visible" aria-hidden>
                  <polyline
                    points={line}
                    fill="none"
                    stroke="hsl(var(--volt))"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              ) : (
                <BentoProgress value={0} label="Evolução do peso" />
              )}
            </>
          )}
        </BentoCard>

        <WeightDialog open={open} onOpenChange={setOpen} value={weightInput} onChange={setWeightInput} onSave={handleSave} saving={saving} />
      </>
    );
  }

  if (loading) {
    return (
      <div className={`w-full bg-gradient-to-br from-[#FD46A1] via-[#FF6FB3] to-[#FF9DCB] flex items-center justify-center h-full`}>
        <div className="animate-pulse text-white/80 text-sm">Carregando...</div>
      </div>
    );
  }

  const latest = history[0] ?? null;
  const previous = history[1] ?? null;
  const weight = latest?.weight ? Number(latest.weight) : null;
  const height = normalizeHeightCm(latest?.height);
  const bodyFat = latest?.body_fat_percentage ? Number(latest.body_fat_percentage) : null;
  const rawBmi = weight && height ? weight / Math.pow(height / 100, 2) : null;
  const bmi = rawBmi && rawBmi >= 10 && rawBmi <= 80 ? rawBmi : null;
  const prevWeight = previous?.weight ? Number(previous.weight) : null;
  const delta = weight && prevWeight ? +(weight - prevWeight).toFixed(1) : null;
  const bfPct = bodyFat ? Math.min(Math.max(bodyFat, 0), 100) : 0;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (bfPct / 100) * circumference;

  // Empty state
  if (!latest) {
    return (
      <>
        <div
          className="w-full h-full bg-gradient-to-br from-[#FD46A1] via-[#FF6FB3] to-[#FF9DCB] flex flex-col px-4 pt-4 pb-6 cursor-pointer relative"
          onClick={() => navigate('/profile/assessment')}
        >
          <p className="text-white/80 text-[10px] font-semibold uppercase tracking-wider text-center mb-2">
            Avaliação Física
          </p>
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <Scale className="w-8 h-8 text-white/70 mb-1.5" />
            <p className="text-white text-base font-bold">Comece sua jornada</p>
            <p className="text-white/70 text-[11px] mt-0.5 px-4 leading-snug">
              Registre sua 1ª avaliação para acompanhar a evolução
            </p>
          </div>
          <button
            onClick={handleOpen}
            className="relative z-10 mt-2 w-full bg-white/25 hover:bg-white/40 active:scale-95 transition-all rounded-full py-2 text-white text-xs font-bold flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Registrar agora
          </button>
        </div>

        <WeightDialog
          open={open}
          onOpenChange={setOpen}
          value={weightInput}
          onChange={setWeightInput}
          onSave={handleSave}
          saving={saving}
        />
      </>
    );
  }

  const bmiInfo = bmi ? bmiClass(bmi) : null;

  return (
    <>
      <div
        className="w-full h-full bg-gradient-to-br from-[#FD46A1] via-[#FF6FB3] to-[#FF9DCB] flex flex-col px-4 pt-3.5 pb-6 cursor-pointer relative overflow-hidden"
        onClick={() => navigate('/profile/assessment')}
      >
        <MetricAurora />
        <MetricHeader title="Avaliação Física" badge={daysAgoLabel(latest.assessment_date)} />

        {/* Hero: 3 equal columns, all vertically centered */}
        <div className="relative grid grid-cols-3 items-stretch gap-2 flex-1 min-h-0">
          {/* Col 1: weight */}
          <div className={`flex flex-col items-center justify-center text-center py-2 ${metricTile}`}>
            <div className="flex items-baseline gap-1">
              <span className="text-white text-3xl font-black leading-none tracking-tight">
                {weight ? <CountUp value={weight} decimals={1} /> : '—'}
              </span>
              <span className="text-white/70 text-sm font-semibold">kg</span>
            </div>
            {delta !== null ? (
              <div className={`flex items-center gap-1 mt-1.5 text-[11px] font-bold rounded-full px-2 py-0.5 bg-white shadow-sm ${
                delta < 0 ? 'text-emerald-600' : delta > 0 ? 'text-rose-600' : 'text-slate-600'
              }`}>
                {delta < 0 ? <ArrowDown className="w-3 h-3" /> : delta > 0 ? <ArrowUp className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                <span>{delta === 0 ? 'estável' : `${Math.abs(delta)} kg`}</span>
              </div>
            ) : (
              <span className="text-white/80 text-[11px] mt-1.5">sem comparativo</span>
            )}
          </div>

          {/* Col 2: BG ring */}
          <div className={`flex items-center justify-center ${metricTile}`}>
            {bodyFat !== null ? (
              <div className="relative w-[76px] h-[76px] flex items-center justify-center">
                <svg width="76" height="76" className="rotate-[-90deg]">
                  <circle cx="38" cy="38" r={radius} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
                  <circle
                    cx="38" cy="38" r={radius} fill="none"
                    stroke="white" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-white text-base font-black leading-none"><CountUp value={bodyFat} />%</span>
                  <span className="text-white/80 text-[11px] uppercase tracking-wider">BG</span>
                </div>
              </div>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); navigate('/profile/assessment'); }}
                className="rounded-2xl bg-white/85 px-2.5 py-2 text-[10px] font-bold text-primary leading-tight"
              >
                Informar altura
              </button>
            )}
          </div>

          {/* Col 3: BMI chip */}
          <div className={`flex items-center justify-center ${metricTile}`}>
            {bmi && bmiInfo ? (
              <div className={`flex flex-col items-center justify-center rounded-2xl px-2.5 py-2 min-w-[64px] ${bmiInfo.chip}`}>
                <span className="text-[11px] font-bold uppercase tracking-wide leading-none">{bmiInfo.label}</span>
                <span className="text-lg font-black leading-none mt-1"><CountUp value={bmi} decimals={1} comma={false} /></span>
                <span className="text-[11px] opacity-80 mt-0.5 leading-none">IMC</span>
              </div>
            ) : (
              <span className="text-white/30 text-[10px]">—</span>
            )}
          </div>
        </div>

        {/* Quick-action */}
        <button
          onClick={handleOpen}
          className={`mt-2.5 w-full py-2 text-xs ${metricBtn}`}
        >
          <Plus className="w-3.5 h-3.5" /> Registrar peso
        </button>
      </div>

      <WeightDialog
        open={open}
        onOpenChange={setOpen}
        value={weightInput}
        onChange={setWeightInput}
        onSave={handleSave}
        saving={saving}
      />
    </>
  );
};

interface WeightDialogProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  value: string;
  onChange: (v: string) => void;
  onSave: () => void;
  saving: boolean;
}

const WeightDialog = ({ open, onOpenChange, value, onChange, onSave, saving }: WeightDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      className="w-[calc(100%-2rem)] max-w-sm"
      onClick={(e) => e.stopPropagation()}
    >
      <DialogHeader>
        <DialogTitle>Registrar peso</DialogTitle>
      </DialogHeader>
      <div className="space-y-3 pt-1">
        <label className="block">
          <span className="text-sm text-muted-foreground">Peso atual (kg)</span>
          <Input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="20"
            max="400"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ex: 65,4"
            className="mt-1 text-base"
            autoFocus
          />
        </label>
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            className="flex-1 bg-[#FD46A1] hover:bg-[#FD46A1]/90 text-white"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);
