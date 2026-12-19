import { Apple, Coffee, Moon, MoonStar, Utensils, type LucideIcon } from 'lucide-react';
import React from 'react';

const MEAL_TYPES = [
  { value: 'cafe_da_manha', label: 'Café da Manhã', icon: Coffee },
  { value: 'lanche', label: 'Lanche', icon: Apple },
  { value: 'almoco', label: 'Almoço', icon: Utensils },
  { value: 'jantar', label: 'Jantar', icon: Moon },
  { value: 'ceia', label: 'Ceia', icon: MoonStar },
];

export const MEAL_TYPE_MAP: Record<string, { label: string; icon: LucideIcon }> = Object.fromEntries(
  MEAL_TYPES.map(t => [t.value, { label: t.label, icon: t.icon }])
);

interface MealTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export const MealTypeSelector: React.FC<MealTypeSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="mb-4">
      <p className="text-sm font-medium text-foreground/85 mb-2">Tipo de Refeição</p>
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          {MEAL_TYPES.slice(0, 2).map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => onChange(type.value)}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                value === type.value
                  ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105'
                  : 'bg-white/[0.07] text-foreground/85 border-white/10 hover:border-primary/50 hover:bg-primary/10'
              }`}
            >
              <type.icon className="size-4 shrink-0" />{type.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {MEAL_TYPES.slice(2, 5).map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => onChange(type.value)}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                value === type.value
                  ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105'
                  : 'bg-white/[0.07] text-foreground/85 border-white/10 hover:border-primary/50 hover:bg-primary/10'
              }`}
            >
              <type.icon className="size-4 shrink-0" />{type.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
