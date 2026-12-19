import { useEffect, useState } from 'react';
import { AppSection } from '@/components/AppSection';
import { Flame, Trophy, Target, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { healthProviderName } from '@/lib/healthProvider';

interface ExerciseStats { todayCalories: number; weeklyCalories: number; monthlyCalories: number; totalExercises: number; favoriteActivity: string; currentStreak: number; }
interface WeeklyDataPoint { date: string; steps: number; calories: number; }
interface ExerciseDashboardProps { healthKitCalories?: number; healthKitWeeklyData?: WeeklyDataPoint[]; }

export function ExerciseDashboard({ healthKitCalories = 0, healthKitWeeklyData = [] }: ExerciseDashboardProps) {
  const { user } = useAuth();
  const [stats, setStats] = useState<ExerciseStats>({ todayCalories: 0, weeklyCalories: 0, monthlyCalories: 0, totalExercises: 0, favoriteActivity: 'Nenhum', currentStreak: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (user) fetchStats(); }, [user]);
  const fetchStats = async () => {
    if (!user) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const { data: exercises, error } = await supabase.from('exercise_records').select('*').eq('user_id', user.id).order('date', { ascending: false });
      if (error) throw error;
      if (!exercises) { setLoading(false); return; }
      const todayExercises = exercises.filter(ex => ex.date === today);
      const weeklyExercises = exercises.filter(ex => ex.date >= weekAgo);
      const monthlyExercises = exercises.filter(ex => ex.date >= monthAgo);
      const todayCalories = todayExercises.reduce((sum, ex) => sum + Number(ex.calories_burned), 0);
      const weeklyCalories = weeklyExercises.reduce((sum, ex) => sum + Number(ex.calories_burned), 0);
      const monthlyCalories = monthlyExercises.reduce((sum, ex) => sum + Number(ex.calories_burned), 0);
      const activityCount = exercises.reduce((acc, ex) => { acc[ex.activity_type] = (acc[ex.activity_type] || 0) + 1; return acc; }, {} as Record<string, number>);
      const favoriteActivity = Object.keys(activityCount).length > 0 ? Object.entries(activityCount).sort(([, a], [, b]) => b - a)[0][0] : 'Nenhum';
      let currentStreak = 0;
      const uniqueDates = [...new Set(exercises.map(ex => ex.date))].sort().reverse();
      for (let i = 0; i < uniqueDates.length; i++) {
        const date = new Date(uniqueDates[i]);
        const expectedDate = new Date(); expectedDate.setDate(expectedDate.getDate() - i);
        if (date.toISOString().split('T')[0] === expectedDate.toISOString().split('T')[0]) currentStreak++; else break;
      }
      setStats({ todayCalories, weeklyCalories, monthlyCalories, totalExercises: exercises.length, favoriteActivity, currentStreak });
    } catch (error) { console.error('Error fetching exercise stats:', error); } finally { setLoading(false); }
  };

  if (loading) return <div className="grid grid-cols-3 gap-2.5">{[...Array(3)].map((_, i) => <div key={i} className="h-28 animate-pulse rounded-3xl bg-muted" />)}</div>;
  const totalTodayCalories = stats.todayCalories + healthKitCalories;
  const healthKitWeeklyCalories = healthKitWeeklyData.reduce((sum, d) => sum + d.calories, 0);
  const totalWeeklyCalories = stats.weeklyCalories + healthKitWeeklyCalories;

  return (
    <div className="space-y-3">
      <AppSection title="Calorias ativas hoje" tone="dark">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 text-primary"><Flame className="h-5 w-5" /></div><div><p className="text-xl font-semibold leading-8 text-bento-on">{totalTodayCalories} <span className="text-sm font-normal text-bento-on/60">kcal</span></p>{healthKitCalories > 0 && <p className="mt-0.5 text-[11px] text-bento-on/50">{stats.todayCalories} no app + {healthKitCalories} no {healthProviderName()}</p>}</div></div>
      </AppSection>
      <div className="grid grid-cols-3 gap-2.5">
        <article className="rounded-3xl border border-border/60 bg-card p-3 shadow-bento"><Calendar className="h-4 w-4 text-primary" /><p className="mt-2 text-base font-semibold text-foreground">{totalWeeklyCalories}</p><p className="text-[10px] text-muted-foreground">kcal em 7 dias</p>{healthKitWeeklyCalories > 0 && <p className="mt-1 text-[9px] text-muted-foreground">Inclui {healthProviderName()}</p>}</article>
        <article className="rounded-3xl border border-border/60 bg-card p-3 shadow-bento"><Trophy className="h-4 w-4 text-primary" /><p className="mt-2 text-base font-semibold text-foreground">{stats.currentStreak}</p><p className="text-[10px] text-muted-foreground">dias seguidos</p></article>
        <article className="min-w-0 rounded-3xl border border-border/60 bg-card p-3 shadow-bento"><Target className="h-4 w-4 text-primary" /><p className="mt-2 truncate text-xs font-medium text-foreground" title={stats.favoriteActivity}>{stats.favoriteActivity}</p><p className="mt-1 text-[10px] text-muted-foreground">{stats.totalExercises} exercícios</p></article>
      </div>
    </div>
  );
}
