import React, { useState, useEffect } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DailyControlSection } from '@/components/DailyControlSection';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { calculateHydrationNutritionTotals } from '@/data/hydrationCatalog';

interface DayMeal {
  id: string;
  food_name: string;
  meal_time: string;
  portion: string;
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
}

export interface WeeklySummaryData {
  id?: string;
  user_id: string;
  date: string;
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
  created_at?: string;
}

interface WeeklySummaryProps {
  className?: string;
}

const DAYS_OF_WEEK = [
  { short: 'Dom', full: 'Domingo', index: 0 },
  { short: 'Seg', full: 'Segunda', index: 1 },
  { short: 'Ter', full: 'Terça', index: 2 },
  { short: 'Qua', full: 'Quarta', index: 3 },
  { short: 'Qui', full: 'Quinta', index: 4 },
  { short: 'Sex', full: 'Sexta', index: 5 },
  { short: 'Sáb', full: 'Sábado', index: 6 }
];

const SummaryMetric = ({ value, label, accent = false }: { value: number; label: string; accent?: boolean }) => (
  <div className="min-w-0 text-center">
    <p className={`text-base font-semibold tabular-nums ${accent ? 'text-primary' : 'text-foreground'}`}>
      {Math.round(value).toLocaleString('pt-BR')}
    </p>
    <p className="mt-0.5 truncate text-[10px] leading-4 text-muted-foreground">{label}</p>
  </div>
);

export const WeeklySummary: React.FC<WeeklySummaryProps> = ({ className }) => {
  const { user } = useAuth();
  const [weeklyData, setWeeklyData] = useState<WeeklySummaryData[]>([]);
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());
  const [isLoading, setIsLoading] = useState(true);

  const [dayMeals, setDayMeals] = useState<DayMeal[]>([]);
  const [isLoadingMeals, setIsLoadingMeals] = useState(false);

  useEffect(() => {
    if (user) {
      loadWeeklyData();
    }
  }, [user]);

  // Recarregar dados a cada 30 segundos
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      loadWeeklyData();
      loadDayMeals(selectedDay);
    }, 30000);
    return () => clearInterval(interval);
  }, [user, selectedDay]);

  // Carregar refeições quando o dia selecionado mudar
  useEffect(() => {
    if (user) {
      loadDayMeals(selectedDay);
    }
  }, [user, selectedDay]);

  const loadDayMeals = async (dayIndex: number) => {
    if (!user) return;
    setIsLoadingMeals(true);
    try {
      const today = new Date();
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() - today.getDay() + dayIndex);
      const dateString = targetDate.toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('meal_records')
        .select('id, food_name, meal_time, portion, calories, carbohydrates, proteins, fats')
        .eq('user_id', user.id)
        .gte('meal_time', `${dateString}T00:00:00.000Z`)
        .lt('meal_time', `${dateString}T23:59:59.999Z`)
        .order('meal_time');

      if (error) {
        console.error('Erro ao buscar refeições do dia:', error);
        setDayMeals([]);
        return;
      }
      setDayMeals(data || []);
    } catch (error) {
      console.error('Erro ao carregar refeições:', error);
      setDayMeals([]);
    } finally {
      setIsLoadingMeals(false);
    }
  };

  const formatMealTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDeleteMeal = async (mealId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta refeição?')) return;
    try {
      const { error } = await supabase
        .from('meal_records')
        .delete()
        .eq('id', mealId);
      if (error) throw error;
      toast({ title: 'Refeição excluída com sucesso' });
      loadDayMeals(selectedDay);
      loadWeeklyData();
    } catch (error) {
      console.error('Erro ao excluir refeição:', error);
      toast({ title: 'Erro ao excluir refeição', variant: 'destructive' });
    }
  };

  const loadWeeklyData = async () => {
    if (!user) return;

    try {
      // Calcular dados dos últimos 7 dias (refeições + hidratação)
      const weekDates = getCurrentWeekDates(new Date());
      const weekData: WeeklySummaryData[] = [];
      const firstDate = weekDates[0];
      const lastDate = weekDates[weekDates.length - 1];

      const [{ data: mealRecords, error: mealsError }, { data: hydrationRecords, error: hydrationError }] = await Promise.all([
        supabase
          .from('meal_records')
          .select('meal_time, calories, carbohydrates, proteins, fats')
          .eq('user_id', user.id)
          .gte('meal_time', `${firstDate}T00:00:00.000Z`)
          .lt('meal_time', `${lastDate}T23:59:59.999Z`),
        supabase
          .from('hydration_records')
          .select('consumption_date, beverage_key, volume_ml, calories')
          .eq('user_id', user.id)
          .gte('consumption_date', firstDate)
          .lte('consumption_date', lastDate),
      ]);

      if (mealsError) {
        console.error('Erro ao buscar refeições:', mealsError);
      }

      if (hydrationError) {
        console.error('Erro ao buscar hidratação:', hydrationError);
      }

      for (const date of weekDates) {
        const dayMeals = (mealRecords || []).filter((meal) => {
          const mealDate = new Date(meal.meal_time).toISOString().split('T')[0];
          return mealDate === date;
        });
        const dayHydration = (hydrationRecords || []).filter((record) => record.consumption_date === date);

        const mealTotals = dayMeals.reduce(
          (acc, meal) => ({
            calories: acc.calories + (meal.calories || 0),
            carbohydrates: acc.carbohydrates + (meal.carbohydrates || 0),
            proteins: acc.proteins + (meal.proteins || 0),
            fats: acc.fats + (meal.fats || 0),
          }),
          { calories: 0, carbohydrates: 0, proteins: 0, fats: 0 }
        );

        const hydrationTotals = calculateHydrationNutritionTotals(dayHydration || []);

        const dailyData = {
          user_id: user.id,
          date,
          calories: mealTotals.calories + hydrationTotals.calories,
          carbohydrates: mealTotals.carbohydrates + hydrationTotals.carbohydrates,
          proteins: mealTotals.proteins,
          fats: mealTotals.fats,
        };

        if (dailyData.calories > 0 || dailyData.carbohydrates > 0 || dailyData.proteins > 0 || dailyData.fats > 0) {
          await supabase
            .from('weekly_summaries')
            .upsert(dailyData, { onConflict: 'user_id,date' });

          weekData.push(dailyData);
        }
      }

      setWeeklyData(weekData);
    } catch (error) {
      console.error('Erro ao carregar dados semanais:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentWeekDates = (date: Date): string[] => {
    const week = [];
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day.toISOString().split('T')[0]);
    }

    return week;
  };

  const getDataForDay = (dayIndex: number): WeeklySummaryData | null => {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - today.getDay() + dayIndex);
    const dateString = targetDate.toISOString().split('T')[0];
    
    return weeklyData.find(data => data.date === dateString) || null;
  };

  const selectedDayData = getDataForDay(selectedDay);
  const selectedDayName = DAYS_OF_WEEK[selectedDay];

  // Calcular médias semanais
  const weeklyAverages = {
    calories: Math.round(weeklyData.reduce((acc, day) => acc + day.calories, 0) / Math.max(weeklyData.length, 1)),
    carbohydrates: Math.round(weeklyData.reduce((acc, day) => acc + day.carbohydrates, 0) / Math.max(weeklyData.length, 1)),
    proteins: Math.round(weeklyData.reduce((acc, day) => acc + day.proteins, 0) / Math.max(weeklyData.length, 1)),
    fats: Math.round(weeklyData.reduce((acc, day) => acc + day.fats, 0) / Math.max(weeklyData.length, 1))
  };

  const today = new Date().getDay();

  if (isLoading) {
    return (
      <DailyControlSection title="Resumo semanal" className={className}>
        <div className="mt-3 animate-pulse space-y-2 border-t border-border/70 pt-4" aria-label="Carregando resumo semanal">
          <div className="h-8 rounded-full bg-muted" />
          <div className="h-4 w-2/3 rounded-full bg-muted" />
          <div className="h-4 w-1/2 rounded-full bg-muted" />
        </div>
      </DailyControlSection>
    );
  }

  return (
    <DailyControlSection
      title="Resumo semanal"
      className={className}
      aside={<span className="text-[11px] text-muted-foreground">{weeklyData.length} {weeklyData.length === 1 ? 'dia registrado' : 'dias registrados'}</span>}
    >
      <div className="mt-3 grid grid-cols-7 gap-1 border-t border-border/70 pt-3">
        {DAYS_OF_WEEK.map((day) => {
          const hasData = getDataForDay(day.index) !== null;
          const isToday = day.index === today;
          const isSelected = day.index === selectedDay;

          return (
            <Button
              key={day.index}
              onClick={() => setSelectedDay(day.index)}
              variant="ghost"
              size="sm"
              aria-label={day.full}
              aria-pressed={isSelected}
              className={`relative h-8 min-w-0 rounded-full px-0 text-[10px] font-medium transition-colors ${
                isSelected
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                  : hasData
                    ? 'text-foreground hover:bg-muted'
                    : 'text-muted-foreground/60 hover:bg-muted'
              } ${isToday && !isSelected ? 'ring-1 ring-primary/40' : ''}`}
            >
              {day.short}
              {hasData && <span className={`absolute bottom-0.5 h-0.5 w-0.5 rounded-full ${isSelected ? 'bg-primary-foreground' : 'bg-primary'}`} />}
            </Button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-border/70 pt-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs text-foreground">{selectedDayName.full}</h3>
          {selectedDay === today && <span className="text-[10px] text-primary">Hoje</span>}
        </div>

        {selectedDayData ? (
          <div className="mt-3 grid grid-cols-2 gap-y-3 min-[360px]:grid-cols-4">
            <SummaryMetric value={selectedDayData.calories} label="kcal" accent />
            <SummaryMetric value={selectedDayData.carbohydrates} label="Carb. (g)" />
            <SummaryMetric value={selectedDayData.proteins} label="Prot. (g)" />
            <SummaryMetric value={selectedDayData.fats} label="Gord. (g)" />
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">Nenhum dado registrado para este dia.</p>
        )}
      </div>

      {dayMeals.length > 0 && (
        <div className="mt-3 border-t border-border/70 pt-3">
          <h3 className="text-xs text-muted-foreground">Refeições de {selectedDayName.full}</h3>
          <div className="mt-1">
            {dayMeals.map((meal) => (
              <article key={meal.id} className="border-b border-border/60 py-3 last:border-b-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="min-w-0 break-words text-sm font-medium leading-5 text-foreground">{meal.food_name}</h4>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="flex items-center gap-1 whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatMealTime(meal.meal_time)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-full text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteMeal(meal.id)}
                      aria-label={`Excluir ${meal.food_name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <p className="min-w-0 break-words text-xs leading-4 text-muted-foreground">{meal.portion}</p>
                  <p className="shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-primary">
                    {Math.round(meal.calories)} <span className="text-[11px] font-normal">kcal</span>
                  </p>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] leading-4 text-muted-foreground">
                  <span className="whitespace-nowrap">Carb. {Math.round(meal.carbohydrates)} g</span>
                  <span className="whitespace-nowrap">Prot. {Math.round(meal.proteins)} g</span>
                  <span className="whitespace-nowrap">Gord. {Math.round(meal.fats)} g</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {isLoadingMeals && <p className="mt-3 animate-pulse text-xs text-muted-foreground">Carregando refeições...</p>}

      {weeklyData.length > 0 && (
        <div className="mt-3 border-t border-border/70 pt-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs text-foreground">Médias da semana</h3>
            <span className="text-[10px] text-muted-foreground">por dia registrado</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-y-3 min-[360px]:grid-cols-4">
            <SummaryMetric value={weeklyAverages.calories} label="kcal/dia" accent />
            <SummaryMetric value={weeklyAverages.carbohydrates} label="Carb. (g/dia)" />
            <SummaryMetric value={weeklyAverages.proteins} label="Prot. (g/dia)" />
            <SummaryMetric value={weeklyAverages.fats} label="Gord. (g/dia)" />
          </div>
        </div>
      )}
    </DailyControlSection>
  );
};

export const saveWeeklySummary = async (
  userId: string,
  data: { calories: number; carbohydrates: number; proteins: number; fats: number }
): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const newRecord = {
      user_id: userId,
      date: today,
      calories: Math.round(data.calories),
      carbohydrates: Math.round(data.carbohydrates),
      proteins: Math.round(data.proteins),
      fats: Math.round(data.fats)
    };

    // Usar upsert para inserir ou atualizar o registro
    const { error } = await supabase
      .from('weekly_summaries')
      .upsert(newRecord, {
        onConflict: 'user_id,date'
      });

    if (error) {
      console.error('Erro ao salvar no Supabase:', error);
      throw error;
    }

    console.log('Resumo semanal salvo com sucesso');
  } catch (error) {
    console.error('Erro ao salvar resumo semanal:', error);
    throw error;
  }
};