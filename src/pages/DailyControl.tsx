import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from '@/components/Navbar';


import { DailyGoals } from '@/components/DailyGoals';
import { MealsList } from '@/components/MealsList';
import { GoalsForm } from '@/components/GoalsForm';
import { DietAnalysis } from '@/components/DietAnalysis';
import { AuthCard } from '@/components/AuthCard';
import { WeeklySummary, saveWeeklySummary } from '@/components/WeeklySummary';
import { calculateHydrationNutritionTotals } from '@/data/hydrationCatalog';

import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Calendar, Plus, BarChart3 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import VideoOverlay from '@/components/VideoOverlay';
import { useWidgetSync } from '@/hooks/useWidgetSync';
import { WidgetPromoModal } from '@/components/WidgetPromoModal';
import { AIGoalsWizard } from '@/components/AIGoalsWizard';
import { DailyControlSection } from '@/components/DailyControlSection';
import { Sparkles } from 'lucide-react';
export interface DailyGoal {
  id?: string;
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
  diet_objective: string;
  user_id?: string;
  created_at?: string;
}
export interface MealRecord {
  id?: string;
  food_name: string;
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
  portion: string;
  meal_time: string;
  meal_type?: string;
  user_id?: string;
  created_at?: string;
}
const DailyControl = () => {
  const {
    user,
    loading: authLoading
  } = useAuth();
  const navigate = useNavigate();
  const [goals, setGoals] = useState<DailyGoal | null>(null);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [showGoalsForm, setShowGoalsForm] = useState(false);
  const [showAIWizard, setShowAIWizard] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hydrationTotals, setHydrationTotals] = useState({ calories: 0, carbohydrates: 0 });
  const analysisRef = useRef<HTMLDivElement>(null);
  const goalsFormRef = useRef<HTMLDivElement>(null);
  const webhookUrl = 'https://hook.us2.make.com/vjfnqzqryuq9hyay7698pztkyt06chj7';
  const [analysisData, setAnalysisData] = useState<{
    goals: any;
    consumed: any;
  } | null>(null);
  const [weeklyDataUpdateKey, setWeeklyDataUpdateKey] = useState(0);

  // Hydration real data for widget sync
  const [hydrationMl, setHydrationMl] = useState(0);
  const [hydrationTarget, setHydrationTarget] = useState(3000);

  // Sync data to iOS widget via App Groups
  useWidgetSync({ goals, meals, hydrationTotals, hydrationMl, hydrationTarget });

  useEffect(() => {
    if (!authLoading && user) {
      loadUserData();
    } else if (!authLoading && !user) {
      setIsLoading(false);
    }
  }, [user, authLoading]);
  const loadUserData = async () => {
    if (!user) return;
    try {
      // Carregar metas do usuário
      const {
        data: goalsData,
        error: goalsError
      } = await supabase.from('daily_goals').select('*').eq('user_id', user.id).order('created_at', {
        ascending: false
      }).limit(1).maybeSingle();
      if (goalsError) {
        console.error('Erro ao carregar metas:', goalsError);
      } else if (goalsData) {
        setGoals(goalsData);
      }

      // Carregar refeições e hidratação do dia
      const today = new Date().toISOString().split('T')[0];
      const [{ data: mealsData, error: mealsError }, { data: hydrationData, error: hydrationError }, { data: profileData }] = await Promise.all([
        supabase.from('meal_records').select('*').eq('user_id', user.id).gte('created_at', `${today}T00:00:00.000Z`).lt('created_at', `${today}T23:59:59.999Z`).order('created_at', {
          ascending: false
        }),
        supabase.from('hydration_records').select('beverage_key, volume_ml, calories, hydration_impact_ml').eq('user_id', user.id).eq('consumption_date', today),
        supabase.from('profiles').select('hydration_goal_ml').eq('id', user.id).single()
      ]);

      if (mealsError) {
        console.error('Erro ao carregar refeições:', mealsError);
      } else {
        setMeals(mealsData || []);
      }

      if (hydrationError) {
        console.error('Erro ao carregar hidratação:', hydrationError);
      } else {
        const records = hydrationData || [];
        setHydrationTotals(calculateHydrationNutritionTotals(records));
        setHydrationMl(records.reduce((sum, r) => sum + (Number((r as any).hydration_impact_ml) || 0), 0));
      }

      if (profileData) {
        setHydrationTarget(profileData.hydration_goal_ml ?? 3000);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados do usuário",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleSaveGoals = async (newGoals: Omit<DailyGoal, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive"
      });
      return;
    }
    try {
      const {
        data,
        error
      } = await supabase.from('daily_goals').insert([{
        ...newGoals,
        user_id: user.id
      }]).select().single();
      if (error) throw error;
      setGoals(data);
      setShowGoalsForm(false);
      toast({
        title: "Sucesso",
        description: "Metas diárias salvas com sucesso!"
      });
    } catch (error) {
      console.error('Erro ao salvar metas:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar metas diárias",
        variant: "destructive"
      });
    }
  };
  const handleEditGoals = () => {
    setShowGoalsForm(true);
    setTimeout(() => {
      goalsFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleAIApplyGoals = async (aiGoals: { calories: number; carbohydrates: number; proteins: number; fats: number; diet_objective: string }) => {
    await handleSaveGoals(aiGoals);
  };
  const handleEndDay = async () => {
    if (!goals) {
      toast({
        title: "Erro",
        description: "Metas diárias não configuradas",
        variant: "destructive"
      });
      return;
    }
    setIsAnalyzing(true);

    // Calcular totais consumidos
    const consumed = meals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      carbohydrates: acc.carbohydrates + meal.carbohydrates,
      proteins: acc.proteins + meal.proteins,
      fats: acc.fats + meal.fats
    }), {
      calories: 0,
      carbohydrates: 0,
      proteins: 0,
      fats: 0
    });
    const combinedConsumed = {
      calories: consumed.calories + hydrationTotals.calories,
      carbohydrates: consumed.carbohydrates + hydrationTotals.carbohydrates,
      proteins: consumed.proteins,
      fats: consumed.fats
    };
    const payload = {
      date: new Date().toISOString().split('T')[0],
      goals: {
        calories: goals.calories,
        carbohydrates: goals.carbohydrates,
        proteins: goals.proteins,
        fats: goals.fats,
        diet_objective: goals.diet_objective
      },
      consumed: {
        calories: Math.round(combinedConsumed.calories),
        carbohydrates: Math.round(combinedConsumed.carbohydrates),
        proteins: Math.round(combinedConsumed.proteins),
        fats: Math.round(combinedConsumed.fats)
      },
      meals: meals.map(meal => ({
        food_name: meal.food_name,
        calories: meal.calories,
        carbohydrates: meal.carbohydrates,
        proteins: meal.proteins,
        fats: meal.fats,
        portion: meal.portion,
        meal_time: meal.meal_time
      })),
      summary: {
        total_meals: meals.length,
        calorie_difference: combinedConsumed.calories - goals.calories,
        carb_difference: combinedConsumed.carbohydrates - goals.carbohydrates,
        protein_difference: combinedConsumed.proteins - goals.proteins,
        fat_difference: combinedConsumed.fats - goals.fats
      }
    };
    try {
      console.log('Enviando dados para Make:', payload);
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        const result = await response.text();
        setAnalysis(result);

        // Salvar os dados para a análise da IA
        setAnalysisData({
          goals: payload.goals,
          consumed: payload.consumed
        });

        // Salvar dados do resumo semanal
        if (user) {
          await saveWeeklySummary(user.id, combinedConsumed);
          setWeeklyDataUpdateKey(prev => prev + 1); // Força atualização do componente semanal
        }

        toast({
          title: "Sucesso",
          description: "Análise do dia concluída!"
        });

        // Scroll suave até o card de análise
        setTimeout(() => {
          analysisRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }, 100);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Erro ao enviar dados para Make:', error);
      toast({
        title: "Erro",
        description: "Erro ao analisar a dieta. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };
  const handleClearMeals = async () => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive"
      });
      return;
    }
    try {
      // Deletar todas as refeições do dia atual do banco de dados
      const today = new Date().toISOString().split('T')[0];
      const {
        error
      } = await supabase.from('meal_records').delete().eq('user_id', user.id).gte('created_at', `${today}T00:00:00.000Z`).lt('created_at', `${today}T23:59:59.999Z`);
      if (error) {
        throw error;
      }

      // Limpar o estado local
      setMeals([]);
      toast({
        title: "Sucesso",
        description: "Refeições removidas permanentemente!"
      });
    } catch (error) {
      console.error('Erro ao limpar refeições:', error);
      toast({
        title: "Erro",
        description: "Erro ao remover refeições. Tente novamente.",
        variant: "destructive"
      });
    }
  };
  if (authLoading || isLoading) {
    return <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary font-inter pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] py-4">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Carregando...</p>
            </div>
          </div>
        </div>
      </>;
  }
  if (!user) {
    return <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary font-inter pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] py-4">
            <div className="max-w-md mx-auto space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-800 mb-4">
                  Acesso Restrito
                </h1>
                <p className="text-gray-600 mb-8">
                  Você precisa estar logado para acessar o controle diário.
                </p>
              </div>
              <AuthCard mode="login" />
            </div>
          </div>
        </div>
      </>;
  }
  return (
    <>
      <VideoOverlay isVisible={isAnalyzing} message="Analisando seu dia..." subMessage="Calculando seus resultados nutricionais" />
      <Navbar />
      <div className="min-h-screen bg-gradient-primary pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-28">
        <div className="container max-w-4xl mx-auto px-[13px] py-4">
          
          
          <div className="max-w-4xl mx-auto space-y-3">
            <div className="animate-fade-in">
              <div className="flex items-center gap-3 rounded-2xl border border-white/30 bg-gradient-to-r from-primary/20 via-primary/25 to-primary/30 px-4 py-3 shadow-lg backdrop-blur-xl">
                <div className="rounded-xl bg-gradient-to-br from-primary to-accent p-2.5 shadow-lg">
                  <BarChart3 className="h-5 w-5 text-primary-foreground" />
                </div>
                <h1 className="text-xl font-bold text-primary">Controle Diário</h1>
              </div>
            </div>

            {goals ? (
              <DailyGoals goals={goals} meals={meals} hydrationTotals={hydrationTotals} onEditGoals={handleEditGoals} onOpenAIWizard={() => setShowAIWizard(true)} />
            ) : (
              <DailyControlSection title="Metas diárias" tone="dark">
                <div className="mt-3 border-t border-bento-glass/10 pt-4">
                  <p className="text-sm text-bento-on">Configure seus objetivos nutricionais</p>
                  <p className="mt-1 text-xs leading-5 text-bento-on/60">Defina calorias e macronutrientes para acompanhar o seu dia.</p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <Button onClick={() => setShowGoalsForm(true)} className="h-10 rounded-full text-xs">
                      Configurar metas
                    </Button>
                    <Button
                      onClick={() => setShowAIWizard(true)}
                      variant="outline"
                      className="h-10 rounded-full border-bento-glass/20 bg-bento-glass/10 text-xs text-bento-on hover:bg-bento-glass/20 hover:text-bento-on"
                    >
                      <Sparkles className="h-4 w-4" />
                      Assistente de Metas
                    </Button>
                  </div>
                </div>
              </DailyControlSection>
            )}

            {showGoalsForm && (
              <div ref={goalsFormRef}>
                <GoalsForm
                  onSave={handleSaveGoals}
                  onCancel={() => setShowGoalsForm(false)}
                  initialGoals={goals}
                />
              </div>
            )}

            <MealsList
              meals={meals}
              onRefresh={loadUserData}
              onClearMeals={handleClearMeals}
              onAddMeal={() => navigate('/foodscan')}
            />

            {goals && (
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Button onClick={() => navigate('/foodscan')} className="h-10 w-full rounded-full text-sm sm:max-w-xs sm:flex-1">
                  <Plus className="h-4 w-4" />
                  Adicionar refeição
                </Button>

                {meals.length > 0 && (
                  <Button onClick={handleEndDay} disabled={isAnalyzing} variant="outline" className="h-10 w-full rounded-full text-sm sm:max-w-xs sm:flex-1">
                    {isAnalyzing ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        Analisando...
                      </>
                    ) : (
                      <>
                        <Calendar className="h-4 w-4" />
                        Encerrar dia
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}

            {goals && <WeeklySummary key={weeklyDataUpdateKey} />}

            <div ref={analysisRef}>
              <DietAnalysis
                analysis={analysis}
                isLoading={isAnalyzing}
                goals={analysisData?.goals}
                consumed={analysisData?.consumed}
              />
            </div>
          </div>
        </div>
      </div>
      
      <WidgetPromoModal shouldTrigger={meals.length === 1} />
      <AIGoalsWizard open={showAIWizard} onClose={() => setShowAIWizard(false)} onApplyGoals={handleAIApplyGoals} />
    </>
  );
};
export default DailyControl;
