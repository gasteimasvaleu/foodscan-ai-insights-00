import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, ResponsiveContainer } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useHealthKit } from '@/hooks/useHealthKit';
import { cn } from '@/lib/utils';
import { BentoCard, BentoSupport, BentoValue } from '@/components/home/BentoCard';

interface BalanceDay {
  day: string;
  consumed: number;
  burned: number;
  balance: number;
}

const emptyWeek = (): BalanceDay[] => {
  const today = new Date();
  const out: BalanceDay[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    out.push({
      day: dayName.charAt(0).toUpperCase() + dayName.slice(1, 3),
      consumed: 0,
      burned: 0,
      balance: 0,
    });
  }
  return out;
};

interface MiniBalanceCardProps {
  variant?: 'slide' | 'bento';
}

export const MiniBalanceCard: React.FC<MiniBalanceCardProps> = ({ variant = 'slide' }) => {
  const isBento = variant === 'bento';
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isConnected: hkConnected, getWeeklyData: getHKWeeklyData } = useHealthKit();
  const [data, setData] = useState<BalanceDay[]>(emptyWeek);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const today = new Date();
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);
        // Dia no fuso da pessoa: em UTC, o que é registrado depois das 21h cairia no dia seguinte.
        const dayKey = (d: Date | string) => format(new Date(d), 'yyyy-MM-dd');

        const [{ data: profileData }, { data: mealsData }, { data: hydrationData }, { data: exercisesData }] =
          await Promise.all([
            supabase.rpc('get_my_profile').maybeSingle(),
            supabase
              .from('meal_records')
              .select('calories, created_at')
              .eq('user_id', user.id)
              .gte('created_at', sevenDaysAgo.toISOString())
              .lte('created_at', today.toISOString()),
            supabase
              .from('hydration_records')
              .select('calories, consumed_at')
              .eq('user_id', user.id)
              .gte('consumed_at', sevenDaysAgo.toISOString())
              .lte('consumed_at', today.toISOString()),
            supabase
              .from('exercise_records')
              .select('calories_burned, created_at')
              .eq('user_id', user.id)
              .gte('created_at', sevenDaysAgo.toISOString())
              .lte('created_at', today.toISOString()),
          ]);

        const bmr = profileData?.basal_metabolic_rate || 0;
        const map = new Map<string, { consumed: number; burned: number }>();
        for (let i = 6; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          map.set(dayKey(d), { consumed: 0, burned: 0 });
        }
        mealsData?.forEach((m: any) => {
          const k = dayKey(m.created_at);
          if (map.has(k)) map.get(k)!.consumed += Number(m.calories || 0);
        });
        hydrationData?.forEach((h: any) => {
          const k = dayKey(h.consumed_at);
          if (map.has(k)) map.get(k)!.consumed += Number(h.calories || 0);
        });
        exercisesData?.forEach((e: any) => {
          const k = dayKey(e.created_at);
          if (map.has(k)) map.get(k)!.burned += Number(e.calories_burned || 0);
        });
        if (hkConnected) {
          try {
            const hk = await getHKWeeklyData();
            hk.forEach((d: any) => {
              if (map.has(d.date)) map.get(d.date)!.burned += d.calories;
            });
          } catch {}
        }
        map.forEach((v) => {
          v.burned += bmr;
        });

        const result: BalanceDay[] = Array.from(map.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, v]) => {
            const dt = new Date(`${date}T00:00:00`);
            const dayName = dt.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
            return {
              day: dayName.charAt(0).toUpperCase() + dayName.slice(1, 3),
              consumed: Math.round(v.consumed),
              burned: Math.round(v.burned),
              balance: Math.round(v.consumed - v.burned),
            };
          });
        if (!cancelled) setData(result);
      } catch (err) {
        console.error('Erro ao carregar balanço (mini):', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, hkConnected, getHKWeeklyData]);

  const hasAnyActivity = data.some((d) => d.consumed > 0 || d.burned > 0);
  const totalBalance = data.reduce((sum, d) => sum + d.balance, 0);
  const isDeficit = totalBalance < 0;

  if (isBento) {
    return (
      <BentoCard
        size="wide"
        tone="graph"
        title="Balanço calórico"
        aside="7 dias"
        onClick={() => navigate('/graficos-progresso')}
        className="h-full"
        aria-label="Abrir Gráficos e Progresso"
      >
        <div className="mt-2 flex flex-1 items-end gap-4">
          <div className="min-w-0 shrink-0">
            <BentoValue unit={hasAnyActivity ? 'kcal' : undefined} className="mt-0">
              {hasAnyActivity ? `${totalBalance > 0 ? '+' : totalBalance < 0 ? '−' : ''}${Math.abs(totalBalance).toLocaleString('pt-BR')}` : '—'}
            </BentoValue>
            <BentoSupport>
              {!hasAnyActivity ? 'Sem registros ainda' : totalBalance === 0 ? 'Equilibrado' : isDeficit ? 'Déficit na semana' : 'Superávit na semana'}
            </BentoSupport>
            <p className="mt-2.5 flex items-center gap-3 text-[11px] leading-4 text-bento-on/75">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Consumo</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-volt" />Gasto</span>
            </p>
          </div>
          <div className="h-[96px] min-w-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }} barCategoryGap="22%" barGap={1}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  height={16}
                  tickFormatter={(d: string) => d.charAt(0)}
                  tick={{ fontSize: 10, fill: 'hsl(var(--bento-on-color) / 0.7)' }}
                  interval={0}
                />
                <Bar dataKey="consumed" fill="hsl(var(--primary))" radius={4} />
                <Bar dataKey="burned" fill="hsl(var(--volt))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </BentoCard>
    );
  }

  return (
      <button
        onClick={() => navigate('/graficos-progresso')}
        className={cn(
          'relative bg-gradient-to-b from-primary/20 to-white/[0.04] border border-[#FD46A1]/40 rounded-3xl overflow-hidden shadow-lg hover:shadow-xl',
          'text-left active:scale-[0.98] transition-all'
        )}
      >
        <div className="invisible aspect-[5/4]" />

        <div className={"absolute inset-0 flex flex-col p-3"}>
          <div className="flex-shrink-0">
            <p className="text-[10px] uppercase tracking-wide text-foreground/60 leading-none">
              Últimos 7 dias
            </p>
            <p className="text-base text-foreground leading-tight mt-0.5">Balanço Calórico</p>
          </div>

          <div className="flex-1 min-h-0 mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 0 }} barCategoryGap="18%" barGap={2}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: 'hsl(var(--foreground) / 0.6)' }}
                  interval={0}
                />
                <Bar dataKey="consumed" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
                <Bar dataKey="burned" fill="hsl(var(--primary) / 0.3)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-shrink-0 flex items-center justify-between text-[11px] leading-none mt-1">
            {hasAnyActivity ? (
              <>
                <span className="text-foreground/60">Saldo</span>
                <span className={isDeficit ? 'text-[#EF4444] font-semibold' : 'text-[#FD46A1] font-semibold'}>
                  {totalBalance > 0 ? '+' : ''}
                  {totalBalance.toLocaleString('pt-BR')} kcal
                </span>
              </>
            ) : (
              <span className="text-foreground/50 flex items-center gap-1">
                <BarChart3 className="w-3 h-3" /> Toque para começar
              </span>
            )}
          </div>
        </div>
      </button>
  );
};
