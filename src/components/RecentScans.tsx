import { PrivateImage } from "@/components/PrivateImage";
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface MealRecord { id: string; food_name: string; calories: number; created_at: string; image_url: string | null; proteins: number; carbohydrates: number; fats: number; portion: string; meal_type: string | null; meal_time: string; }
const mealTypeLabels: Record<string, string> = { cafe_da_manha: 'Café da Manhã', almoco: 'Almoço', jantar: 'Jantar', lanche: 'Lanche', outro: 'Outro' };

export const RecentScans: React.FC = () => {
  const { user } = useAuth();
  const [selectedMeal, setSelectedMeal] = useState<MealRecord | null>(null);
  const { data: recentMeals, isLoading } = useQuery({
    queryKey: ['recent-scans', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from('meal_records').select('id, food_name, calories, created_at, image_url, proteins, carbohydrates, fats, portion, meal_type, meal_time').eq('user_id', user.id).not('image_url', 'is', null).order('created_at', { ascending: false }).limit(5);
      if (error) throw error;
      return (data || []) as MealRecord[];
    }, enabled: !!user,
  });
  if (isLoading || !recentMeals || recentMeals.length === 0) return null;

  return (
    <section className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento" aria-labelledby="recent-scans-title">
      <h2 id="recent-scans-title" className="text-[13px] font-normal text-primary">Últimas análises</h2>
      <div className="mt-2 divide-y divide-border/60">{recentMeals.map(meal => <button type="button" key={meal.id} onClick={() => setSelectedMeal(meal)} className="flex w-full items-center gap-3 py-2.5 text-left first:pt-1 last:pb-0"><PrivateImage src={meal.image_url!} alt={meal.food_name} className="h-14 w-14 shrink-0 rounded-xl object-cover" loading="lazy" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-foreground">{meal.food_name}</p><p className="mt-1 text-xs font-medium text-primary">{meal.calories} kcal</p><p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground"><Clock className="h-3 w-3" />{formatDistanceToNow(new Date(meal.created_at), { addSuffix: true, locale: ptBR })}</p></div><ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" /></button>)}</div>

      <Dialog open={!!selectedMeal} onOpenChange={open => !open && setSelectedMeal(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 rounded-2xl border-2 border-primary bg-popover p-0 shadow-xl"><DialogTitle className="sr-only">Detalhes da refeição</DialogTitle>{selectedMeal && <div>{selectedMeal.image_url && <PrivateImage src={selectedMeal.image_url} alt={selectedMeal.food_name} className="h-44 w-full rounded-t-2xl object-cover" />}<div className="p-4"><h3 className="text-base font-medium text-foreground">{selectedMeal.food_name}</h3><div className="mt-1.5 flex items-start gap-2 text-xs leading-5 text-muted-foreground">{selectedMeal.meal_type && <span className="shrink-0 whitespace-nowrap rounded-full bg-primary/20 px-2 text-pink-300">{mealTypeLabels[selectedMeal.meal_type] || selectedMeal.meal_type}</span>}<span className="min-w-0">{selectedMeal.portion}</span></div><div className="mt-4 grid grid-cols-4 divide-x divide-border/60 border-y border-border/60 py-3 text-center"><div><p className="text-sm font-semibold">{selectedMeal.calories}</p><p className="text-[10px] text-muted-foreground">kcal</p></div><div><p className="text-sm font-semibold">{selectedMeal.proteins}g</p><p className="text-[10px] text-muted-foreground">proteínas</p></div><div><p className="text-sm font-semibold">{selectedMeal.carbohydrates}g</p><p className="text-[10px] text-muted-foreground">carb.</p></div><div><p className="text-sm font-semibold">{selectedMeal.fats}g</p><p className="text-[10px] text-muted-foreground">gorduras</p></div></div><p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{format(new Date(selectedMeal.created_at), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}</p></div></div>}</DialogContent>
      </Dialog>
    </section>
  );
};
