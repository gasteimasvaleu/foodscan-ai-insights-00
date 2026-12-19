import { AppPageHeader } from '@/components/AppPageHeader';

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';

import { AuthCard } from '@/components/AuthCard';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ChefHat, Edit2, Save, X, Clock, Users, History, Trash2, Target, Eye, Apple, CupSoda, Moon, Sunrise, Utensils } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import VideoOverlay from '@/components/VideoOverlay';

interface UserPreferences {
  favoriteIngredients: string;
  specificRequirements: string;
  maxCalories: number;
}

interface Meal {
  name: string;
  recipe: string;
  instructions: string;
  calories: number;
  time: string;
  servings: number;
}

interface MenuPlan {
  breakfast: Meal;
  morningSnack: Meal;
  lunch: Meal;
  afternoonSnack: Meal;
  dinner: Meal;
}

interface SavedMenuPlan {
  id: string;
  menu_data: MenuPlan;
  created_at: string;
}

const MasterCheFIT = () => {
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>({
    favoriteIngredients: '',
    specificRequirements: '',
    maxCalories: 2000
  });
  
  const [isEditing, setIsEditing] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [menuPlan, setMenuPlan] = useState<MenuPlan | null>(null);
  const [savedMenuPlans, setSavedMenuPlans] = useState<SavedMenuPlan[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [hasDailyGoal, setHasDailyGoal] = useState(false);

  // Load user preferences and menu history on component mount
  useEffect(() => {
    if (user) {
      loadUserPreferences();
      loadMenuHistory();
    } else if (!loading) {
      setLoadingPreferences(false);
    }
  }, [user, loading]);

  const loadUserPreferences = async () => {
    try {
      const { data: goalsData } = await supabase
        .from('daily_goals')
        .select('calories')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      const goalCalories = goalsData?.calories ? Number(goalsData.calories) : null;
      setHasDailyGoal(!!goalCalories);
      setPreferences(prev => ({ ...prev, maxCalories: goalCalories || 2000 }));

      const { data, error } = await supabase
        .from('user_menu_preferences')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setPreferences({
          favoriteIngredients: data.favorite_ingredients,
          specificRequirements: data.specific_requirements || '',
          maxCalories: goalCalories || 2000
        });
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Erro ao carregar preferências:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar suas preferências.",
        variant: "destructive"
      });
    } finally {
      setLoadingPreferences(false);
    }
  };

  const loadMenuHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('user_menu_plans')
        .select('id, menu_data, created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      // Type assertion para converter Json para MenuPlan usando unknown como intermediário
      const typedMenuPlans: SavedMenuPlan[] = (data || []).map(item => ({
        id: item.id,
        menu_data: item.menu_data as unknown as MenuPlan,
        created_at: item.created_at
      }));

      setSavedMenuPlans(typedMenuPlans);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  };

  const handleSavePreferences = async () => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para salvar preferências.",
        variant: "destructive"
      });
      return;
    }

    if (!preferences.favoriteIngredients.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, adicione pelo menos alguns ingredientes favoritos.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Primeiro, verificar se o usuário já tem preferências
      const { data: existingPrefs } = await supabase
        .from('user_menu_preferences')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingPrefs) {
        // Se existir, fazer UPDATE
        const { error } = await supabase
          .from('user_menu_preferences')
          .update({
            favorite_ingredients: preferences.favoriteIngredients,
            specific_requirements: preferences.specificRequirements,
            max_calories: preferences.maxCalories,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Se não existir, fazer INSERT
        const { error } = await supabase
          .from('user_menu_preferences')
          .insert({
            user_id: user.id,
            favorite_ingredients: preferences.favoriteIngredients,
            specific_requirements: preferences.specificRequirements,
            max_calories: preferences.maxCalories
          });

        if (error) throw error;
      }

      setIsEditing(false);
      toast({
        title: "Preferências Salvas!",
        description: "Suas preferências foram registradas com sucesso."
      });
    } catch (error) {
      console.error('Erro ao salvar preferências:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar suas preferências.",
        variant: "destructive"
      });
    }
  };

  const generateMenuPlan = async () => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para gerar cardápios.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-menu`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
          Authorization: `Bearer ${accessToken ?? (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string)}`,
        },
        body: JSON.stringify({
          favoriteIngredients: preferences.favoriteIngredients,
          specificRequirements: preferences.specificRequirements,
          maxCalories: preferences.maxCalories,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = (data && (data.error || data.message)) || `Erro ${response.status} ao gerar cardápio.`;
        throw new Error(message);
      }

      setMenuPlan(data);

      await supabase
        .from('user_menu_plans')
        .insert({
          user_id: user.id,
          menu_data: data as any,
          preferences_snapshot: preferences as any,
        });

      loadMenuHistory();

      toast({
        title: "Cardápio Gerado!",
        description: "Seu cardápio personalizado foi criado pela IA."
      });
    } catch (error) {
      console.error('Erro ao gerar cardápio:', error);
      const description = error instanceof Error && error.message
        ? error.message
        : "Não foi possível gerar o cardápio. Tente novamente.";
      toast({
        title: "Erro",
        description,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const loadSavedMenu = (savedMenu: SavedMenuPlan) => {
    setMenuPlan(savedMenu.menu_data);
    setShowHistory(false);
    toast({
      title: "Cardápio Carregado!",
      description: "Cardápio anterior foi carregado com sucesso."
    });
  };

  const deleteSavedMenu = async (menuId: string) => {
    try {
      const { error } = await supabase
        .from('user_menu_plans')
        .delete()
        .eq('id', menuId)
        .eq('user_id', user!.id);

      if (error) throw error;

      // Atualizar a lista local removendo o item deletado
      setSavedMenuPlans(prev => prev.filter(menu => menu.id !== menuId));
      
      toast({
        title: "Cardápio Removido!",
        description: "O cardápio foi removido com sucesso do seu histórico."
      });
    } catch (error) {
      console.error('Erro ao remover cardápio:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover o cardápio. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const getMealIcon = (mealType: string) => {
    switch(mealType) {
      case 'breakfast': return Sunrise;
      case 'morningSnack': return Apple;
      case 'lunch': return Utensils;
      case 'afternoonSnack': return CupSoda;
      case 'dinner': return Moon;
      default: return Utensils;
    }
  };

  const getMealName = (mealType: string) => {
    switch(mealType) {
      case 'breakfast': return 'Café da Manhã';
      case 'morningSnack': return 'Lanche da Manhã';
      case 'lunch': return 'Almoço';
      case 'afternoonSnack': return 'Lanche da Tarde';
      case 'dinner': return 'Jantar';
      default: return mealType;
    }
  };

  // Show loading state while checking auth
  if (loading || loadingPreferences) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary font-inter pt-[calc(env(safe-area-inset-top)+4rem)] pb-28 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white/10"></div>
        </div>
      </>
    );
  }

  // Show login prompt if user is not authenticated
  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] pb-4">
            <div className="max-w-md mx-auto space-y-4">
              <div className="text-center">
                <h1 className="text-lg font-semibold text-foreground mb-4">Acesso Restrito</h1>
                <p className="text-muted-foreground mb-3">Você precisa estar logado para acessar o MasterCheFIT</p>
              </div>
              <AuthCard mode="login" />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <VideoOverlay isVisible={isGenerating} message="Criando seu cardápio..." subMessage="Preparando receitas personalizadas para você" />
      <Navbar />
      <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
        <div className="container max-w-4xl mx-auto px-[13px] pb-4">
          <div className="max-w-4xl mx-auto">
            
            {/* Header */}
            <div className="mb-3 animate-fade-in">
              <AppPageHeader title="MasterCheFIT" icon="masterchefit" />
            </div>

            {/* Preferences Card */}
            <Card className="mb-3 bg-card rounded-3xl shadow-bento border border-border/60 animate-fade-in">
              <CardHeader className="flex flex-col gap-3 p-4 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-[13px] font-normal text-primary">
                  Preferências Alimentares
                </CardTitle>
                <div className="flex flex-col sm:flex-row gap-2">
                  {savedMenuPlans.length > 0 && (
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHistory(!showHistory)}
                      className="rounded-full bg-background hover:bg-accent"
                    >
                      <History className="w-4 h-4 mr-2" />
                      Histórico
                    </Button>
                  )}
                  {!isEditing ? (
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                      className="rounded-full bg-background hover:bg-accent"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                  ) : (
                    <div className="flex gap-2 w-full">
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={handleSavePreferences}
                        className="h-9 flex-1 rounded-full"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Salvar
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(false)}
                        className="h-9 rounded-full" aria-label="Cancelar edição"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-1">
                {isEditing ? (
                  <>
                    <div className="group">
                      <Label htmlFor="ingredients" className="mb-2 block group-hover:text-primary transition-colors">
                        Ingredientes/Alimentos Favoritos
                      </Label>
                      <Textarea
                        id="ingredients"
                        placeholder="Ex: frango, salmão, arroz integral, banana, aveia, brócolis..."
                        value={preferences.favoriteIngredients}
                        onChange={(e) => setPreferences(prev => ({ ...prev, favoriteIngredients: e.target.value }))}
                         className="bg-card backdrop-blur border-white/20 hover:border-primary/50 focus:border-primary transition-all duration-300"
                        rows={3}
                      />
                    </div>

                    <div className="group">
                      <Label htmlFor="requirements" className="mb-2 block group-hover:text-primary transition-colors">
                        Especificações Especiais
                      </Label>
                      <Textarea
                        id="requirements"
                        placeholder="Ex: sem glúten, vegano, baixo sódio, rico em proteína..."
                        value={preferences.specificRequirements}
                        onChange={(e) => setPreferences(prev => ({ ...prev, specificRequirements: e.target.value }))}
                        className="bg-card backdrop-blur border-white/20 hover:border-primary/50 focus:border-primary transition-all duration-300"
                        rows={2}
                      />
                    </div>

                    <div className="group">
                      <Label htmlFor="calories" className="mb-2 block group-hover:text-primary transition-colors">
                        Máximo de Calorias do Cardápio Completo
                      </Label>
<Input
                        id="calories"
                        type="number"
                        value={preferences.maxCalories}
                        readOnly
                        className="bg-card backdrop-blur border-white/20 w-48 text-base"
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        {hasDailyGoal ? 'Meta do Controle Diário' : (
                          <>Você ainda não tem meta. <Link to="/controle-diario" className="text-primary underline">Criar meta no Controle Diário</Link></>
                        )}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="border-t border-border/60 py-3">
                        <h4 className="mb-1 flex items-center gap-2 text-[13px] font-normal text-primary">
                          <ChefHat className="w-4 h-4" />
                          INGREDIENTES FAVORITOS
                        </h4>
                        <p className="leading-relaxed text-foreground">{preferences.favoriteIngredients || 'Não definido'}</p>
                      </div>
                      
                      <div className="border-t border-border/60 py-3">
                        <h4 className="mb-1 flex items-center gap-2 text-[13px] font-normal text-primary">
                          <Target className="w-4 h-4" />
                          LIMITE CALÓRICO
                        </h4>
                        <p className="leading-relaxed text-foreground">{preferences.maxCalories} calorias no total</p>
                      </div>
                    </div>
                    
                    {preferences.specificRequirements && (
                      <div className="border-t border-border/60 py-3">
                        <h4 className="mb-1 text-[13px] font-normal text-primary">ESPECIFICAÇÕES ESPECIAIS</h4>
                        <p className="text-sm leading-relaxed text-foreground">{preferences.specificRequirements}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Menu History */}
            {showHistory && savedMenuPlans.length > 0 && (
              <Card className="mb-3 bg-card rounded-3xl shadow-bento border border-border/60 transition-all duration-500 animate-fade-in">
                <CardHeader>
                  <CardTitle className="text-[13px] font-normal text-primary">
                    Histórico de Cardápios
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {savedMenuPlans.map((savedMenu, index) => {
                      const totalKcal = Object.values(savedMenu.menu_data).reduce(
                        (total, meal) => total + meal.calories,
                        0,
                      );
                      const mealsCount = Object.values(savedMenu.menu_data).length;
                      const dateLabel = new Date(savedMenu.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      });
                      return (
                        <div
                          key={savedMenu.id}
                          className="relative rounded-2xl border border-border/60 bg-white/[0.06] p-3"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex flex-col gap-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] uppercase tracking-wide text-[#FD46A1] font-medium">
                                  Cardápio
                                </p>
                                <h3 className="text-base text-foreground truncate">{dateLabel}</h3>
                              </div>
                              <div className="shrink-0 px-2 py-1 text-right">
                                <p className="text-[10px] uppercase tracking-wide text-[#FD46A1]/80 leading-none">Total</p>
                                <p className="text-sm font-semibold text-[#FD46A1] leading-tight">{totalKcal} kcal</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5">
                                {mealsCount} refeições
                              </span>
                            </div>

                            <div className="flex gap-2 w-full pt-1">
                              <Button
                                size="sm"
                                onClick={() => loadSavedMenu(savedMenu)}
                                className="flex-1 justify-center flex items-center gap-1.5 bg-[#FD46A1] hover:bg-[#FD46A1]/90 text-white rounded-full h-9 shadow-sm"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Ver
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => deleteSavedMenu(savedMenu.id)}
                                className="flex-1 justify-center flex items-center gap-1.5 rounded-full h-9 border-[#FD46A1]/20 text-[#FD46A1] hover:bg-[#FD46A1]/5 hover:text-[#FD46A1]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Excluir
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Generate Menu Button */}
            {!isEditing && (
              <div className="mb-3">
                <Button
                  onClick={generateMenuPlan}
                  disabled={isGenerating}
                  size="lg"
                  className="h-10 w-full rounded-full text-sm font-medium"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                      <span className="hidden sm:inline">Gerando seu cardápio personalizado...</span>
                      <span className="sm:hidden">Gerando...</span>
                    </>
                  ) : (
                    <>
                      <ChefHat className="w-5 h-5 mr-2" />
                      <span className="hidden sm:inline">Gerar Cardápio Personalizado</span>
                      <span className="sm:hidden">Gerar Cardápio</span>
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Menu Plan */}
            {menuPlan && (
              <div className="animate-fade-in">
                <h2 className="text-center text-base font-semibold text-foreground mb-3">
                  Seu Cardápio Personalizado
                </h2>
                <div className="grid gap-3">
                  {Object.entries(menuPlan).map(([mealType, meal]: [string, Meal]) => {
                    const MealIcon = getMealIcon(mealType);
                    return (
                    <div key={mealType} className="relative group">
                      <div className="hidden" />
                      <div className="relative rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <MealIcon className="size-4 text-primary" />
                            {getMealName(mealType)}
                          </h3>
                          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            {meal.calories} kcal
                          </span>
                        </div>
                        
                        <div className="mb-3 border-t border-border/60 pt-3">
                          <h4 className="mb-1 text-sm font-medium text-foreground">{meal.name}</h4>
                          <p className="text-xs leading-5 text-muted-foreground whitespace-pre-line">{meal.recipe}</p>
                        </div>

                        <div className="mb-3 border-t border-border/60 pt-3">
                          <h4 className="mb-1 text-sm font-medium text-foreground">Modo de Preparo</h4>
                          <p className="text-xs leading-5 text-muted-foreground whitespace-pre-line">{meal.instructions}</p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs leading-5 text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{meal.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span>{meal.servings} {meal.servings === 1 ? 'porção' : 'porções'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
    </>
  );
};

export default MasterCheFIT;
