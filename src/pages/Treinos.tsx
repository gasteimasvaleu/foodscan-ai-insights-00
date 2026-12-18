import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { AuthCard } from '@/components/AuthCard';
import { useAuth } from '@/hooks/useAuth';
import { Play, Clock, Flame, Search, Activity, Dumbbell, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SectionPicker } from '@/components/maternidade/SectionPicker';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { VideoModal } from '@/components/VideoModal';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type WorkoutContent = Database['public']['Tables']['workout_content']['Row'];

const Treinos = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [workouts, setWorkouts] = useState<WorkoutContent[]>([]);
  const [filteredWorkouts, setFilteredWorkouts] = useState<WorkoutContent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('all');
  const [activityTypeFilter, setActivityTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutContent | null>(null);

  const fetchWorkouts = async () => {
    try {
      const { data, error } = await supabase.from('workout_content').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) { console.error('Error fetching workouts:', error); return; }
      setWorkouts(data || []);
      setFilteredWorkouts(data || []);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user) fetchWorkouts(); }, [user]);
  useEffect(() => {
    let filtered = workouts;
    if (searchTerm) filtered = filtered.filter(workout => workout.title.toLowerCase().includes(searchTerm.toLowerCase()) || workout.description.toLowerCase().includes(searchTerm.toLowerCase()) || workout.activity_type.toLowerCase().includes(searchTerm.toLowerCase()));
    if (contentTypeFilter !== 'all') filtered = filtered.filter(workout => workout.content_type === contentTypeFilter);
    if (activityTypeFilter !== 'all') filtered = filtered.filter(workout => workout.activity_type === activityTypeFilter);
    setFilteredWorkouts(filtered);
  }, [searchTerm, contentTypeFilter, activityTypeFilter, workouts]);

  const clearFilters = () => { setSearchTerm(''); setContentTypeFilter('all'); setActivityTypeFilter('all'); };
  const isValidVideoUrl = (url: string) => { if (!url) return false; try { new URL(url); return true; } catch { return false; } };
  const handleWatchClick = (workout: WorkoutContent) => {
    if (!isValidVideoUrl(workout.video_url)) { toast({ title: 'Erro', description: 'URL de vídeo inválida para este treino.', variant: 'destructive' }); return; }
    setSelectedWorkout(workout);
    setIsVideoModalOpen(true);
  };

  if (!user) {
    return <div className="min-h-screen bg-background pb-28"><Navbar /><div className="mx-auto max-w-md space-y-4 px-[13px] py-4 pt-[calc(env(safe-area-inset-top)+4rem)]"><div className="text-center"><h1 className="text-2xl font-semibold text-foreground">Acesso restrito</h1><p className="mt-2 text-sm text-muted-foreground">Você precisa estar logado para acessar a Central de Treinos.</p></div><AuthCard mode="login" /></div></div>;
  }

  return (
    <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] py-4">
        <AppPageHeader title="Central de Treinos" icon={Dumbbell} />

        <AppSection title="Buscar e filtrar" contentClassName="space-y-2.5">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Buscar treinos e dicas..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="h-10 rounded-full pl-9 text-base" /></div>
          <div className="grid grid-cols-2 gap-2">
            <SectionPicker title="Tipo" placeholder="Tipo" value={contentTypeFilter} onChange={setContentTypeFilter} options={[{ id: 'all', label: 'Todos os tipos' }, { id: 'workout', label: 'Treinos' }, { id: 'tip', label: 'Dicas' }]} />
            <SectionPicker title="Atividade" placeholder="Atividade" value={activityTypeFilter} onChange={setActivityTypeFilter} options={[{ id: 'all', label: 'Todas' }, ...[...new Set(workouts.map(w => w.activity_type))].sort().map(type => ({ id: type, label: type }))]} />
          </div>
          {(searchTerm || contentTypeFilter !== 'all' || activityTypeFilter !== 'all') && <Button variant="ghost" onClick={clearFilters} className="h-9 rounded-full px-3 text-xs text-primary"><RotateCcw className="h-3.5 w-3.5" />Limpar filtros</Button>}
        </AppSection>

        {loading ? (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Card key={i} className="overflow-hidden rounded-3xl border-border/60 shadow-bento"><Skeleton className="aspect-[16/9] w-full" /><CardContent className="space-y-2 p-3.5"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-full" /><Skeleton className="h-9 w-full rounded-full" /></CardContent></Card>)}</div>
        ) : filteredWorkouts.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {filteredWorkouts.map(workout => (
              <Card key={workout.id} className="overflow-hidden rounded-3xl border-border/60 bg-card shadow-bento">
                <div className="relative aspect-[16/9] bg-primary/10">
                  {workout.thumbnail_url ? <img src={workout.thumbnail_url} alt={workout.title} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center"><Activity className="h-9 w-9 text-primary/50" /></div>}
                  <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] text-primary shadow-sm">{workout.content_type === 'workout' ? 'Treino' : 'Dica'}</span>
                </div>
                <CardContent className="p-3.5">
                  <h2 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-foreground">{workout.title}</h2>
                  <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">{workout.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Activity className="h-3 w-3 text-primary" />{workout.activity_type}</span>
                    {workout.duration > 0 && <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-primary" />{workout.duration} min</span>}
                    {workout.calories > 0 && <span className="flex items-center gap-1"><Flame className="h-3 w-3 text-primary" />{workout.calories} kcal</span>}
                  </div>
                  <Button className="mt-3 h-10 w-full rounded-full text-xs" onClick={() => handleWatchClick(workout)} disabled={!workout.video_url}><Play className="h-4 w-4" />Assistir agora</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-border/60 bg-card px-5 py-10 text-center shadow-bento"><Activity className="mx-auto h-9 w-9 text-primary/40" /><h2 className="mt-3 text-sm font-medium text-foreground">Nenhum treino encontrado</h2><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">Ajuste os filtros para ver outros treinos e dicas.</p><Button onClick={clearFilters} variant="outline" className="mt-4 h-10 rounded-full text-xs"><RotateCcw className="h-4 w-4" />Limpar filtros</Button></div>
        )}
      </main>
      <VideoModal isOpen={isVideoModalOpen} onClose={() => { setIsVideoModalOpen(false); setSelectedWorkout(null); }} workout={selectedWorkout} />
    </div>
  );
};

export default Treinos;
