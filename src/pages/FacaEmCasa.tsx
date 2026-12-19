import { AppPageHeader } from '@/components/AppPageHeader';
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { ChefHat, RotateCcw, Save, Share2, History, Trash2 } from "lucide-react";
import { useDishRecipe } from "@/hooks/useDishRecipe";
import { DishImageUpload } from "@/components/faca-em-casa/DishImageUpload";
import { AnalysisProgress } from "@/components/faca-em-casa/AnalysisProgress";
import { FastFoodSelector } from "@/components/faca-em-casa/FastFoodSelector";
import { HomeRecipeCard } from "@/components/faca-em-casa/HomeRecipeCard";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Recipe } from "@/types/recipe";

interface SavedRecipe {
  id: string;
  nome: string;
  recipe_data: Recipe;
  created_at: string;
}

const FacaEmCasa = () => {
  const { user, loading: authLoading } = useAuth();
  const {
    step,
    isLoading,
    recipe,
    options,
    analyzeImage,
    selectOption,
    saveRecipe,
    reset,
  } = useDishRecipe();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<SavedRecipe[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [recentRecipes, setRecentRecipes] = useState<SavedRecipe[]>([]);
  const [viewingRecipe, setViewingRecipe] = useState<{ id: string; data: Recipe } | null>(null);

  const fetchHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    const { data, error } = await supabase
      .from("recipes")
      .select("id, nome, recipe_data, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error(error);
      toast.error("Não foi possível carregar o histórico.");
    } else {
      setHistory((data ?? []) as unknown as SavedRecipe[]);
    }
    setHistoryLoading(false);
  };

  const fetchRecent = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("recipes")
      .select("id, nome, recipe_data, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    if (!error) {
      setRecentRecipes((data ?? []) as unknown as SavedRecipe[]);
    }
  };

  useEffect(() => {
    if (historyOpen) fetchHistory();
  }, [historyOpen]);

  useEffect(() => {
    if (user) fetchRecent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const openSavedRecipe = (saved: SavedRecipe) => {
    setViewingRecipe({ id: saved.id, data: saved.recipe_data });
    setHistoryOpen(false);
  };

  const activeRecipe: Recipe | null = recipe ?? viewingRecipe?.data ?? null;

  const handleShare = async () => {
    if (!activeRecipe) return;
    const r = activeRecipe;
    const text = [
      `🍽️ ${r.nome}`,
      "",
      r.descricao,
      "",
      "*Ingredientes:*",
      ...r.ingredientes.map((i) => `• ${i.nome} — ${i.quantidade}`),
      "",
      "*Modo de preparo:*",
      ...r.modoPreparo.map((p, i) => `${i + 1}. ${p}`),
      "",
      `⏱ ${r.tempoPreparo} • 👥 ${r.porcoes} • 👨‍🍳 ${r.dificuldade}`,
      "",
      "Receita gerada no We Diet 💖",
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: r.nome, text });
      } else {
        await navigator.clipboard.writeText(text);
        toast.success("Receita copiada para a área de transferência!");
      }
    } catch (e) {
      // user canceled or fallback failed
    }
  };

  const handleSave = async () => {
    if (!user) return;
    const ok = await saveRecipe(user.id);
    if (ok) fetchRecent();
  };

  const handleNew = () => {
    setViewingRecipe(null);
    reset();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("recipes").delete().eq("id", id);
    if (error) {
      toast.error("Erro ao excluir.");
      return;
    }
    setHistory((h) => h.filter((r) => r.id !== id));
    setRecentRecipes((h) => h.filter((r) => r.id !== id));
    if (viewingRecipe?.id === id) setViewingRecipe(null);
    toast.success("Receita removida.");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }
  if (!user) return <AuthCard />;

  const showUpload = !isLoading && !recipe && !options && !viewingRecipe;
  const showProgress = isLoading;
  const showOptions = !isLoading && !recipe && !!options;
  const showRecipe = !isLoading && !!activeRecipe;
  const isViewingSaved = !recipe && !!viewingRecipe;

  return (
    <div className="min-h-screen bg-background pb-32">
      <Navbar />
      <div className="container max-w-4xl mx-auto px-[13px] pt-[calc(env(safe-area-inset-top)+4rem)]">
        <div className="mb-3"><AppPageHeader title="Faça em Casa" icon="faca-em-casa" aside={<button type="button" onClick={() => setHistoryOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary" aria-label="Histórico"><History className="h-4 w-4" /></button>} /></div>

        {showUpload && (
          <>
            <DishImageUpload onSelect={analyzeImage} disabled={isLoading} />

            {recentRecipes.length > 0 && (
              <div className="mt-3">
                <h2 className="mb-2 px-1 text-[13px] font-normal text-primary">
                  Últimas análises
                </h2>
                <div className="space-y-2">
                  {recentRecipes.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => openSavedRecipe(r)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-border/60 bg-card p-3 text-left shadow-bento transition-transform active:scale-[0.99]"
                    >
                      <div className="shrink-0 rounded-xl bg-primary/10 p-2 text-primary">
                        <ChefHat className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{r.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {showProgress && <AnalysisProgress step={step} />}

        {showOptions && options && (
          <FastFoodSelector
            options={options}
            onSelect={selectOption}
            onCancel={reset}
          />
        )}

        {showRecipe && activeRecipe && (
          <>
            <HomeRecipeCard recipe={activeRecipe} />
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Button variant="outline" className="h-10 rounded-full gap-1 px-2 text-xs" onClick={handleNew}>
                <RotateCcw className="w-4 h-4" />
                Nova
              </Button>
              <Button variant="outline" className="h-10 rounded-full gap-1 px-2 text-xs" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
                Compartilhar
              </Button>
              {isViewingSaved ? (
                <Button
                  variant="destructive"
                  className="h-10 rounded-full gap-1 px-2 text-xs"
                  onClick={() => viewingRecipe && handleDelete(viewingRecipe.id)}
                >
                  <Trash2 className="w-4 h-4" />
                  Excluir
                </Button>
              ) : (
                <Button className="h-10 rounded-full gap-1 px-2 text-xs bg-primary hover:bg-primary/90 text-white" onClick={handleSave}>
                  <Save className="w-4 h-4" />
                  Salvar
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Histórico */}
      <Drawer open={historyOpen} onOpenChange={setHistoryOpen}>
        <DrawerContent className="w-[calc(100%-2rem)] max-w-md mx-auto rounded-t-2xl bg-popover backdrop-blur-md border-2 border-primary shadow-xl px-4 pb-6 max-h-[80vh]">
          <DrawerHeader className="px-0 pt-3 pb-2">
            <DrawerTitle className="text-base font-semibold">Suas receitas salvas</DrawerTitle>
          </DrawerHeader>

          {historyLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Carregando…</div>
          ) : history.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Você ainda não salvou nenhuma receita.
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3"
                >
                  <button
                    onClick={() => openSavedRecipe(h)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <p className="truncate text-sm font-medium text-foreground">{h.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(h.created_at).toLocaleDateString("pt-BR")}
                    </p>
                  </button>
                  <button
                    onClick={() => handleDelete(h.id)}
                    className="p-2 rounded-lg hover:bg-destructive/10"
                    aria-label="Excluir"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default FacaEmCasa;
