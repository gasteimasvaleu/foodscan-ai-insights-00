import { AppSection } from '@/components/AppSection';
import { AppPageHeader } from '@/components/AppPageHeader';
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { normalizeHeightCm } from "@/lib/height";
import { useAuth } from "@/hooks/useAuth";
import { useHealthKit } from "@/hooks/useHealthKit";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Utensils, Flame, Dumbbell, Calendar, Calculator } from "lucide-react";
import { PhysicalEvolutionChart } from "@/components/PhysicalEvolutionChart";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";

interface Stats {
  totalMeals: number;
  totalCaloriesConsumed: number;
  totalExercises: number;
  activeDays: number;
}

interface WeeklyData {
  week: string;
  calories: number;
  goal: number;
}

interface CalorieBalanceData {
  day: string;
  consumed: number;
  burned: number;
  balance: number;
}

export default function ChartsProgress() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isConnected: hkConnected, getWeeklyData: getHKWeeklyData } = useHealthKit();
  const [stats, setStats] = useState<Stats>({ totalMeals: 0, totalCaloriesConsumed: 0, totalExercises: 0, activeDays: 0 });
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [calorieBalanceData, setCalorieBalanceData] = useState<CalorieBalanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editBMR, setEditBMR] = useState<number>(0);
  const [showBMRCalculator, setShowBMRCalculator] = useState(false);
  const [bmrForm, setBmrForm] = useState({
    sex: "male",
    age: 30,
    weight: 70,
    height: 170,
  });

  useEffect(() => {
    if (user) {
      Promise.all([loadStats(), loadWeeklyData(), loadCalorieBalance(), loadBMR()]).finally(() => setLoading(false));
    }
  }, [user]);

  const loadBMR = async () => {
    const { data } = await supabase.rpc("get_my_profile")
      .single();
    setEditBMR(data?.basal_metabolic_rate || 0);
    const [{ data: pa }, { data: ex }] = await Promise.all([
      supabase.from("physical_assessments").select("weight, height").eq("user_id", user?.id)
        .order("assessment_date", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("exercise_records").select("weight, age").eq("user_id", user?.id)
        .order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    setBmrForm((prev) => ({
      ...prev,
      weight: Number(pa?.weight || ex?.weight || prev.weight),
      height: normalizeHeightCm(pa?.height) || prev.height,
      age: Number(ex?.age || prev.age),
    }));
  };

  const loadStats = async () => {
    try {
      const [mealsCountResult, mealsCaloriesResult, hydrationCaloriesResult, exercisesResult, summariesResult] = await Promise.all([
        supabase.from("meal_records").select("*", { count: "exact", head: true }).eq("user_id", user?.id),
        supabase.from("meal_records").select("calories").eq("user_id", user?.id),
        supabase.from("hydration_records").select("calories").eq("user_id", user?.id),
        supabase.from("exercise_records").select("calories_burned").eq("user_id", user?.id),
        supabase.from("weekly_summaries").select("date", { count: "exact", head: true }).eq("user_id", user?.id),
      ]);

      const mealsCalories = (mealsCaloriesResult?.data || []).reduce((sum: number, record: { calories: number }) => sum + Number(record.calories || 0), 0);
      const hydrationCalories = (hydrationCaloriesResult?.data || []).reduce((sum: number, record: { calories: number }) => sum + Number(record.calories || 0), 0);

      setStats({
        totalMeals: mealsCountResult.count || 0,
        totalCaloriesConsumed: Math.round(mealsCalories + hydrationCalories),
        totalExercises: exercisesResult.data?.length || 0,
        activeDays: summariesResult.count || 0,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    }
  };

  const loadWeeklyData = async () => {
    try {
      const today = new Date();
      const monday = new Date(today);
      monday.setHours(0, 0, 0, 0);
      monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      const start = new Date(monday);
      start.setDate(start.getDate() - 21);
      const [{ data: meals }, { data: hyd }, { data: goalsData }] = await Promise.all([
        supabase.from("meal_records").select("calories, created_at").eq("user_id", user?.id).gte("created_at", start.toISOString()),
        supabase.from("hydration_records").select("calories, consumed_at").eq("user_id", user?.id).gte("consumed_at", start.toISOString()),
        supabase.from("daily_goals").select("calories").eq("user_id", user?.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      ]);
      const goalCalories = Number(goalsData?.calories) || 2000;
      const totals = [0, 0, 0, 0];
      const add = (iso: string, cal: unknown) => {
        const idx = Math.floor((new Date(iso).getTime() - start.getTime()) / (7 * 86400000));
        if (idx >= 0 && idx < 4) totals[idx] += Number(cal) || 0;
      };
      meals?.forEach((m) => add(m.created_at, m.calories));
      hyd?.forEach((h) => add(h.consumed_at, h.calories));
      const chartData = totals.map((total, i) => {
        const wStart = new Date(start);
        wStart.setDate(wStart.getDate() + i * 7);
        let days = 7;
        if (i === 3) days = ((today.getDay() + 6) % 7) + 1;
        return {
          week: wStart.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
          calories: Math.round(total / days),
          goal: goalCalories,
        };
      });
      setWeeklyData(chartData);
    } catch (error) {
      console.error("Erro ao carregar dados semanais:", error);
    }
  };

  const loadCalorieBalance = async () => {
    try {
      const { data: profileData } = await supabase.rpc("get_my_profile")
        .single();
      const basalMetabolicRate = profileData?.basal_metabolic_rate || 0;
      const today = new Date();
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(today.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);
      // Dia no fuso da pessoa: em UTC, o que é registrado depois das 21h cairia no dia seguinte.
      const dayKey = (d: Date | string) => format(new Date(d), "yyyy-MM-dd");
      const [{ data: mealsData, error: mealsError }, { data: hydrationData, error: hydrationError }] = await Promise.all([
        supabase
          .from("meal_records")
          .select("calories, created_at")
          .eq("user_id", user?.id)
          .gte("created_at", sevenDaysAgo.toISOString())
          .lte("created_at", today.toISOString()),
        supabase
          .from("hydration_records")
          .select("calories, consumed_at")
          .eq("user_id", user?.id)
          .gte("consumed_at", sevenDaysAgo.toISOString())
          .lte("consumed_at", today.toISOString()),
      ]);
      if (mealsError) throw mealsError;
      if (hydrationError) throw hydrationError;
      const { data: exercisesData, error: exercisesError } = await supabase
        .from("exercise_records")
        .select("calories_burned, created_at")
        .eq("user_id", user?.id)
        .gte("created_at", sevenDaysAgo.toISOString())
        .lte("created_at", today.toISOString());
      if (exercisesError) throw exercisesError;
      const balanceMap = new Map<string, { consumed: number; burned: number }>();
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateKey = dayKey(date);
        balanceMap.set(dateKey, { consumed: 0, burned: 0 });
      }
      mealsData?.forEach((meal) => {
        const dateKey = dayKey(meal.created_at);
        if (balanceMap.has(dateKey)) {
          balanceMap.get(dateKey)!.consumed += Number(meal.calories);
        }
      });
      hydrationData?.forEach((record) => {
        const dateKey = dayKey(record.consumed_at);
        if (balanceMap.has(dateKey)) {
          balanceMap.get(dateKey)!.consumed += Number(record.calories);
        }
      });
      exercisesData?.forEach((exercise) => {
        const dateKey = dayKey(exercise.created_at);
        if (balanceMap.has(dateKey)) {
          balanceMap.get(dateKey)!.burned += Number(exercise.calories_burned);
        }
      });
      // Add HealthKit calories if connected
      if (hkConnected) {
        try {
          const hkData = await getHKWeeklyData();
          hkData.forEach((d) => {
            if (balanceMap.has(d.date)) {
              balanceMap.get(d.date)!.burned += d.calories;
            }
          });
        } catch (e) {
          console.warn('Could not load HK data for chart:', e);
        }
      }

      balanceMap.forEach((data) => { data.burned += basalMetabolicRate; });
      const chartData: CalorieBalanceData[] = Array.from(balanceMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, data]) => {
          const dayDate = new Date(`${date}T00:00:00`);
          const dayName = dayDate.toLocaleDateString("pt-BR", { weekday: "short" });
          return {
            day: dayName.charAt(0).toUpperCase() + dayName.slice(1),
            consumed: Math.round(data.consumed),
            burned: Math.round(data.burned),
            balance: Math.round(data.consumed - data.burned),
          };
        });
      setCalorieBalanceData(chartData);
    } catch (error) {
      console.error("Erro ao carregar balanço calórico:", error);
    }
  };

  const handleUpdateBMR = async () => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ basal_metabolic_rate: editBMR })
        .eq("id", user?.id);
      if (error) throw error;
      await loadCalorieBalance();
      toast({ title: "Taxa Metabólica Basal atualizada com sucesso!" });
    } catch (error) {
      console.error("Erro ao atualizar TMB:", error);
      toast({ title: "Erro ao atualizar TMB", variant: "destructive" });
    }
  };

  const calculateBMR = () => {
    const { sex, age, weight, height } = bmrForm;
    let bmr: number;
    if (sex === "male") {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }
    return Math.round(bmr);
  };

  const handleUseBMR = () => {
    const calculatedBMR = calculateBMR();
    setEditBMR(calculatedBMR);
    setShowBMRCalculator(false);
    supabase.from("profiles").update({ basal_metabolic_rate: calculatedBMR }).eq("id", user?.id)
      .then(() => loadCalorieBalance());
    toast({ title: `TMB calculada: ${calculatedBMR} kcal/dia` });
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="container max-w-4xl mx-auto px-[13px]">
            <div className="max-w-md mx-auto text-center space-y-4">
              <h1 className="text-lg font-semibold text-foreground">Acesso Restrito</h1>
              <p className="text-muted-foreground">Você precisa estar logado para acessar esta página.</p>
              <Button onClick={() => navigate("/")} className="mt-4">Retornar à Página Inicial</Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-base">Carregando...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <div className="container mx-auto px-[13px] pb-8 max-w-4xl">
          {/* Header */}
          <div className="mb-3 animate-fade-in">
            <AppPageHeader title="Gráficos e Progresso" icon="graficos" />
          </div>

          <AppSection title="Estatísticas gerais" tone="dark" className="mb-3">
            <div className="grid grid-cols-2 gap-y-4 md:grid-cols-4">
              <div className="text-center"><Utensils className="mx-auto h-4 w-4 text-primary" /><p className="mt-1.5 text-lg font-semibold text-bento-on">{stats.totalMeals}</p><p className="mt-0.5 text-[11px] text-bento-on/50">Refeições</p></div>
              <div className="text-center"><Flame className="mx-auto h-4 w-4 text-primary" /><p className="mt-1.5 text-lg font-semibold text-bento-on">{stats.totalCaloriesConsumed.toLocaleString()}</p><p className="mt-0.5 text-[11px] text-bento-on/50">Calorias</p></div>
              <div className="text-center"><Dumbbell className="mx-auto h-4 w-4 text-primary" /><p className="mt-1.5 text-lg font-semibold text-bento-on">{stats.totalExercises}</p><p className="mt-0.5 text-[11px] text-bento-on/50">Exercícios</p></div>
              <div className="text-center"><Calendar className="mx-auto h-4 w-4 text-primary" /><p className="mt-1.5 text-lg font-semibold text-bento-on">{stats.activeDays}</p><p className="mt-0.5 text-[11px] text-bento-on/50">Dias ativos</p></div>
            </div>
          </AppSection>

          {/* Balanço Calórico */}
          {calorieBalanceData.length > 0 && (
            <Card className="mb-3 rounded-3xl border-border/60 bg-card shadow-bento">
              <CardHeader>
                <CardTitle className="text-left text-[13px] font-normal text-primary">Balanço Calórico</CardTitle>
                <CardDescription className="text-center">Últimos 7 dias - Calorias consumidas vs gastas</CardDescription>
              </CardHeader>
              <CardContent className="px-3">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={calorieBalanceData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" tick={{ fill: "hsl(var(--foreground))" }} />
                    <YAxis width={40} className="text-xs" tick={{ fill: "hsl(var(--foreground))" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => [`${value} kcal`, ""]}
                    />
                    <Legend
                      wrapperStyle={{ paddingTop: "20px" }}
                      formatter={(value) => {
                        if (value === "consumed") return "Consumidas";
                        if (value === "burned") return "Gastas";
                        return value;
                      }}
                    />
                    <Bar dataKey="consumed" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} name="consumed" />
                    <Bar dataKey="burned" fill="hsl(var(--volt))" radius={[8, 8, 0, 0]} name="burned" />
                  </BarChart>
                </ResponsiveContainer>

                {/* Summary */}
                <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                  <div className="rounded-2xl border border-border/60 p-3 text-center">
                    <p className="text-sm text-muted-foreground mb-2">TMB Diária</p>
                    {!editBMR && (
                      <p className="text-xs font-medium text-primary mb-2">Defina sua TMB pela calculadora</p>
                    )}
                    <div className="space-y-2">
                      <Input
                        type="number"
                        value={editBMR}
                        onChange={(e) => setEditBMR(Number(e.target.value))}
                        className="text-center font-bold h-8"
                        placeholder="0"
                      />
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={handleUpdateBMR} className="flex-1 h-7 text-xs">
                          Salvar
                        </Button>
                        <Dialog open={showBMRCalculator} onOpenChange={setShowBMRCalculator}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant={editBMR ? "outline" : "default"} className="h-7 px-2" aria-label="Abrir calculadora de TMB">
                              <Calculator className="w-3 h-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl bg-popover backdrop-blur-md border-2 border-primary shadow-xl">
                            <DialogHeader>
                              <DialogTitle>Calculadora de TMB</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>Sexo</Label>
                                <div className="flex gap-2">
                                  <Button variant={bmrForm.sex === "male" ? "default" : "outline"} onClick={() => setBmrForm({ ...bmrForm, sex: "male" })} className="flex-1">Masculino</Button>
                                  <Button variant={bmrForm.sex === "female" ? "default" : "outline"} onClick={() => setBmrForm({ ...bmrForm, sex: "female" })} className="flex-1">Feminino</Button>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="age">Idade (anos)</Label>
                                <Input id="age" type="number" value={bmrForm.age} onChange={(e) => setBmrForm({ ...bmrForm, age: Number(e.target.value) })} />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="weight">Peso (kg)</Label>
                                <Input id="weight" type="number" value={bmrForm.weight} onChange={(e) => setBmrForm({ ...bmrForm, weight: Number(e.target.value) })} />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="height">Altura (cm)</Label>
                                <Input id="height" type="number" value={bmrForm.height} onChange={(e) => setBmrForm({ ...bmrForm, height: Number(e.target.value) })} />
                              </div>
                              <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm text-muted-foreground mb-2">TMB Calculada:</p>
                                <p className="text-xl font-semibold text-primary">{calculateBMR()} kcal/dia</p>
                              </div>
                              <Button onClick={handleUseBMR} className="w-full">Usar este valor</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border/60 p-3 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Total Consumido</p>
                    <p className="text-base font-semibold text-foreground">
                      {calorieBalanceData.reduce((sum, day) => sum + day.consumed, 0).toLocaleString()} kcal
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 p-3 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Total Gasto</p>
                    <p className="text-sm text-muted-foreground">TMB: {(editBMR * 7).toLocaleString()} kcal</p>
                    <p className="text-base font-semibold text-foreground">
                      {calorieBalanceData.reduce((sum, day) => sum + day.burned, 0).toLocaleString()} kcal
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 p-3 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Saldo</p>
                    <p className={`text-lg font-semibold ${calorieBalanceData.reduce((sum, day) => sum + day.balance, 0) > 0 ? 'text-primary' : 'text-red-300'}`}>
                      {calorieBalanceData.reduce((sum, day) => sum + day.balance, 0) > 0 ? '+' : ''}
                      {calorieBalanceData.reduce((sum, day) => sum + day.balance, 0).toLocaleString()} kcal
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(() => {
                        if (!editBMR) return 'Defina sua TMB para ver o saldo real';
                        const t = calorieBalanceData.reduce((sum, day) => sum + day.balance, 0);
                        return t < 0 ? 'Déficit' : t > 0 ? 'Superávit' : 'Equilibrado';
                      })()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Evolução Física */}
          <PhysicalEvolutionChart />

          {/* Gráfico de Progresso */}
          {weeklyData.length > 0 && (
            <Card className="mb-3 rounded-3xl border-border/60 bg-card shadow-bento">
              <CardHeader>
                <CardTitle className="text-left text-[13px] font-normal text-primary">Gráfico de Progresso</CardTitle>
                <CardDescription className="text-center">Média de calorias por dia nas últimas 4 semanas</CardDescription>
              </CardHeader>
              <CardContent className="px-3">
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={weeklyData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="week" className="text-xs" />
                    <YAxis width={40} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Area type="monotone" dataKey="calories" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCalories)" name="Calorias" />
                    <Area type="monotone" dataKey="goal" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" fill="none" name="Meta" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
