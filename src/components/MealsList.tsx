import { Clock, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MealRecord } from '@/pages/DailyControl';
import { MEAL_TYPE_MAP } from './MealTypeSelector';
import { DailyControlSection } from '@/components/DailyControlSection';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface MealsListProps {
  meals: MealRecord[];
  onRefresh: () => void;
  onClearMeals: () => void;
  onAddMeal: () => void;
}

const MEAL_TYPE_ORDER = ['cafe_da_manha', 'lanche', 'almoco', 'jantar', 'ceia', 'outro'];

export const MealsList = ({ meals, onRefresh, onClearMeals, onAddMeal }: MealsListProps) => {
  const formatTime = (dateString: string) => new Date(dateString).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const groupedMeals = meals.reduce<Record<string, MealRecord[]>>((acc, meal) => {
    const type = meal.meal_type || 'outro';
    if (!acc[type]) acc[type] = [];
    acc[type].push(meal);
    return acc;
  }, {});

  const sortedTypes = MEAL_TYPE_ORDER.filter((type) => groupedMeals[type]?.length > 0);

  return (
    <DailyControlSection
      title="Refeições de hoje"
      aside={
        <>
          <span className="mr-1 text-[11px] text-muted-foreground max-[359px]:hidden">
            {meals.length} {meals.length === 1 ? 'item' : 'itens'}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            className="h-8 w-8 rounded-full text-muted-foreground"
            aria-label="Atualizar refeições"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          {meals.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                  aria-label="Limpar refeições do dia"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2 border-primary bg-popover/80 shadow-xl backdrop-blur-md">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-base">Limpar refeições do dia?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Todas as refeições registradas hoje serão removidas permanentemente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-2 sm:space-x-0">
                  <AlertDialogCancel className="mt-0 rounded-xl">Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={onClearMeals} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Limpar refeições
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </>
      }
    >
      {meals.length === 0 ? (
        <div className="mt-3 border-t border-border/70 pt-4 text-center">
          <p className="text-sm text-foreground">Nenhuma refeição registrada</p>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Use o FoodScan para analisar alimentos e registrar sua primeira refeição.
          </p>
          <Button onClick={onAddMeal} className="mt-3 h-9 w-full rounded-full text-xs">
            <Plus className="h-4 w-4" />
            Adicionar refeição
          </Button>
        </div>
      ) : (
        <div className="mt-2">
          {sortedTypes.map((type) => {
            const info = MEAL_TYPE_MAP[type] || { emoji: '🍴', label: 'Outro' };
            const typeMeals = groupedMeals[type];
            return (
              <div key={type} className="mt-3 first:mt-2">
                <h3 className="border-b border-border/70 pb-2 text-xs text-muted-foreground">{info.label}</h3>
                <div>
                  {typeMeals.map((meal, index) => (
                    <article key={meal.id || index} className="border-b border-border/60 py-3 last:border-b-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="min-w-0 break-words text-sm font-medium leading-5 text-foreground">{meal.food_name}</h4>
                        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatTime(meal.meal_time)}
                        </span>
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
            );
          })}
        </div>
      )}
    </DailyControlSection>
  );
};
