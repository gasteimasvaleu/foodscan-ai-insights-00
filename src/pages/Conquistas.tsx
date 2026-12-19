import { GlassIcon, badgeIcon } from "@/components/GlassIcon";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import { BentoProgress } from '@/components/home/BentoProgress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Flame, Snowflake, Check } from 'lucide-react';

interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  tier: string;
  category: string;
  condition_type: string;
  condition_value: number;
}

interface Streak {
  current_streak: number;
  longest_streak: number;
  streak_freezes: number;
  last_activity_date: string | null;
}

export default function Conquistas() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [streak, setStreak] = useState<Streak | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState({ totalMeals: 0, quizPerfect: 0 });
  const [tab, setTab] = useState('todos');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    load();
  }, [user, authLoading]);

  async function load() {
    if (!user) return;
    const [{ data: s }, { data: b }, { data: ub }, { count: meals }, { count: perfects }] = await Promise.all([
      supabase.from('user_streaks').select('current_streak,longest_streak,streak_freezes,last_activity_date').eq('user_id', user.id).maybeSingle(),
      supabase.from('badges').select('*').eq('is_active', true).order('condition_value'),
      supabase.from('user_badges').select('badge_id').eq('user_id', user.id),
      supabase.from('meal_records').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('quiz_attempts').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_perfect', true),
    ]);
    setStreak(s ?? { current_streak: 0, longest_streak: 0, streak_freezes: 0, last_activity_date: null });
    setBadges((b ?? []) as Badge[]);
    setUnlocked(new Set((ub ?? []).map((r: any) => r.badge_id)));
    setProgress({ totalMeals: meals ?? 0, quizPerfect: perfects ?? 0 });
  }

  function progressFor(b: Badge): number {
    if (b.condition_type === 'streak_days') return streak?.current_streak ?? 0;
    if (b.condition_type === 'total_meals') return progress.totalMeals;
    if (b.condition_type === 'quiz_perfect_count') return progress.quizPerfect;
    return 0;
  }

  const filtered = badges.filter(b => tab === 'todos' || b.category === tab);
  const current = streak?.current_streak ?? 0;
  const longest = streak?.longest_streak ?? 0;
  const freezes = streak?.streak_freezes ?? 0;
  const milestones = [3, 7, 14, 30, 60, 100];
  const nextMilestone = milestones.find(m => m > current) ?? null;
  const prevMilestone = [...milestones].reverse().find(m => m <= current) ?? 0;
  const milestoneProgress = nextMilestone ? Math.min(100, Math.round(((current - prevMilestone) / (nextMilestone - prevMilestone)) * 100)) : 100;
  const remaining = nextMilestone ? nextMilestone - current : 0;

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Conquistas" icon="conquistas" />

        <AppSection title="Sua sequência" tone="dark" aside={freezes > 0 ? <span className="flex items-center gap-1 text-[11px] text-bento-on/60"><Snowflake className="h-3.5 w-3.5" />{freezes}</span> : undefined}>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-primary"><Flame className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="text-xl font-semibold leading-8 text-bento-on">{current} <span className="text-sm font-normal text-bento-on/60">dias seguidos</span></p>
              <p className="mt-0.5 text-xs text-bento-on/60">Recorde: {longest} dias</p>
            </div>
            <span className="text-right text-xs text-bento-on/60">{nextMilestone ? `Próximo: ${nextMilestone}` : 'Marco máximo'}</span>
          </div>
          {nextMilestone && <BentoProgress value={milestoneProgress} label="Progresso para a próxima conquista" />}
          <p className="mt-3 border-t border-bento-glass/10 pt-3 text-xs leading-5 text-bento-on/60">
            {current === 0 ? 'Registre uma refeição hoje para começar sua sequência.' : nextMilestone ? `Faltam ${remaining} ${remaining === 1 ? 'dia' : 'dias'} para o emblema de ${nextMilestone} dias.` : 'Você atingiu o marco máximo. Continue mantendo seu ritmo.'}
          </p>
        </AppSection>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid h-10 w-full grid-cols-4 rounded-full bg-muted p-1">
            <TabsTrigger className="rounded-full text-xs" value="todos">Todos</TabsTrigger>
            <TabsTrigger className="rounded-full text-xs" value="streak">Sequência</TabsTrigger>
            <TabsTrigger className="rounded-full text-xs" value="refeicoes">Refeições</TabsTrigger>
            <TabsTrigger className="rounded-full text-xs" value="quiz">Quiz</TabsTrigger>
          </TabsList>
          <TabsContent value={tab} className="mt-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {filtered.map(b => {
                const isUnlocked = unlocked.has(b.id);
                const cur = progressFor(b);
                const pct = Math.min(100, Math.round((cur / b.condition_value) * 100));
                return (
                  <article key={b.id} className={`rounded-3xl border bg-card p-3.5 text-left shadow-bento ${isUnlocked ? 'border-primary/30' : 'border-border/60'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className={`flex size-12 items-center justify-center rounded-xl ${isUnlocked ? 'bg-primary/10' : 'bg-muted grayscale opacity-50'}`}><GlassIcon name={badgeIcon(b.icon)} className="size-10" /></div>
                      {isUnlocked && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span>}
                    </div>
                    <h3 className="mt-3 line-clamp-1 text-[13px] font-medium text-foreground">{b.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-muted-foreground">{b.description}</p>
                    <div className="mt-3 border-t border-border/60 pt-2.5">
                      {isUnlocked ? <span className="text-[11px] text-volt">Desbloqueada</span> : <>
                        <div className="flex justify-between text-[10px] text-muted-foreground"><span>Progresso</span><span>{cur}/{b.condition_value}</span></div>
                        <BentoProgress value={pct} label={`Progresso de ${b.name}`} />
                      </>}
                    </div>
                  </article>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
