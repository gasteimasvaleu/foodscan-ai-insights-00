import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import React, { useState, useEffect } from 'react';
import { ImageUpload } from '@/components/ImageUpload';
import { FoodNutritionResults } from '@/components/FoodNutritionResults';
import { LoadingState } from '@/components/LoadingState';
import { OpenFoodFactsLoadingState } from '@/components/OpenFoodFactsLoadingState';
import { EmptyState } from '@/components/EmptyState';
import { RecentScans } from '@/components/RecentScans';
import { Navbar } from '@/components/Navbar';

import { AuthCard } from '@/components/AuthCard';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Scan } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { NutritionData, FoodElement } from '@/types/nutrition';
import { supabase } from '@/integrations/supabase/client';
import VideoOverlay from '@/components/VideoOverlay';
import { useDailyLimit } from '@/hooks/useDailyLimit';
import { FOODSCAN_DAILY_LIMIT } from '@/config/freemium';
import { useNavigate } from 'react-router-dom';

const FoodScan = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { count: usageCount, remaining, canUse, isGated, increment } = useDailyLimit('foodscan', FOODSCAN_DAILY_LIMIT);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isBarcodeAnalyzing, setIsBarcodeAnalyzing] = useState(false);
  const [isDescribing, setIsDescribing] = useState(false);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [imageDescription, setImageDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisMode, setAnalysisMode] = useState<'fresh' | 'packaged'>('fresh');
  const [incompleteProductData, setIncompleteProductData] = useState<NutritionData | null>(null);

  const enforceQuota = (): boolean => {
    if (canUse) return true;
    navigate('/assinar?reason=quota_exceeded&feature=foodscan');
    return false;
  };

  /**
   * Detecta resposta 429 (quota_exceeded) das edge functions e redireciona
   * para o paywall. Retorna true se foi tratado.
   */
  const handleServerQuota = async (error: any, data: any): Promise<boolean> => {
    const status = error?.context?.status ?? error?.status;
    const isQuota =
      status === 429 ||
      data?.error === 'quota_exceeded' ||
      (typeof error?.message === 'string' && error.message.includes('quota_exceeded'));
    if (isQuota) {
      navigate('/assinar?reason=quota_exceeded&feature=foodscan');
      return true;
    }
    return false;
  };

  
  // Removed exposed API key - now using secure Edge Functions

  // Show loading while checking authentication
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary font-inter pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-28 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </>
    );
  }

  // Show login form if user is not authenticated
  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary font-inter pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] py-8">
            <div className="max-w-md mx-auto space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-foreground mb-4">
                  Acesso Restrito
                </h1>
                <p className="text-muted-foreground mb-8">
                  Você precisa estar logado para acessar o FoodScan
                </p>
              </div>
              <AuthCard mode="login" />
            </div>
          </div>
        </div>
      </>
    );
  }

  const parseNutritionValue = (value: any): number => {
    console.log("Parsing nutrition value:", value, "Type:", typeof value);
    if (typeof value === 'number') {
      return isNaN(value) ? 0 : value;
    }
    if (typeof value === 'string') {
      const cleanValue = value.replace(/[^\d.,]/g, '').replace(',', '.');
      const numericValue = parseFloat(cleanValue);
      return isNaN(numericValue) ? 0 : numericValue;
    }
    return 0;
  };

  const handleImageAnalysis = async (imageFile: File) => {
    if (!enforceQuota()) return;
    setSelectedImage(URL.createObjectURL(imageFile));
    setIsDescribing(true);
    console.log("=== INICIANDO DESCRIÇÃO DA IMAGEM ===");
    try {
      const base64Full = await convertToBase64(imageFile);
      const base64Data = base64Full.split(',')[1]; // Remove the data:image/jpeg;base64, prefix
      
      // Use analyze-nutrition function with image data
      const { data, error } = await supabase.functions.invoke('analyze-nutrition', {
        body: { base64Image: base64Data }
      });

      if (await handleServerQuota(error, data)) return;
      if (error) {
        throw new Error(error.message);
      }

      if (!data || !data.description) {
        throw new Error('Nenhuma descrição foi gerada');
      }

      setImageDescription(data.description);
      await increment();
      toast({
        title: "Descrição gerada!",
        description: "Agora você pode enviar para análise nutricional."
      });
    } catch (error) {
      console.error("Erro na descrição:", error);
      toast({
        title: "Erro na descrição",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive"
      });
    } finally {
      setIsDescribing(false);
    }
  };


  const handleNutritionAnalysis = async () => {
    if (!imageDescription.trim()) {
      toast({
        title: "Descrição necessária",
        description: "Por favor, gere a descrição da imagem primeiro.",
        variant: "destructive"
      });
      return;
    }
    setIsAnalyzing(true);
    console.log("=== INICIANDO ANÁLISE NUTRICIONAL ===");

    try {
      // Usar edge function diretamente em vez do webhook externo
      const { data, error } = await supabase.functions.invoke('analyze-nutrition', {
        body: { description: imageDescription }
      });

      if (await handleServerQuota(error, data)) return;
      if (error) {
        throw new Error(error.message);
      }

      console.log("Dados da edge function:", data);
      const processedData = processOpenAIResponse(JSON.stringify(data));
      setNutritionData(processedData);
      
      toast({
        title: "Análise concluída!",
        description: "Os dados nutricionais foram calculados com sucesso.",
      });
    } catch (error) {
      console.error("Erro na análise nutricional:", error);
      toast({
        title: "Erro na análise nutricional",
        description: "Não foi possível analisar os dados nutricionais. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const processOpenAIResponse = (responseText: string): NutritionData => {
    console.log("=== PROCESSANDO RESPOSTA DA OPENAI ===");
    let data;
    try {
      data = JSON.parse(responseText);
      console.log("JSON parseado com sucesso:", data);
    } catch (parseError) {
      console.log("Não é JSON válido, processando como texto simples");
      data = parseTextResponse(responseText);
    }

    const processedData: NutritionData = {
      foodName: extractFoodName(data, responseText),
      description: extractDescription(data, responseText),
      quantity: extractQuantity(data, responseText),
      elements: extractElements(data),
      analysis_summary: data?.analysis_summary,
      overall_confidence: data?.overall_confidence,
      total_estimated_weight: data?.total_estimated_weight,
      cuisine_analysis: data?.cuisine_analysis ? {
        cooking_style: data.cuisine_analysis.cooking_style,
        complexity_level: data.cuisine_analysis.complexity_level,
        presentation_quality: data.cuisine_analysis.presentation_quality,
        temperature_indicators: data.cuisine_analysis.temperature_indicators
      } : undefined,
      nutrition: {
        calories: extractNutritionValue(data, responseText, ['calories', 'calorias', 'kcal']),
        carbohydrates: extractNutritionValue(data, responseText, ['carbohydrates', 'carboidratos', 'carbs']),
        proteins: extractNutritionValue(data, responseText, ['proteins', 'proteinas', 'protein']),
        fats: extractNutritionValue(data, responseText, ['fats', 'gorduras', 'fat', 'lipids']),
        fiber: extractNutritionValue(data, responseText, ['fiber', 'fibras', 'fibre']),
        sodium: extractNutritionValue(data, responseText, ['sodium', 'sodio', 'salt'])
      }
    };
    
    console.log("=== DADOS PROCESSADOS FINAL ===", processedData);
    return processedData;
  };

  const parseTextResponse = (text: string) => {
    const lines = text.split('\n');
    const result: any = {};
    lines.forEach(line => {
      const match = line.match(/([^:]+):\s*(\d+(?:\.\d+)?)/i);
      if (match) {
        const key = match[1].trim().toLowerCase();
        const value = parseFloat(match[2]);
        result[key] = value;
      }
    });
    return result;
  };

  const extractFoodName = (data: any, text: string): string => {
    if (data && typeof data === 'object') {
      return data.food_name || data.foodName || data.nome || data.alimento || data.nome_alimento || "Alimento identificado";
    }
    const foodMatch = text.match(/(?:alimento|food|nome):\s*([^\n]+)/i);
    return foodMatch ? foodMatch[1].trim() : "Alimento identificado";
  };

  const extractDescription = (data: any, text: string): string => {
    // Se data tem uma descrição direta (texto natural da API), usar ela
    if (data && typeof data === 'object' && data.description && typeof data.description === 'string') {
      return data.description;
    }
    
    // Fallback: usar o texto bruto se for string simples
    if (typeof text === 'string' && text.trim()) {
      return text.trim();
    }
    
    return "Informações nutricionais do alimento analisado.";
  };

  const extractQuantity = (data: any, text: string): string => {
    if (data && typeof data === 'object') {
      return data.quantidade_referencia || data.quantity || data.porção || data.portion || "100g";
    }
    const quantityMatch = text.match(/(?:quantidade|porção|portion):\s*([^\n]+)/i);
    return quantityMatch ? quantityMatch[1].trim() : "100g";
  };

  const extractNutritionValue = (data: any, text: string, keys: string[]): number => {
    if (data && typeof data === 'object') {
      for (const key of keys) {
        if (data[key] !== undefined) {
          return parseNutritionValue(data[key]);
        }
      }
    }
    for (const key of keys) {
      const regex = new RegExp(`${key}[^\\d]*([\\d,\\.]+)`, 'i');
      const match = text.match(regex);
      if (match) {
        return parseNutritionValue(match[1]);
      }
    }
    return 0;
  };

  const extractElements = (data: any): FoodElement[] | undefined => {
    console.log("=== EXTRAINDO ELEMENTOS ===", data);
    
    // Primeiro, tentar a nova estrutura foods_identified
    if (data && typeof data === 'object' && data.foods_identified && Array.isArray(data.foods_identified)) {
      console.log("Estrutura foods_identified encontrada:", data.foods_identified);
      
      return data.foods_identified.map((food: any) => ({
        name: food.name || "Elemento",
        description: food.detailed_description || food.description,
        detailed_description: food.detailed_description,
        category: food.category,
        estimated_weight: food.estimated_weight ? parseNutritionValue(food.estimated_weight) : undefined,
        preparation_analysis: food.preparation_analysis ? {
          primary_method: food.preparation_analysis.primary_method || "",
          secondary_methods: food.preparation_analysis.secondary_methods || [],
          cooking_tools: food.preparation_analysis.cooking_tools || [],
          cooking_indicators: food.preparation_analysis.cooking_indicators || "",
          estimated_cooking_time: food.preparation_analysis.estimated_cooking_time || "",
          cooking_level: food.preparation_analysis.cooking_level || ""
        } : undefined,
        texture_analysis: food.texture_analysis,
        color_analysis: food.color_analysis,
        size_reference: food.size_reference,
        confidence_level: food.confidence_level,
        quality_indicators: food.quality_indicators ? {
          freshness_signs: food.quality_indicators.freshness_signs || "",
          cooking_quality: food.quality_indicators.cooking_quality || "",
          visual_appeal: food.quality_indicators.visual_appeal || ""
        } : undefined,
        nutritional_preview: food.nutritional_preview ? {
          macronutrient_profile: food.nutritional_preview.macronutrient_profile || "",
          caloric_density: food.nutritional_preview.caloric_density || "",
          health_indicators: food.nutritional_preview.health_indicators || ""
        } : undefined,
        nutrition: {
          calories: parseNutritionValue(food.nutrition?.calories || 0),
          carbohydrates: parseNutritionValue(food.nutrition?.carbohydrates || 0),
          proteins: parseNutritionValue(food.nutrition?.proteins || 0),
          fats: parseNutritionValue(food.nutrition?.fats || 0),
          fiber: parseNutritionValue(food.nutrition?.fiber || 0),
          sodium: parseNutritionValue(food.nutrition?.sodium || 0)
        }
      }));
    }
    
    // Fallback para estrutura antiga (elementos)
    if (data && typeof data === 'object' && data.elementos && Array.isArray(data.elementos)) {
      console.log("Estrutura elementos (antiga) encontrada:", data.elementos);
      
      return data.elementos.map((elemento: any) => ({
        name: elemento.nome || elemento.name || "Elemento",
        estimated_weight: elemento.estimated_weight ? parseNutritionValue(elemento.estimated_weight) : undefined,
        nutrition: {
          calories: parseNutritionValue(elemento.calorias || elemento.calories || 0),
          carbohydrates: parseNutritionValue(elemento.carboidratos || elemento.carbohydrates || 0),
          proteins: parseNutritionValue(elemento.proteinas || elemento.proteins || 0),
          fats: parseNutritionValue(elemento.gorduras || elemento.fats || 0),
          fiber: parseNutritionValue(elemento.fibras || elemento.fiber || 0),
          sodium: parseNutritionValue(elemento.sodio || elemento.sodium || 0)
        }
      }));
    }
    
    // Fallback para estrutura elements (alternativa)
    if (data && typeof data === 'object' && data.elements && Array.isArray(data.elements)) {
      console.log("Estrutura elements encontrada:", data.elements);
      
      return data.elements.map((element: any) => ({
        name: element.name || "Elemento",
        description: element.description,
        estimated_weight: element.estimated_weight ? parseNutritionValue(element.estimated_weight) : undefined,
        nutrition: {
          calories: parseNutritionValue(element.nutrition?.calories || 0),
          carbohydrates: parseNutritionValue(element.nutrition?.carbohydrates || 0),
          proteins: parseNutritionValue(element.nutrition?.proteins || 0),
          fats: parseNutritionValue(element.nutrition?.fats || 0),
          fiber: parseNutritionValue(element.nutrition?.fiber || 0),
          sodium: parseNutritionValue(element.nutrition?.sodium || 0)
        }
      }));
    }
    
    // Se data é inválido ou não tem elementos, retornar undefined
    console.log("Nenhum elemento múltiplo detectado - data:", typeof data, data);
    return undefined;
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          resolve(reader.result as string);
        } else {
          reject(new Error("Erro ao converter imagem para base64"));
        }
      };
      reader.onerror = () => {
        reject(new Error("Erro ao ler arquivo de imagem"));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleBarcodeAnalysis = async (barcode: string) => {
    if (!enforceQuota()) return;
    setIsBarcodeAnalyzing(true);
    console.log("=== INICIANDO ANÁLISE POR CÓDIGO DE BARRAS ===");
    console.log("Código de barras:", barcode);
    
    try {
      const { data, error } = await supabase.functions.invoke('open-food-facts', {
        body: { barcode }
      });

      if (await handleServerQuota(error, data)) return;
      if (error) {
        throw new Error(error.message);
      }

      if (!data) {
        throw new Error('Nenhum dado foi retornado');
      }

      console.log("Dados do Open Food Facts:", data);

      // Verificar se os dados nutricionais estão completos
      if (!data.hasNutritionalData) {
        console.log('Dados nutricionais incompletos, oferecendo fallback para IA');
        setIncompleteProductData(data);
        return;
      }

      // Converter os dados para o formato NutritionData
      const nutritionResult: NutritionData = {
        foodName: data.foodName,
        name: data.name,
        description: data.description,
        quantity: data.quantity,
        source: 'open-food-facts',
        nutriscore: data.nutriscore,
        brands: data.brands,
        barcode: data.barcode,
        nutrition: data.nutrition
      };

      setNutritionData(nutritionResult);
      await increment();
      toast({
        title: "Produto encontrado!",
        description: `Análise completa de ${data.name}`,
        variant: "default",
      });

    } catch (error: any) {
      console.error("Erro na análise por código de barras:", error);

      // Ler o body real do erro (Supabase Functions v2 expõe Response em error.context)
      let status = 0;
      let payload: any = {};
      try {
        if (error?.context && typeof error.context.clone === 'function') {
          status = error.context.status ?? 0;
          payload = await error.context.clone().json().catch(() => ({}));
        }
      } catch (e) {
        console.warn("Não foi possível ler error.context:", e);
      }
      console.log("Barcode error status:", status, "payload:", payload);

      const barcodeForRetry = barcode;

      if (status === 404 || payload?.error === 'Produto não encontrado') {
        toast({
          title: "Produto não encontrado",
          description: "Este código não está na base. Use a aba Fresca (foto) ou Manual para analisar.",
          variant: "destructive",
        });
      } else if (status === 503 || status === 504) {
        toast({
          title: "Problemas de conectividade",
          description: "Servidor temporariamente indisponível. Tente novamente em instantes.",
          variant: "destructive",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBarcodeAnalysis(barcodeForRetry)}
            >
              Tentar novamente
            </Button>
          )
        });
      } else if (status === 400 || payload?.error === 'Código de barras inválido') {
        toast({
          title: "Código inválido",
          description: "O código escaneado não é válido. Tente escanear novamente.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro na análise",
          description: "Ocorreu um erro inesperado. Use a análise por foto ou manual.",
          variant: "destructive",
        });
      }
    } finally {
      setIsBarcodeAnalyzing(false);
    }
  };

  const handleManualInput = async (description: string) => {
    if (!enforceQuota()) return;
    setImageDescription(description);
    setSelectedImage(null);
    setIsAnalyzing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('analyze-nutrition', {
        body: { description }
      });

      if (await handleServerQuota(error, data)) return;
      if (error) {
        throw new Error(error.message);
      }

      console.log("Dados da análise manual:", data);
      const processedData = processOpenAIResponse(JSON.stringify(data));
      setNutritionData(processedData);
      await increment();
      
      toast({
        title: "Análise concluída!",
        description: "Os dados nutricionais foram calculados com sucesso.",
      });
    } catch (error) {
      console.error("Erro na análise manual:", error);
      toast({
        title: "Erro na análise",
        description: "Não foi possível analisar os dados nutricionais. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setNutritionData(null);
    setImageDescription('');
    setSelectedImage(null);
    setIsAnalyzing(false);
    setIsBarcodeAnalyzing(false);
    setIsDescribing(false);
    setIncompleteProductData(null);
  };

  const handleFallbackToAI = async () => {
    if (!incompleteProductData) return;
    
    try {
      setIsAnalyzing(true);
      setIncompleteProductData(null);
      
      // Criar uma descrição baseada nos dados do Open Food Facts
      const description = `${incompleteProductData.foodName}${incompleteProductData.brands ? ` da marca ${incompleteProductData.brands}` : ''}`;
      
      // Chamar análise por IA usando os dados disponíveis
      const { data, error: functionError } = await supabase.functions.invoke('analyze-nutrition', {
        body: { 
          description,
          isFromBarcode: true,
          productName: incompleteProductData.foodName,
          brand: incompleteProductData.brands
        }
      });

      if (await handleServerQuota(functionError, data)) return;
      if (functionError) {
        throw new Error(functionError.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      const aiNutritionData = processOpenAIResponse(JSON.stringify(data));
      
      // Combinar dados do Open Food Facts com análise IA
      const combinedData: NutritionData = {
        ...aiNutritionData,
        source: 'ai' as const,
        barcode: incompleteProductData.barcode,
        brands: incompleteProductData.brands,
        nutriscore: incompleteProductData.nutriscore,
        foodName: incompleteProductData.foodName
      };

      setNutritionData(combinedData);
      toast({
        title: "Análise complementada com IA!",
        description: "Dados nutricionais calculados usando inteligência artificial",
      });
    } catch (error) {
      console.error('Erro no fallback para IA:', error);
      toast({
        title: "Erro ao completar análise",
        description: "Não foi possível completar os dados com IA",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <VideoOverlay isVisible={isAnalyzing || isDescribing || isBarcodeAnalyzing} message={isBarcodeAnalyzing ? 'Consultando base de dados...' : 'Analisando seu prato...'} subMessage={isBarcodeAnalyzing ? 'Buscando informações nutricionais do produto' : 'Nossa IA está identificando os alimentos'} />
      <Navbar />
      <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)+4rem)] font-inter">
        <main className="mx-auto max-w-4xl space-y-3 px-[13px] py-4">
          <AppPageHeader title="FoodScan" icon={Scan} aside={isGated ? <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] text-primary">{remaining}/{FOODSCAN_DAILY_LIMIT} grátis hoje</span> : undefined} />

          {(isBarcodeAnalyzing || isAnalyzing || isDescribing) ? null : incompleteProductData ? (
            <AppSection title="Produto identificado" contentClassName="text-center">
              <Badge variant="outline" className="gap-1.5 border-primary/30 text-primary"><BarChart3 className="h-3 w-3" />Dados incompletos</Badge>
              <h2 className="mt-3 text-base font-medium text-foreground">{incompleteProductData.foodName}</h2>
              {incompleteProductData.brands && <p className="mt-1 text-xs text-muted-foreground">Marca: {incompleteProductData.brands}</p>}
              <p className="mx-auto mt-3 max-w-md text-xs leading-5 text-muted-foreground">O produto foi encontrado no Open Food Facts, mas não possui dados nutricionais completos.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center"><Button onClick={handleFallbackToAI} className="h-10 rounded-full text-xs" disabled={isAnalyzing}>{isAnalyzing ? 'Analisando...' : 'Completar com IA'}</Button><Button variant="outline" onClick={handleReset} className="h-10 rounded-full text-xs">Nova análise</Button></div>
            </AppSection>
          ) : nutritionData ? (
            <div data-results-section className="space-y-3">
              {nutritionData.source === 'open-food-facts' && <div className="text-center"><Badge variant="secondary" className="gap-1.5"><BarChart3 className="h-3 w-3" />Dados do Open Food Facts</Badge></div>}
              {nutritionData.source === 'ai' && nutritionData.barcode && <div className="text-center"><Badge variant="outline" className="gap-1.5 border-primary/30 text-primary"><BarChart3 className="h-3 w-3" />IA + Open Food Facts</Badge></div>}
              <FoodNutritionResults data={nutritionData} onReset={handleReset} imageUrl={selectedImage || undefined} />
            </div>
          ) : (
            <div className="space-y-3">
              <ImageUpload onImageSelect={handleImageAnalysis} onBarcodeAnalysis={handleBarcodeAnalysis} onManualInput={handleManualInput} isAnalyzing={isAnalyzing || isBarcodeAnalyzing} />
              {!selectedImage && !imageDescription && <RecentScans />}
              {(selectedImage || imageDescription) && (
                <AppSection title="Descrição da imagem">
                  {selectedImage && <div className="mb-3 flex items-center gap-3"><img src={selectedImage} alt="Imagem selecionada" className="h-20 w-20 shrink-0 rounded-xl object-cover" /><p className="text-xs leading-5 text-muted-foreground"><strong className="text-foreground">Dica:</strong> acrescente detalhes como “café sem açúcar” ou “salada com azeite” para refinar a análise.</p></div>}
                  {isDescribing ? <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground"><div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary" />Analisando imagem...</div> : <><Textarea value={imageDescription} onChange={e => setImageDescription(e.target.value)} placeholder="A descrição da imagem aparecerá aqui..." className="mb-3 min-h-32 rounded-2xl text-base" />{imageDescription && <Button onClick={handleNutritionAnalysis} className="h-10 w-full rounded-full text-xs">Analisar nutrição</Button>}</>}
                </AppSection>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default FoodScan;
