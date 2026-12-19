import { AppPageHeader } from '@/components/AppPageHeader';
import { useAuth } from "@/hooks/useAuth";
import { useHealthKit, type WeeklyDataPoint, type RecentWorkout } from "@/hooks/useHealthKit";
import { AuthCard } from "@/components/AuthCard";
import { Navbar } from "@/components/Navbar";
import { HealthKitConnect } from "@/components/HealthKitConnect";
import { healthProviderName } from "@/lib/healthProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Heart, Footprints, Flame, Scale, RefreshCw, Unlink,
  ArrowLeft, Smartphone, Watch, Activity, HelpCircle, CheckCircle2, Settings, Trash2
} from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from "@/components/ui/accordion";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";

const HEALTHKIT_DISMISSED_KEY = 'healthkit_prompt_dismissed';
const HIDDEN_WORKOUTS_KEY = 'healthkit_hidden_workouts';

const SOURCE_STYLES: Record<string, { color: string; bg: string; icon: typeof Smartphone }> = {
  'Strava': { color: 'text-orange-300', bg: 'bg-orange-500/15', icon: Activity },
  'Garmin Connect': { color: 'text-blue-300', bg: 'bg-blue-500/15', icon: Watch },
  'Garmin': { color: 'text-blue-300', bg: 'bg-blue-500/15', icon: Watch },
  'Nike Run Club': { color: 'text-volt', bg: 'bg-volt/15', icon: Activity },
  'Apple Watch': { color: 'text-volt', bg: 'bg-volt/15', icon: Watch },
};

const getSourceStyle = (sourceName: string) => {
  for (const [key, style] of Object.entries(SOURCE_STYLES)) {
    if (sourceName.toLowerCase().includes(key.toLowerCase())) return style;
  }
  return { color: 'text-[#FD46A1]', bg: 'bg-pink-500/15', icon: Smartphone };
};

const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
};

const FRIENDLY_DETAIL_LABELS: Record<string, string> = {
  indoorWorkout: 'Ambiente',
  isIndoorWorkout: 'Ambiente',
  averageHeartRate: 'Frequência cardíaca média',
  avgHeartRate: 'Frequência cardíaca média',
  maxHeartRate: 'Frequência cardíaca máxima',
  heartRateAverage: 'Frequência cardíaca média',
  heartRateMax: 'Frequência cardíaca máxima',
  elevationAscended: 'Elevação acumulada',
  flightsClimbed: 'Andares subidos',
  averageSpeed: 'Velocidade média',
  avgSpeed: 'Velocidade média',
  maxSpeed: 'Velocidade máxima',
  averagePace: 'Ritmo médio',
  cadence: 'Cadência',
  averageCadence: 'Cadência média',
  lapLength: 'Tamanho da volta',
  stepCount: 'Passos',
  deviceName: 'Dispositivo',
  brandName: 'Dispositivo',
  workoutBrandName: 'App que registrou',
  location: 'Local',
  city: 'Cidade',
  country: 'País',
  swimmingStrokeStyle: 'Estilo de nado',
};

const PRIMARY_DETAIL_KEYS = new Set([
  'sourceName', 'source', 'appName', 'duration', 'value', 'totalDuration', 'startDate', 'dateFrom',
  'endDate', 'dateTo', 'unit', 'sourceId', 'bundleIdentifier', 'bundleId', 'workoutType',
  'activityType', 'type', 'workoutActivityType', 'title', 'name', 'calories', 'caloriesUnit',
  'totalEnergyBurned', 'activeEnergyBurned', 'energyBurned', 'distance', 'totalDistance',
  'distanceWalkingRunning', 'distanceUnit', 'lengthUnit', 'distanceMeasurementUnit', 'notes',
  'description', 'metadata', 'workoutStatistics',
]);

const TECHNICAL_KEY_PATTERN = /(uuid|identifier|bundle|schema|sync|version|url|uri|debug|internal|raw)/i;

const isUuidLike = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const isBundleLike = (value: string) =>
  /^[a-z0-9-]+(\.[a-z0-9-]+){2,}$/i.test(value);

const isUrlLike = (value: string) =>
  /^(https?:\/\/|[a-z]+:\/\/)/i.test(value);

const formatTechnicalValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

const formatFriendlyValue = (key: string, value: unknown): string | null => {
  if (value === null || value === undefined || value === '') return null;

  if (typeof value === 'boolean') {
    if (key === 'indoorWorkout' || key === 'isIndoorWorkout') {
      return value ? 'Ambiente interno' : 'Ambiente externo';
    }
    return value ? 'Sim' : 'Não';
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    if (/heartRate/i.test(key)) return `${value.toLocaleString('pt-BR')} bpm`;
    if (/elevation|lapLength/i.test(key)) return `${value.toLocaleString('pt-BR')} m`;
    return value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  }

  if (Array.isArray(value) && value.every((item) => ['string', 'number', 'boolean'].includes(typeof item))) {
    return value.map((item) => String(item)).join(', ');
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || isUuidLike(trimmed) || isBundleLike(trimmed) || isUrlLike(trimmed)) return null;
    return trimmed;
  }

  return null;
};

const collectFriendlyDetails = (workout: RecentWorkout) => {
  const displayMap = new Map<string, string>();
  const sources = [workout.rawData, workout.metadata ?? {}];

  for (const source of sources) {
    for (const [key, value] of Object.entries(source)) {
      if (PRIMARY_DETAIL_KEYS.has(key) || TECHNICAL_KEY_PATTERN.test(key)) continue;

      const label = FRIENDLY_DETAIL_LABELS[key];
      if (!label || displayMap.has(label)) continue;

      const formattedValue = formatFriendlyValue(key, value);
      if (formattedValue) displayMap.set(label, formattedValue);
    }
  }

  return Array.from(displayMap, ([label, value]) => ({ label, value }));
};

export default function AppleHealth() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const {
    isSupported,
    isConnected,
    isLoading,
    debugStatus,
    dailySteps,
    dailyCalories,
    weight,
    weeklyData,
    recentWorkouts,
    requestPermissions,
    disconnect,
    refreshData,
  } = useHealthKit();

  const [hiddenWorkouts, setHiddenWorkouts] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem(HIDDEN_WORKOUTS_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });
  const [selectedWorkout, setSelectedWorkout] = useState<RecentWorkout | null>(null);

  useEffect(() => {
    if (isConnected) {
      refreshData();
    }
  }, [isConnected]);

  const handleHideWorkout = useCallback((startDate: string) => {
    setHiddenWorkouts(prev => {
      const next = new Set(prev);
      next.add(startDate);
      localStorage.setItem(HIDDEN_WORKOUTS_KEY, JSON.stringify([...next]));
      return next;
    });
    toast.success("Atividade removida da lista");
  }, []);

  const handleDisconnect = () => {
    disconnect();
    localStorage.removeItem(HEALTHKIT_DISMISSED_KEY);
    localStorage.removeItem(HIDDEN_WORKOUTS_KEY);
    setHiddenWorkouts(new Set());
  };

  const visibleWorkouts = recentWorkouts.filter(w => !hiddenWorkouts.has(w.startDate));

  const stepsGoal = 10000;
  const stepsPercent = Math.min((dailySteps / stepsGoal) * 100, 100);

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '—';

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDistance = (workout: RecentWorkout) => {
    if (typeof workout.distance !== 'number') return '—';

    const unit = workout.distanceUnit?.toLowerCase();
    if (unit === 'm' || unit === 'meter' || unit === 'meters') {
      return workout.distance >= 1000
        ? `${(workout.distance / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} km`
        : `${workout.distance.toLocaleString('pt-BR')} m`;
    }

    return `${workout.distance.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${workout.distanceUnit ?? ''}`.trim();
  };

  const workoutSummaryDetails = selectedWorkout ? collectFriendlyDetails(selectedWorkout) : [];

  const technicalDetails = selectedWorkout
    ? [
        ...Object.entries(selectedWorkout.rawData),
        ...Object.entries(selectedWorkout.metadata ?? {}).map(([key, value]) => [`metadata.${key}`, value] as const),
      ]
        .filter(([key, value]) => !PRIMARY_DETAIL_KEYS.has(key) && value !== null && value !== undefined && value !== '')
        .map(([key, value]) => ({ key, value: formatTechnicalValue(value) }))
    : [];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-28">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] py-8 pt-[calc(env(safe-area-inset-top)+4rem)]">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-64 bg-muted rounded" />
            <div className="h-96 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background pb-28">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] py-8 pt-[calc(env(safe-area-inset-top)+4rem)]">
          <div className="max-w-md mx-auto space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-foreground mb-4">Acesso Restrito</h1>
              <p className="text-muted-foreground mb-8">Você precisa estar logado para acessar esta página</p>
            </div>
            <AuthCard mode="login" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
      <Navbar />
      <div className="container mx-auto px-[13px] pb-4 max-w-4xl">
        <div className="mb-3 animate-fade-in"><AppPageHeader title={healthProviderName()} icon={Heart} aside={<Badge variant="secondary" className={`text-[11px] ${isConnected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{isConnected ? 'Conectado' : 'Desconectado'}</Badge>} /></div>

        {/* FitTracker button */}
        <Button
          onClick={() => navigate('/fit-tracker')}
          className="mb-3 h-10 w-full rounded-full text-xs"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Acessar FitTracker
        </Button>

        {/* Not connected */}
        {!isConnected && (
          <HealthKitConnect
            onConnect={requestPermissions}
            onDismiss={() => navigate('/fit-tracker')}
            isLoading={isLoading}
            debugStatus={debugStatus}
          />
        )}

        {/* Connected content */}
        {isConnected && (
          <div className="space-y-2 animate-fade-in">
            {/* Action buttons */}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={refreshData} disabled={isLoading} className="rounded-full">
                <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
              <Button variant="outline" size="sm" onClick={handleDisconnect} className="rounded-full text-muted-foreground hover:text-destructive">
                <Unlink className="w-4 h-4 mr-1" />
                Desconectar
              </Button>
            </div>

            {/* Steps card */}
            <div className="rounded-3xl border border-bento-glass/10 bg-bento-dark-gradient p-4 text-bento-on shadow-bento">
              <div className="mb-3 flex items-center gap-2">
                <Footprints className="h-5 w-5 text-metric-water" />
                <span className="text-[13px] font-normal text-bento-on/70">Passos hoje</span>
              </div>
              <div className="mb-1 text-3xl font-semibold text-bento-on">
                {isLoading ? '...' : dailySteps.toLocaleString('pt-BR')}
              </div>
              <Progress value={stepsPercent} className="mb-1 h-2 bg-bento-glass/10" />
              <p className="text-xs text-bento-on/60">
                {isLoading ? '' : `${Math.round(stepsPercent)}% da meta de ${stepsGoal.toLocaleString('pt-BR')} passos`}
              </p>
            </div>

            {/* Calories + Weight row */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
                <Flame className="w-5 h-5 mb-2 text-primary" />
                <div className="text-2xl font-semibold text-primary">
                  {isLoading ? '...' : dailyCalories.toLocaleString('pt-BR')}
                </div>
                <p className="text-xs text-muted-foreground mt-1">kcal ativas</p>
              </div>

              <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
                <Scale className="w-5 h-5 mb-2 text-primary" />
                <div className="text-2xl font-semibold text-primary">
                  {isLoading ? '...' : weight !== null ? `${weight.toFixed(1)}` : '—'}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{weight !== null ? 'kg' : 'Sem dados'}</p>
              </div>
            </div>


            {/* Weekly chart */}
            {weeklyData.length > 0 && (() => {
              const chartData = weeklyData.map((d) => ({
                day: new Date(d.date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'narrow' }),
                steps: d.steps,
                calories: d.calories,
              }));
              const totalSteps = weeklyData.reduce((s, d) => s + d.steps, 0);
              const totalCal = weeklyData.reduce((s, d) => s + d.calories, 0);
              const fmtSteps = totalSteps >= 1000 ? `${(totalSteps / 1000).toFixed(1)}k` : `${totalSteps}`;
              return (
                <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[13px] font-normal text-primary">Histórico Semanal</h3>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-500" /> Passos
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-orange-500" /> Calorias
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1.5 bg-blue-500/15 dark:bg-blue-950/30 text-blue-300 dark:text-blue-400 text-xs font-medium px-2.5 py-1 rounded-full">
                      <Footprints className="w-3.5 h-3.5" /> {fmtSteps}
                    </div>
                    <div className="flex items-center gap-1.5 bg-orange-500/15 dark:bg-orange-950/30 text-orange-300 dark:text-orange-400 text-xs font-medium px-2.5 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5" /> {totalCal.toLocaleString('pt-BR')} kcal
                    </div>
                  </div>

                  <div className="-mx-2 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="stepsGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#60A5FA" stopOpacity={1} />
                            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.85} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          vertical={false}
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                        />
                        <XAxis
                          dataKey="day"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <YAxis
                          yAxisId="steps"
                          orientation="left"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
                          tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`}
                          width={28}
                        />
                        <YAxis
                          yAxisId="calories"
                          orientation="right"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
                          width={28}
                        />
                        <Tooltip
                          cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                          contentStyle={{
                            background: 'hsl(var(--popover))',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: 12,
                            fontSize: 12,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          }}
                          formatter={(value: any, name: string) => {
                            if (name === 'steps') return [Number(value).toLocaleString('pt-BR'), 'Passos'];
                            if (name === 'calories') return [`${Number(value).toLocaleString('pt-BR')} kcal`, 'Calorias'];
                            return [value, name];
                          }}
                          labelFormatter={(l) => `Dia: ${l}`}
                        />
                        <Bar
                          yAxisId="steps"
                          dataKey="steps"
                          fill="url(#stepsGradient)"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={26}
                        />
                        <Line
                          yAxisId="calories"
                          type="monotone"
                          dataKey="calories"
                          stroke="#FB923C"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#FB923C', strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })()}

            {/* Connected Apps Workouts */}
            <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
              <h3 className="text-[13px] font-normal text-primary mb-4 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#FD46A1]" />
                Atividades de Apps Conectados
              </h3>

              {visibleWorkouts.length === 0 ? (
                <div className="text-center py-6">
                  <Watch className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Nenhum treino recente encontrado.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Treinos do Strava, Garmin, Nike Run Club e outros apps aparecerão aqui automaticamente.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {visibleWorkouts.map((workout, index) => {
                    const style = getSourceStyle(workout.sourceName);
                    const IconComponent = style.icon;
                    const date = new Date(workout.startDate);
                    const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
                    const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div
                        key={workout.startDate + index}
                        className={`flex items-center gap-3 p-3 rounded-full ${style.bg} transition-all cursor-pointer`}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedWorkout(workout)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedWorkout(workout);
                          }
                        }}
                      >
                        <div className={`p-2 rounded-lg bg-white/[0.07] shadow-sm`}>
                          <IconComponent className={`w-5 h-5 ${style.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-semibold text-sm ${style.color} truncate`}>
                            {workout.sourceName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {dateStr} às {timeStr}
                          </p>
                        </div>
                        <div className="text-right mr-1">
                          <p className="text-sm font-bold text-foreground">
                            {formatDuration(workout.value)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleHideWorkout(workout.startDate);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Guia de conexão de apps externos */}
            <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
              <h3 className="text-[13px] font-normal text-primary mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#FD46A1]" />
                Como conectar apps externos
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Para que seus treinos apareçam aqui, ative a integração com o Apple Health no app de origem:
              </p>

              <Accordion type="single" collapsible className="space-y-2">
                {/* Strava */}
                <AccordionItem value="strava" className="border rounded-full px-3 border-border/60 bg-background">
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-orange-300" />
                      <span className="text-sm font-semibold text-orange-300">Strava</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-2 text-xs text-muted-foreground list-decimal list-inside">
                      <li>Abra o <strong>Strava</strong> e toque no seu perfil</li>
                      <li>Vá em <strong>Configurações → Aplicativos, Serviços e Dispositivos</strong></li>
                      <li>Toque em <strong>Saúde</strong> e ative <strong>Apple Health</strong></li>
                      <li>Na tela de permissões, ative <strong>"Treinos"</strong> para escrita</li>
                    </ol>
                  </AccordionContent>
                </AccordionItem>

                {/* Garmin */}
                <AccordionItem value="garmin" className="border rounded-full px-3 border-border/60 bg-background">
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-2">
                      <Watch className="w-4 h-4 text-blue-300" />
                      <span className="text-sm font-semibold text-blue-300">Garmin Connect</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-2 text-xs text-muted-foreground list-decimal list-inside">
                      <li>Abra o <strong>Garmin Connect</strong> e toque em <strong>"Mais" (⋯)</strong></li>
                      <li>Vá em <strong>Configurações → Saúde e Bem-estar</strong></li>
                      <li>Ative a integração com <strong>Apple Health</strong></li>
                      <li>Permita o acesso para <strong>leitura e escrita</strong> de treinos</li>
                    </ol>
                  </AccordionContent>
                </AccordionItem>

                {/* Nike Run Club */}
                <AccordionItem value="nike" className="border rounded-full px-3 border-border/60 bg-background">
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-volt" />
                      <span className="text-sm font-semibold text-volt">Nike Run Club</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-2 text-xs text-muted-foreground list-decimal list-inside">
                      <li>Abra o <strong>Nike Run Club</strong> e vá em <strong>Configurações</strong></li>
                      <li>Toque em <strong>Apple Health</strong></li>
                      <li>Ative <strong>todas as categorias</strong> de dados para sincronização</li>
                    </ol>
                  </AccordionContent>
                </AccordionItem>

                {/* Verificação */}
                <AccordionItem value="verify" className="border rounded-full px-3 bg-muted/30 border-border/50">
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-2">
                      <Settings className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-[13px] font-normal text-primary">Como verificar</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-2 text-xs text-muted-foreground list-decimal list-inside">
                      <li>Abra <strong>Ajustes</strong> do iPhone → <strong>Saúde</strong></li>
                      <li>Toque em <strong>Acesso e Dispositivos</strong></li>
                      <li>Verifique que o app (Strava, Garmin, etc.) aparece com permissões <strong>ativas</strong></li>
                      <li className="flex items-start gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-volt mt-0.5 shrink-0" />
                        <span>Após um treino, volte aqui e toque em <strong>"Atualizar"</strong></span>
                      </li>
                    </ol>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            <Dialog open={!!selectedWorkout} onOpenChange={(open) => !open && setSelectedWorkout(null)}>
              <DialogContent className="flex max-h-[85vh] w-[calc(100%-2rem)] max-w-md flex-col rounded-2xl border-2 border-primary bg-popover shadow-xl backdrop-blur-md">
                {selectedWorkout && (
                  <>
                    <DialogHeader>
                      <DialogTitle className="pr-8 text-left text-foreground">
                        {selectedWorkout.title || selectedWorkout.workoutType || selectedWorkout.sourceName}
                      </DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Origem</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{selectedWorkout.sourceName}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Duração</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{formatDuration(selectedWorkout.value)}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Início</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{formatDateTime(selectedWorkout.startDate)}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Fim</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{formatDateTime(selectedWorkout.endDate)}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Tipo</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{selectedWorkout.workoutType || '—'}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Distância</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">{formatDistance(selectedWorkout)}</p>
                        </div>
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Calorias</p>
                          <p className="mt-1 text-sm text-[13px] font-normal text-primary">
                            {typeof selectedWorkout.calories === 'number'
                              ? `${selectedWorkout.calories.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${selectedWorkout.caloriesUnit ?? 'kcal'}`
                              : '—'}
                          </p>
                        </div>
                      </div>

                      {selectedWorkout.notes && (
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Observações</p>
                          <p className="mt-1 break-words text-sm text-foreground">{selectedWorkout.notes}</p>
                        </div>
                      )}

                      {workoutSummaryDetails.length > 0 && (
                        <div className="rounded-full border border-primary/30 bg-background/75 p-3 shadow-sm">
                          <p className="text-xs text-muted-foreground">Informações adicionais</p>
                          <div className="mt-2 space-y-2">
                            {workoutSummaryDetails.map((detail) => (
                              <div key={detail.label} className="rounded-lg border border-primary/20 bg-background/90 px-3 py-2">
                                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{detail.label}</p>
                                <p className="mt-1 break-words text-sm text-foreground">{detail.value}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {technicalDetails.length > 0 && (
                        <Accordion type="single" collapsible>
                          <AccordionItem value="technical-details" className="rounded-full border border-primary/30 bg-background/75 px-3 shadow-sm">
                            <AccordionTrigger className="py-3 text-xs text-muted-foreground hover:no-underline">
                              Detalhes técnicos
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="max-h-40 space-y-2 overflow-y-auto pb-1">
                                {technicalDetails.map((detail) => (
                                  <div key={detail.key} className="rounded-lg border border-primary/20 bg-background/90 px-3 py-2">
                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{detail.key}</p>
                                    <pre className="mt-1 whitespace-pre-wrap break-words text-xs text-foreground">{detail.value}</pre>
                                  </div>
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      )}
                    </div>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </div>
  );
}