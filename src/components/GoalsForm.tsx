import { useState } from 'react';
import { Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DailyGoal } from '@/pages/DailyControl';
import { DailyControlSection } from '@/components/DailyControlSection';

interface GoalsFormProps {
  onSave: (goals: Omit<DailyGoal, 'id' | 'created_at' | 'user_id'>) => void;
  onCancel: () => void;
  initialGoals?: DailyGoal | null;
}

export const GoalsForm = ({ onSave, onCancel, initialGoals }: GoalsFormProps) => {
  const [formData, setFormData] = useState({
    calories: initialGoals?.calories || 2000,
    carbohydrates: initialGoals?.carbohydrates || 250,
    proteins: initialGoals?.proteins || 150,
    fats: initialGoals?.fats || 65,
    diet_objective: initialGoals?.diet_objective || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  return (
    <DailyControlSection
      title={initialGoals ? 'Editar metas' : 'Configurar metas diárias'}
      aside={
        <Button
          type="button"
          onClick={onCancel}
          size="icon"
          className="h-8 w-8 rounded-xl"
          aria-label="Fechar formulário de metas"
        >
          <X className="h-4 w-4" />
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="mt-3 space-y-4 border-t border-border/70 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="calories" className="text-xs">Calorias (kcal)</Label>
            <Input
              id="calories"
              type="number"
              value={formData.calories}
              onChange={(e) => handleInputChange('calories', parseInt(e.target.value) || 0)}
              className="h-10 rounded-xl text-base"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="carbohydrates" className="text-xs">Carboidratos (g)</Label>
            <Input
              id="carbohydrates"
              type="number"
              value={formData.carbohydrates}
              onChange={(e) => handleInputChange('carbohydrates', parseInt(e.target.value) || 0)}
              className="h-10 rounded-xl text-base"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proteins" className="text-xs">Proteínas (g)</Label>
            <Input
              id="proteins"
              type="number"
              value={formData.proteins}
              onChange={(e) => handleInputChange('proteins', parseInt(e.target.value) || 0)}
              className="h-10 rounded-xl text-base"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fats" className="text-xs">Gorduras (g)</Label>
            <Input
              id="fats"
              type="number"
              value={formData.fats}
              onChange={(e) => handleInputChange('fats', parseInt(e.target.value) || 0)}
              className="h-10 rounded-xl text-base"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="diet_objective" className="text-xs">Objetivo da dieta</Label>
          <Textarea
            id="diet_objective"
            value={formData.diet_objective}
            onChange={(e) => handleInputChange('diet_objective', e.target.value)}
            placeholder="Ex: Perder peso, ganhar massa muscular, manter peso..."
            className="min-h-20 rounded-xl text-base"
            required
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" className="h-10 flex-1 rounded-full px-3 text-xs sm:text-sm">
            <Save className="h-4 w-4" />
            Salvar metas
          </Button>
          <Button type="button" onClick={onCancel} variant="outline" className="h-10 flex-1 rounded-full px-3 text-xs sm:text-sm">
            Cancelar
          </Button>
        </div>
      </form>
    </DailyControlSection>
  );
};
