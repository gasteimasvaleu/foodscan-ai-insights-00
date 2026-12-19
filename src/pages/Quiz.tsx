import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Crown, Trophy, HelpCircle, Sparkles, ArrowRight, Check, Zap } from 'lucide-react';
import { toast } from 'sonner';

const formatDifficulty = (d: string) => {
  const map: Record<string, string> = { facil: 'Fácil', easy: 'Fácil', medio: 'Médio', médio: 'Médio', medium: 'Médio', dificil: 'Difícil', difícil: 'Difícil', hard: 'Difícil' };
  return map[d?.toLowerCase()] ?? (d ? d.charAt(0).toUpperCase() + d.slice(1) : '—');
};

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  theme: string;
  difficulty: string;
  time_per_question_seconds: number;
}

interface RankRow {
  user_id: string;
  name: string;
  avatar_url: string | null;
  is_pro: boolean;
  total_score: number;
  attempts_count: number;
}

export default function Quiz() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [ranking, setRanking] = useState<RankRow[]>([]);
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('weekly');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    load();
  }, [user, authLoading]);

  useEffect(() => { loadRanking(period); }, [period]);

  async function load() {
    setLoading(true);
    const [{ data: qs }, { data: attempts }, { data: sub }] = await Promise.all([
      supabase.from('quizzes').select('*').eq('status', 'published').order('published_at', { ascending: false }),
      supabase.from('quiz_attempts').select('quiz_id, finished_at').eq('user_id', user!.id),
      supabase.from('subscribers').select('subscribed').eq('user_id', user!.id).maybeSingle(),
    ]);
    setQuizzes((qs ?? []) as Quiz[]);
    setDoneIds(new Set((attempts ?? []).filter(a => a.finished_at).map(a => a.quiz_id)));
    setIsPro(!!sub?.subscribed);
    const ids = (qs ?? []).map(q => q.id);
    if (ids.length) {
      const { data: counts } = await supabase.from('quiz_questions').select('quiz_id').in('quiz_id', ids);
      const map: Record<string, number> = {};
      (counts ?? []).forEach((r: any) => { map[r.quiz_id] = (map[r.quiz_id] ?? 0) + 1; });
      setQuestionCounts(map);
    }
    setLoading(false);
  }

  async function loadRanking(p: typeof period) {
    const { data, error } = await supabase.rpc('get_quiz_ranking', { period: p });
    if (error) { toast.error('Erro ao carregar ranking'); return; }
    setRanking((data ?? []) as RankRow[]);
  }

  async function play(id: string) {
    if (doneIds.has(id)) { toast.info('Você já jogou este quiz'); return; }
    navigate(`/quiz/${id}`);
  }

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Quiz" icon={HelpCircle} />

        <AppSection title="Prêmio da semana" tone="dark">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary"><Trophy className="h-5 w-5" /></div>
            <div className="min-w-0">
              <p className="text-base font-semibold leading-6 text-bento-on">R$ 100 no Pix</p>
              <p className="mt-0.5 text-xs leading-5 text-bento-on/60">Para o 1º colocado do ranking semanal</p>
            </div>
          </div>
        </AppSection>

        {!isPro && (
          <div className="flex items-center gap-3 rounded-3xl border border-border/60 bg-card p-3.5 shadow-bento">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1"><p className="text-sm text-foreground">+25% de pontos com o Pro</p><p className="mt-0.5 text-xs text-muted-foreground">O bônus vale em todo quiz</p></div>
            <Button size="sm" className="h-9 shrink-0 rounded-full px-3 text-xs" onClick={() => navigate('/assinar')}>Assinar<ArrowRight className="h-3.5 w-3.5" /></Button>
          </div>
        )}

        <Tabs defaultValue="disponiveis">
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-full bg-muted p-1">
            <TabsTrigger className="rounded-full text-xs" value="disponiveis">Disponíveis</TabsTrigger>
            <TabsTrigger className="rounded-full text-xs" value="ranking">Ranking</TabsTrigger>
          </TabsList>

          <TabsContent value="disponiveis" className="mt-3 space-y-2.5">
            {loading && <div className="rounded-3xl border border-border/60 bg-card py-8 text-center text-sm text-muted-foreground shadow-bento">Carregando...</div>}
            {!loading && quizzes.length === 0 && <div className="rounded-3xl border border-border/60 bg-card py-8 text-center text-sm text-muted-foreground shadow-bento">Nenhum quiz disponível ainda.</div>}
            {quizzes.map(q => {
              const done = doneIds.has(q.id);
              const nQuestions = questionCounts[q.id] ?? 0;
              const baseXp = (nQuestions || 5) * 10;
              const xp = isPro ? Math.round(baseXp * 1.25) : baseXp;
              return (
                <button key={q.id} type="button" aria-label={`Jogar quiz ${q.title}`} onClick={() => play(q.id)} className="w-full rounded-3xl border border-border/60 bg-card p-4 text-left shadow-bento transition-transform duration-200 active:scale-[0.99]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="max-w-[65%] truncate rounded-full bg-primary/10 px-2.5 py-1 text-[10px] uppercase tracking-wide text-primary">{q.theme}</span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-primary"><Zap className="h-3 w-3" />+{xp} XP</span>
                  </div>
                  <h2 className="mt-3 text-base font-semibold leading-6 text-foreground">{q.title}</h2>
                  {q.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{q.description}</p>}
                  <div className="mt-3 grid grid-cols-3 divide-x divide-border/70 border-y border-border/60 py-2.5 text-center">
                    <div><p className="text-xs font-medium text-foreground">{formatDifficulty(q.difficulty)}</p><p className="mt-0.5 text-[10px] text-muted-foreground">Nível</p></div>
                    <div><p className="text-xs font-medium text-foreground">{nQuestions}</p><p className="mt-0.5 text-[10px] text-muted-foreground">Perguntas</p></div>
                    <div><p className="text-xs font-medium text-foreground">{q.time_per_question_seconds}s</p><p className="mt-0.5 text-[10px] text-muted-foreground">Por pergunta</p></div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`flex items-center gap-1.5 text-xs ${done ? 'text-muted-foreground' : 'text-primary'}`}>
                      {done ? <Check className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-primary" />}{done ? 'Concluído' : 'Disponível'}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><ArrowRight className="h-4 w-4" /></span>
                  </div>
                </button>
              );
            })}
          </TabsContent>

          <TabsContent value="ranking" className="mt-3 space-y-3">
            <Tabs value={period} onValueChange={v => setPeriod(v as any)}>
              <TabsList className="grid h-10 w-full grid-cols-3 rounded-full bg-muted p-1">
                <TabsTrigger className="rounded-full text-xs" value="weekly">Semanal</TabsTrigger>
                <TabsTrigger className="rounded-full text-xs" value="monthly">Mensal</TabsTrigger>
                <TabsTrigger className="rounded-full text-xs" value="all_time">Geral</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="overflow-hidden rounded-3xl border border-border/60 bg-card px-4 shadow-bento">
              {ranking.length === 0 && <div className="py-10 text-center text-sm text-muted-foreground">Nenhuma pontuação ainda.</div>}
              <div className="divide-y divide-border/60">
                {ranking.map((r, i) => (
                  <div key={r.user_id} className={`flex items-center gap-3 py-3 ${r.user_id === user?.id ? 'text-primary' : 'text-foreground'}`}>
                    <div className="w-7 shrink-0 text-center text-xs">{i === 0 ? <Trophy className="mx-auto h-4 w-4 text-primary" /> : `#${i + 1}`}</div>
                    {r.avatar_url ? <img src={r.avatar_url} alt={r.name} className="h-9 w-9 shrink-0 rounded-full object-cover" /> : <div className="h-9 w-9 shrink-0 rounded-full bg-muted" />}
                    <div className="min-w-0 flex-1"><div className="flex items-center gap-1 text-sm"><span className="truncate">{r.name}</span>{r.is_pro && <Crown className="h-3.5 w-3.5 shrink-0 text-primary" />}</div><div className="mt-0.5 text-[11px] text-muted-foreground">{r.attempts_count} quizzes</div></div>
                    <div className="text-sm font-semibold text-primary">{r.total_score}</div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
