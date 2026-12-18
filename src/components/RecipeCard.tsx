import { Clock, Users } from 'lucide-react';

interface RecipeCardProps {
  recipe: { id: number; title: string; image: string; readyInMinutes?: number; servings?: number; nutrition?: { nutrients: Array<{ name: string; amount: number; unit: string }> }; };
  onClick: (id: number) => void;
}

const getNutrient = (nutrients: Array<{ name: string; amount: number; unit: string }>, name: string) => nutrients?.find(n => n.name === name)?.amount ?? 0;

export const RecipeCard = ({ recipe, onClick }: RecipeCardProps) => {
  const nutrients = recipe.nutrition?.nutrients || [];
  const calories = Math.round(getNutrient(nutrients, 'Calories'));
  const protein = Math.round(getNutrient(nutrients, 'Protein'));
  const carbs = Math.round(getNutrient(nutrients, 'Carbohydrates'));
  const fat = Math.round(getNutrient(nutrients, 'Fat'));

  return (
    <button type="button" onClick={() => onClick(recipe.id)} className="overflow-hidden rounded-3xl border border-border/60 bg-card text-left shadow-bento transition-transform duration-200 active:scale-[0.99]">
      <div className="aspect-video bg-muted"><img src={recipe.image} alt={recipe.title} className="h-full w-full object-cover" loading="lazy" /></div>
      <div className="p-3">
        <h2 className="line-clamp-2 min-h-8 text-[13px] font-medium leading-4 text-foreground">{recipe.title}</h2>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">{recipe.readyInMinutes && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{recipe.readyInMinutes} min</span>}{recipe.servings && <span className="flex items-center gap-1"><Users className="h-3 w-3" />{recipe.servings} porções</span>}</div>
        {calories > 0 && <div className="mt-2.5 grid grid-cols-4 divide-x divide-border/60 border-t border-border/60 pt-2 text-center"><div><p className="text-xs font-medium text-foreground">{calories}</p><p className="text-[9px] text-muted-foreground">kcal</p></div><div><p className="text-xs font-medium text-foreground">{protein}g</p><p className="text-[9px] text-muted-foreground">prot.</p></div><div><p className="text-xs font-medium text-foreground">{carbs}g</p><p className="text-[9px] text-muted-foreground">carb.</p></div><div><p className="text-xs font-medium text-foreground">{fat}g</p><p className="text-[9px] text-muted-foreground">gord.</p></div></div>}
      </div>
    </button>
  );
};
