import { GlassIcon } from "@/components/GlassIcon";
import { PrivateImage } from "@/components/PrivateImage";
import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { AuthCard } from '@/components/AuthCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { History, Star, Trash2, Plus, Repeat } from 'lucide-react';
import { useRecentMeals, useYesterdayMeals, RecentMeal } from '@/hooks/useRecentMeals';
import { useFavoriteMeals, useAddFavoriteMeal, useRemoveFavoriteMeal, useTouchFavoriteMeal, FavoriteMeal } from '@/hooks/useFavoriteMeals';
import { logMeal } from '@/lib/logMeal';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

const AdicionarRefeicao = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState('recentes');
  const [logging, setLogging] = useState<string | null>(null);
  const { data: recents, isLoading: loadingRecents } = useRecentMeals(40);
  const { data: yesterday, isLoading: loadingYesterday } = useYesterdayMeals();
  const { data: favorites, isLoading: loadingFavs } = useFavoriteMeals();
  const addFav = useAddFavoriteMeal();
  const removeFav = useRemoveFavoriteMeal();
  const touchFav = useTouchFavoriteMeal();
  const favoriteKeys = useMemo(() => new Set((favorites ?? []).map(f => `${f.food_name.toLowerCase()}|${f.portion.toLowerCase()}`)), [favorites]);

  if (authLoading) return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" /></div>;
  if (!user) return <AuthCard />;

  const handleLogMeal = async (m: RecentMeal | FavoriteMeal, favId?: string) => {
    setLogging(m.id);
    try {
      await logMeal({ user_id: user.id, food_name: m.food_name, portion: m.portion, calories: m.calories, proteins: Number(m.proteins), carbohydrates: Number(m.carbohydrates), fats: Number(m.fats), meal_type: null, image_url: m.image_url ?? null });
      if (favId) touchFav.mutate(favId);
      toast.success(`${m.food_name} adicionado!`);
      qc.invalidateQueries({ queryKey: ['recent-meals'] });
      qc.invalidateQueries({ queryKey: ['meal-records'] });
    } catch (e: any) { toast.error(e.message ?? 'Erro ao registrar'); } finally { setLogging(null); }
  };

  const handleLogYesterday = async () => {
    if (!yesterday || yesterday.length === 0) return;
    setLogging('__all__');
    try {
      const now = new Date();
      for (const m of yesterday) await logMeal({ user_id: user.id, food_name: m.food_name, portion: m.portion, calories: m.calories, proteins: Number(m.proteins), carbohydrates: Number(m.carbohydrates), fats: Number(m.fats), meal_type: m.meal_type ?? undefined, image_url: m.image_url ?? null, meal_time: now });
      toast.success(`${yesterday.length} refeições de ontem registradas!`);
      qc.invalidateQueries({ queryKey: ['recent-meals'] });
      qc.invalidateQueries({ queryKey: ['meal-records'] });
    } catch (e: any) { toast.error(e.message ?? 'Erro ao replicar'); } finally { setLogging(null); }
  };

  const toggleFavorite = (m: RecentMeal) => {
    const key = `${m.food_name.toLowerCase()}|${m.portion.toLowerCase()}`;
    if (favoriteKeys.has(key)) {
      const fav = favorites?.find(f => `${f.food_name.toLowerCase()}|${f.portion.toLowerCase()}` === key);
      if (fav) removeFav.mutate(fav.id);
    } else addFav.mutate({ food_name: m.food_name, portion: m.portion, calories: m.calories, proteins: Number(m.proteins), carbohydrates: Number(m.carbohydrates), fats: Number(m.fats), meal_type: m.meal_type ?? null, image_url: m.image_url ?? null });
  };

  const renderMealRow = (m: RecentMeal | FavoriteMeal, isFavorite: boolean, favId?: string) => {
    const key = `${m.food_name.toLowerCase()}|${m.portion.toLowerCase()}`;
    const isFav = favoriteKeys.has(key);
    return (
      <article key={m.id} className="rounded-3xl border border-border/60 bg-card p-3 shadow-bento">
        <div className="flex items-center gap-3">
          {m.image_url ? <PrivateImage src={m.image_url} alt={m.food_name} className="h-12 w-12 shrink-0 rounded-xl object-cover" /> : <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10"><GlassIcon name="registrar-refeicao" className="size-9" /></div>}
          <div className="min-w-0 flex-1"><h2 className="line-clamp-2 text-sm font-medium leading-5 text-foreground">{m.food_name}</h2><p className="mt-0.5 truncate text-xs text-muted-foreground">{m.portion} · {m.calories} kcal</p></div>
          <Button size="icon" variant="ghost" className="h-10 w-10 shrink-0 rounded-full text-primary" onClick={() => isFavorite ? removeFav.mutate(favId!) : toggleFavorite(m as RecentMeal)} aria-label={isFavorite || isFav ? 'Remover dos favoritos' : 'Favoritar'}>{isFavorite ? <Trash2 className="h-4 w-4" /> : <Star className={`h-4 w-4 ${isFav ? 'fill-primary' : ''}`} />}</Button>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <p className="text-[11px] text-muted-foreground">P {Number(m.proteins).toFixed(0)}g · C {Number(m.carbohydrates).toFixed(0)}g · G {Number(m.fats).toFixed(0)}g</p>
          <Button size="sm" className="h-9 shrink-0 rounded-full px-3 text-xs" onClick={() => handleLogMeal(m, favId)} disabled={logging === m.id}><Plus className="h-3.5 w-3.5" />{logging === m.id ? 'Adicionando' : 'Adicionar'}</Button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Registrar refeição" icon="registrar-refeicao" />
        {(yesterday?.length ?? 0) > 0 && <AppSection title="Repetir refeições de ontem"><p className="text-xs text-muted-foreground">{yesterday!.length} refeição{yesterday!.length === 1 ? '' : 'es'} registrada{yesterday!.length === 1 ? '' : 's'} ontem</p><Button className="mt-3 h-10 w-full rounded-full text-xs" onClick={handleLogYesterday} disabled={logging === '__all__'}><Repeat className="h-4 w-4" />{logging === '__all__' ? 'Replicando...' : 'Replicar tudo de ontem'}</Button></AppSection>}

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-full bg-muted p-1"><TabsTrigger className="rounded-full text-xs" value="recentes"><History className="h-3.5 w-3.5" />Recentes</TabsTrigger><TabsTrigger className="rounded-full text-xs" value="favoritos"><Star className="h-3.5 w-3.5" />Favoritos</TabsTrigger></TabsList>
          <TabsContent value="recentes" className="mt-3 space-y-2.5">{loadingRecents ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-3xl" />) : (recents?.length ?? 0) === 0 ? <div className="rounded-3xl border border-border/60 bg-card px-4 py-8 text-center text-sm text-muted-foreground shadow-bento">Você ainda não registrou nenhuma refeição.</div> : recents!.map(m => renderMealRow(m, false))}</TabsContent>
          <TabsContent value="favoritos" className="mt-3 space-y-2.5">{loadingFavs ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-3xl" />) : (favorites?.length ?? 0) === 0 ? <div className="rounded-3xl border border-border/60 bg-card px-4 py-8 text-center text-sm text-muted-foreground shadow-bento">Toque na estrela em uma refeição recente para adicioná-la aqui.</div> : favorites!.map(f => renderMealRow(f, true, f.id))}</TabsContent>
        </Tabs>
        <Button variant="outline" className="h-10 w-full rounded-full text-sm" onClick={() => navigate('/alimentos')}>Buscar em alimentos brasileiros</Button>
      </main>
    </div>
  );
};

export default AdicionarRefeicao;
