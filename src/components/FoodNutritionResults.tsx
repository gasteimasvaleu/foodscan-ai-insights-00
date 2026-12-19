import { AppSection } from '@/components/AppSection';
import React, { useState, useEffect, useMemo } from 'react';
import { RotateCcw, Save, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PortionSelector } from './PortionSelector';
import { MultipleElementsPortionSelector } from './MultipleElementsPortionSelector';
import { FoodDetailsCard } from './FoodDetailsCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { NutritionData, ElementPortion } from '@/types/nutrition';
import { MealTypeSelector } from './MealTypeSelector';

interface FoodNutritionResultsProps {
  data: NutritionData;
  onReset: () => void;
  imageUrl?: string;
}

export const FoodNutritionResults: React.FC<FoodNutritionResultsProps> = ({ data, onReset, imageUrl }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentPortion, setCurrentPortion] = useState<string>('');
  const [portionGrams, setPortionGrams] = useState<number>(100);
  const [elementPortions, setElementPortions] = useState<ElementPortion[]>([]);
  const [mealType, setMealType] = useState<string>('almoco');
  const [isSaving, setIsSaving] = useState(false);

  const hasMultipleElements = data.elements && data.elements.length > 1;
  
  console.log("=== FOODNUTRITIONRESULTS DEBUG ===");
  console.log("data.elements:", data.elements);  
  console.log("hasMultipleElements:", hasMultipleElements);

  // Inicializar porções padrão para elementos múltiplos (100g cada)
  useEffect(() => {
    if (hasMultipleElements && data.elements && elementPortions.length === 0) {
      const defaultPortions: ElementPortion[] = data.elements.map(element => ({
        elementName: element.name,
        portion: `${element.estimated_weight || 100}g`,
        grams: element.estimated_weight || 100
      }));
      setElementPortions(defaultPortions);
    }
  }, [hasMultipleElements, data.elements, elementPortions.length]);

  const handlePortionChange = (portion: string, grams: number) => {
    setCurrentPortion(portion);
    setPortionGrams(grams);
  };

  const handleElementPortionsChange = (portions: ElementPortion[]) => {
    setElementPortions(portions);
  };

  const calculateNutrition = (baseValue: number) => {
    const multiplier = portionGrams / 100;
    return Math.round(baseValue * multiplier);
  };

  const calculateMultipleElementsNutrition = () => {
    if (!hasMultipleElements || !data.elements) {
      // Fallback para elemento único
      return {
        calories: calculateNutrition(data.nutrition.calories),
        carbohydrates: calculateNutrition(data.nutrition.carbohydrates),
        proteins: calculateNutrition(data.nutrition.proteins),
        fats: calculateNutrition(data.nutrition.fats)
      };
    }

    let totalCalories = 0;
    let totalCarbohydrates = 0;
    let totalProteins = 0;
    let totalFats = 0;

    data.elements.forEach((element, index) => {
      const portion = elementPortions[index];
      if (portion) {
        const multiplier = portion.grams / 100;
        totalCalories += Math.round(element.nutrition.calories * multiplier);
        totalCarbohydrates += Math.round(element.nutrition.carbohydrates * multiplier);
        totalProteins += Math.round(element.nutrition.proteins * multiplier);
        totalFats += Math.round(element.nutrition.fats * multiplier);
      }
    });

    return {
      calories: totalCalories,
      carbohydrates: totalCarbohydrates,
      proteins: totalProteins,
      fats: totalFats
    };
  };

  // Usar useMemo para recalcular automaticamente quando as porções mudarem
  const nutritionValues = useMemo(() => {
    return calculateMultipleElementsNutrition();
  }, [hasMultipleElements, data.elements, elementPortions, portionGrams, data.nutrition]);
  
  const { calories, carbohydrates, proteins, fats } = nutritionValues;

  const handleSaveMeal = async () => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      // Upload image to storage if available
      let uploadedImageUrl: string | null = null;
      if (imageUrl) {
        try {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          const fileExt = blob.type.split('/')[1] || 'jpg';
          const fileName = `${user.id}/${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from('assessments')
            .upload(fileName, blob, { cacheControl: '3600', upsert: false });
          if (!uploadError) {
            const { data: urlData } = supabase.storage.from('assessments').getPublicUrl(fileName);
            uploadedImageUrl = urlData.publicUrl;
          }
        } catch (uploadErr) {
          console.warn('Erro ao fazer upload da imagem:', uploadErr);
        }
      }

      const { data: savedData, error } = await supabase.from('meal_records').insert([
        {
          food_name: data.foodName,
          calories: calories,
          carbohydrates: carbohydrates,
          proteins: proteins,
          fats: fats,
          portion: hasMultipleElements 
            ? elementPortions.map(ep => `${ep.elementName}: ${ep.portion}`).join(', ')
            : currentPortion || `${portionGrams}g`,
          meal_time: new Date().toISOString(),
          meal_type: mealType,
          user_id: user.id,
          image_url: uploadedImageUrl,
        },
      ]).select().single();

      if (error) {
        throw error;
      }

      toast({
        title: "Sucesso",
        description: "Refeição salva com sucesso!",
      });

      // Redirecionar para a página de Controle Diário
      navigate('/controle-diario');

    } catch (error) {
      console.error('Erro ao salvar refeição:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar refeição. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <AppSection title="Resultado nutricional" tone="dark">
        <h2 className="text-base font-medium leading-6 text-bento-on">{data.foodName}</h2>
        <p className="mt-1 text-xs leading-5 text-bento-on/60">{data.description}</p>
        <div className="mt-4 border-y border-bento-glass/10 py-3 text-center"><p className="text-2xl font-semibold leading-9 text-bento-on">{calories} <span className="text-sm font-normal text-bento-on/60">kcal</span></p><p className="mt-1 text-[11px] text-bento-on/50">na porção selecionada</p></div>
        <div className="mt-3 grid grid-cols-3 divide-x divide-bento-glass/10 text-center"><div><p className="text-base font-semibold text-bento-on">{carbohydrates}g</p><p className="mt-0.5 text-[11px] text-bento-on/50">Carboidratos</p></div><div><p className="text-base font-semibold text-bento-on">{proteins}g</p><p className="mt-0.5 text-[11px] text-bento-on/50">Proteínas</p></div><div><p className="text-base font-semibold text-bento-on">{fats}g</p><p className="mt-0.5 text-[11px] text-bento-on/50">Gorduras</p></div></div>
      </AppSection>

      {hasMultipleElements && <div className="flex items-start gap-2.5 rounded-3xl border border-border/60 bg-card p-3.5 shadow-bento"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><div className="text-xs leading-5 text-muted-foreground"><p className="font-medium text-foreground">Múltiplos elementos identificados</p><p className="mt-1">A IA estimou o peso de cada elemento. Ajuste as porções abaixo se necessário.</p></div></div>}

      <AppSection title="Ajustar porção">
        {hasMultipleElements ? <MultipleElementsPortionSelector elements={data.elements || []} onPortionsChange={handleElementPortionsChange} /> : <PortionSelector currentPortion={currentPortion} onPortionChange={handlePortionChange} />}
      </AppSection>

      <FoodDetailsCard elements={data.elements || data.foods_identified} analysisData={{ analysis_summary: data.analysis_summary, overall_confidence: data.overall_confidence, total_estimated_weight: data.total_estimated_weight, cuisine_analysis: data.cuisine_analysis, comprehensive_observations: data.comprehensive_observations, dietary_compatibility: data.dietary_compatibility, serving_context: data.serving_context }} />
      <AppSection title="Registrar refeição"><MealTypeSelector value={mealType} onChange={setMealType} /><div className="mt-3 flex flex-col gap-2 sm:flex-row"><Button onClick={onReset} variant="outline" className="h-10 w-full rounded-full text-xs sm:flex-1"><RotateCcw className="h-4 w-4" />Nova análise</Button><Button onClick={handleSaveMeal} disabled={isSaving} className="h-10 w-full rounded-full text-xs sm:flex-1">{isSaving ? <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary-foreground" /> : <Save className="h-4 w-4" />}{isSaving ? 'Salvando...' : 'Salvar refeição'}</Button></div></AppSection>
    </div>
  );
};