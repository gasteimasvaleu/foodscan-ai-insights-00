import { PageIcon } from "@/components/PageIcon";

import { useState, useEffect, useCallback } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Apple, Dumbbell, AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Moon, Star, TrendingUp, Flame, Clock, Plus, Trash2, MessageCircle } from 'lucide-react';
import { Thermometer, Smartphone, Wind, Coffee, BedDouble, CloudMoon, Activity, Brain, Sparkles, RefreshCw, Banana, Pizza, Wine, Droplets, Zap, PersonStanding, BatteryCharging, Frown, Footprints, Stethoscope, Baby, Backpack, GraduationCap, User, Glasses, Ban, Repeat, type LucideIcon } from 'lucide-react';
import { format, subDays, startOfDay, differenceInMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Navbar } from '@/components/Navbar';
import { AuthCard } from '@/components/AuthCard';
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { WheelPicker } from '@/components/ui/wheel-picker';
import { WhatsAppNotice } from '@/components/WhatsAppNotice';
import { toast } from 'sonner';

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  label: String(i).padStart(2, '0'),
  value: String(i),
}));

const MINUTES = Array.from({ length: 12 }, (_, i) => ({
  label: String(i * 5).padStart(2, '0'),
  value: String(i * 5),
}));

const QUALITY_LABELS = ['', 'Péssima', 'Ruim', 'Regular', 'Boa', 'Excelente'];

const TAG_OPTIONS = [
  { label: 'Pesadelos', value: 'pesadelos' },
  { label: 'Ronco', value: 'ronco' },
  { label: 'Acordou à noite', value: 'acordou' },
  { label: 'Sonhou bem', value: 'sonhou_bem' },
  { label: 'Insônia', value: 'insonia' },
  { label: 'Dormiu rápido', value: 'dormiu_rapido' },
];

const SleepTip = ({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) => (
  <div className="flex gap-2">
    <Icon className="mt-px size-4 shrink-0 text-primary" aria-hidden />
    <p><strong className="text-foreground">{title}:</strong> {children}</p>
  </div>
);

const Sleep = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [stats, setStats] = useState({ avgMinutes: 0, streak: 0, bestMinutes: 0, consistency: 0 });
  const [loading, setLoading] = useState(true);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [bedHour, setBedHour] = useState('23');
  const [bedMinute, setBedMinute] = useState('0');
  const [wakeHour, setWakeHour] = useState('7');
  const [wakeMinute, setWakeMinute] = useState('0');
  const [quality, setQuality] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Motivational category state
  const [motivationalCategory, setMotivationalCategory] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [hasWhatsApp, setHasWhatsApp] = useState<boolean | null>(null);

  const MOTIVATIONAL_CATEGORIES = [
    { key: 'gratidao', label: 'Gratidão' },
    { key: 'energia', label: 'Energia' },
    { key: 'saude', label: 'Saúde' },
    { key: 'foco', label: 'Foco' },
    { key: 'superacao', label: 'Superação' },
  ];

  const fetchData = useCallback(async () => {
    if (!user?.id) return;

    const thirtyDaysAgo = subDays(new Date(), 30).toISOString().split('T')[0];
    const { data } = await supabase
      .from('sleep_records')
      .select('*')
      .eq('user_id', user.id)
      .gte('sleep_date', thirtyDaysAgo)
      .order('sleep_date', { ascending: false });

    const all = data || [];
    setRecords(all);

    if (all.length > 0) {
      const durations = all.map(r => r.duration_minutes);
      const avg = durations.reduce((a: number, b: number) => a + b, 0) / durations.length;
      const best = Math.max(...durations);

      // Streak
      let streak = 0;
      for (let i = 0; i < 30; i++) {
        const dayStr = format(subDays(new Date(), i), 'yyyy-MM-dd');
        if (all.some((r: any) => r.sleep_date === dayStr)) streak++;
        else if (i > 0) break;
      }

      // Consistency: std dev of bedtime hours
      const bedtimeHours = all.slice(0, 7).map((r: any) => {
        const d = new Date(r.bedtime);
        let h = d.getHours() + d.getMinutes() / 60;
        if (h < 12) h += 24; // normalize past midnight
        return h;
      });
      let consistency = 100;
      if (bedtimeHours.length > 1) {
        const mean = bedtimeHours.reduce((a, b) => a + b, 0) / bedtimeHours.length;
        const variance = bedtimeHours.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / bedtimeHours.length;
        const stdDev = Math.sqrt(variance);
        consistency = Math.max(0, Math.round(100 - stdDev * 20));
      }

      setStats({
        avgMinutes: Math.round(avg),
        streak,
        bestMinutes: best,
        consistency,
      });
    }

    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Load motivational category and WhatsApp status
  useEffect(() => {
    if (!user?.id) return;
    const loadMotivational = async () => {
      const [{ data: profile }, { data: whatsapp }] = await Promise.all([
        supabase.rpc('get_my_profile').single(),
        supabase.from('whatsapp_subscriptions').select('id').eq('user_id', user.id).eq('verified', true).limit(1).maybeSingle(),
      ]);
      setMotivationalCategory(profile?.motivational_category || null);
      setHasWhatsApp(!!whatsapp);
    };
    loadMotivational();
  }, [user?.id]);

  const handleSaveCategory = async (category: string | null) => {
    if (!user?.id) return;
    setSavingCategory(true);
    const { error } = await supabase
      .from('profiles')
      .update({ motivational_category: category } as any)
      .eq('id', user.id);
    setSavingCategory(false);
    if (error) {
      toast.error('Erro ao salvar preferência');
      return;
    }
    setMotivationalCategory(category);
    toast.success(category ? 'Mensagem motivacional ativada!' : 'Mensagem motivacional desativada');
  };

  const handleSave = async () => {
    if (!user?.id) return;

    const today = new Date();
    const bedtime = new Date(today);
    bedtime.setHours(parseInt(bedHour), parseInt(bedMinute), 0, 0);
    // If bedtime hour is >= 12, assume it was yesterday
    if (parseInt(bedHour) >= 12) {
      bedtime.setDate(bedtime.getDate() - 1);
    }

    const wakeTime = new Date(today);
    wakeTime.setHours(parseInt(wakeHour), parseInt(wakeMinute), 0, 0);

    let duration = differenceInMinutes(wakeTime, bedtime);
    if (duration <= 0) duration += 24 * 60;

    const sleepDate = format(today, 'yyyy-MM-dd');

    const { error } = await supabase.from('sleep_records').insert({
      user_id: user.id,
      sleep_date: sleepDate,
      bedtime: bedtime.toISOString(),
      wake_time: wakeTime.toISOString(),
      duration_minutes: duration,
      quality_rating: quality,
      tags: selectedTags,
      notes: notes || null,
    });

    if (error) {
      toast.error('Erro ao salvar registro');
      return;
    }

    toast.success('Sono registrado!');
    setIsDrawerOpen(false);
    setSelectedTags([]);
    setNotes('');
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('sleep_records').delete().eq('id', id);
    toast.success('Registro removido');
    fetchData();
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h${m > 0 ? ` ${m}min` : ''}`;
  };

  // Week data for chart
  const today = new Date();
  const currentDayOfWeek = today.getDay();
  const lastSunday = subDays(today, currentDayOfWeek);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = subDays(lastSunday, -i);
    const dayStr = format(day, 'yyyy-MM-dd');
    const record = records.find((r: any) => r.sleep_date === dayStr);
    return {
      label: format(day, 'EEE', { locale: ptBR }),
      date: format(day, 'dd/MM'),
      hours: record ? Math.round(record.duration_minutes / 60 * 10) / 10 : 0,
      quality: record ? record.quality_rating : 0,
      hasRecord: !!record,
    };
  });

  if (!user) return <AuthCard />;

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-40">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] pb-8 flex justify-center">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </div>
    );
  }

  const todayRecord = records.find((r: any) => r.sleep_date === format(new Date(), 'yyyy-MM-dd'));

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-40">
      <Navbar />
      <div className="container max-w-4xl mx-auto px-[13px] pb-4 space-y-3">
        {/* Header */}
        <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
          <PageIcon name="sono" />
          <h1 className="text-lg font-semibold text-foreground">Sono</h1>
        </div>

        {user && <WhatsAppNotice userId={user.id} />}

        {/* Today Summary / Register Button */}
        <Card className="rounded-3xl border-primary/20 bg-primary/10 shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Registro de Hoje</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {todayRecord ? (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                    <span className="text-base font-semibold text-foreground">{formatDuration(todayRecord.duration_minutes)}</span>
                    <p className="text-[9px] text-muted-foreground">Duração</p>
                  </div>
                  <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                    <span className="text-base font-semibold text-foreground">{format(new Date(todayRecord.bedtime), 'HH:mm')}</span>
                    <p className="text-[9px] text-muted-foreground">Dormiu</p>
                  </div>
                  <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                    <span className="text-base font-semibold text-foreground">{format(new Date(todayRecord.wake_time), 'HH:mm')}</span>
                    <p className="text-[9px] text-muted-foreground">Acordou</p>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < todayRecord.quality_rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted'}`}
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-2">{QUALITY_LABELS[todayRecord.quality_rating]}</span>
                </div>
                {todayRecord.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-center">
                    {todayRecord.tags.map((tag: string) => (
                      <span key={tag} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        {TAG_OPTIONS.find(t => t.value === tag)?.label || tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Button onClick={() => setIsDrawerOpen(true)} className="w-full rounded-full gap-2">
                <Plus className="w-4 h-4" /> Registrar Sono de Hoje
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Week History */}
        <Card className="rounded-3xl border-primary/20 bg-primary/10 shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Últimos 7 Dias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((day, i) => {
                const barHeight = day.hasRecord ? Math.max(10, (day.hours / 10) * 60) : 4;
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span className="text-[9px] text-muted-foreground capitalize">{day.label}</span>
                    <div className="w-full h-[70px] flex items-end justify-center">
                      <div
                        className={`w-6 rounded-t-lg transition-all ${
                          day.hasRecord
                            ? day.hours >= 7
                              ? 'bg-volt'
                              : day.hours >= 5
                                ? 'bg-yellow-400'
                                : 'bg-red-400'
                            : 'bg-muted'
                        }`}
                        style={{ height: `${barHeight}px` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-foreground">
                      {day.hasRecord ? `${day.hours}h` : '-'}
                    </span>
                    <span className="text-[8px] text-muted-foreground">{day.date}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card className="rounded-3xl border-primary/20 bg-primary/10 shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Estatísticas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                <Moon className="w-5 h-5 text-primary mx-auto mb-1" />
                <span className="text-base font-semibold text-foreground">{formatDuration(stats.avgMinutes)}</span>
                <p className="text-[9px] text-muted-foreground">Média de sono</p>
              </div>
              <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                <Flame className="w-5 h-5 text-primary mx-auto mb-1" />
                <span className="text-base font-semibold text-foreground">{stats.streak}</span>
                <p className="text-[9px] text-muted-foreground">Dias seguidos</p>
              </div>
              <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                <TrendingUp className="w-5 h-5 text-primary mx-auto mb-1" />
                <span className="text-base font-semibold text-foreground">{formatDuration(stats.bestMinutes)}</span>
                <p className="text-[9px] text-muted-foreground">Melhor noite</p>
              </div>
              <div className="bg-white/[0.06] rounded-2xl p-3 text-center">
                <Clock className="w-5 h-5 text-primary mx-auto mb-1" />
                <span className="text-base font-semibold text-foreground">{stats.consistency}%</span>
                <p className="text-[9px] text-muted-foreground">Consistência</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent History */}
        {records.length > 0 && (
          <Card className="rounded-3xl border-primary/20 bg-primary/10 shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold text-foreground">Histórico Recente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {records.slice(0, 7).map((record: any) => (
                <div key={record.id} className="flex items-center justify-between bg-white/[0.06] rounded-xl p-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {format(new Date(record.sleep_date + 'T12:00:00'), 'dd/MM/yyyy')}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < record.quality_rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted'}`}
                          />
                         ))}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(record.bedtime), 'HH:mm')} → {format(new Date(record.wake_time), 'HH:mm')} · {formatDuration(record.duration_minutes)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(record.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

      </div>

      {/* Guia Educativo sobre Sono */}
      <div className="px-4 mt-3">
        <Card className="rounded-3xl border-primary/20 bg-primary/10 shadow-xl backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Guia Completo do Sono</CardTitle>
            <p className="text-xs text-muted-foreground">Toque para expandir cada seção</p>
          </CardHeader>
          <CardContent className="pt-0">
            <Accordion type="multiple" className="space-y-3">

              {/* 1 — Dicas para Dormir Melhor */}
              <AccordionItem value="dicas" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-yellow-400" /> Dicas para Dormir Melhor</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={Moon} title="Rotina consistente">Durma e acorde nos mesmos horários, inclusive nos finais de semana. Isso regula seu relógio biológico.</SleepTip>
                  <SleepTip icon={Thermometer} title="Ambiente ideal">Quarto escuro, silencioso e fresco (18-22°C). Use cortinas blackout e tampões de ouvido se necessário.</SleepTip>
                  <SleepTip icon={Smartphone} title="Luz azul">Evite telas pelo menos 1h antes de dormir. A luz azul suprime a melatonina e atrasa o sono.</SleepTip>
                  <SleepTip icon={Wind} title="Relaxamento">Técnicas como respiração 4-7-8 (inspire 4s, segure 7s, expire 8s) ajudam a desacelerar o corpo.</SleepTip>
                  <SleepTip icon={Coffee} title="Cafeína">Evite café, chá preto e energéticos pelo menos 6h antes de dormir. A meia-vida da cafeína é de ~5 horas.</SleepTip>
                  <SleepTip icon={BedDouble} title="Cama = sono">Use a cama apenas para dormir. Evite trabalhar, comer ou assistir TV nela.</SleepTip>
                </AccordionContent>
              </AccordionItem>

              {/* 2 — Fases do Sono */}
              <AccordionItem value="fases" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><Moon className="h-4 w-4 text-indigo-400" /> Fases do Sono</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={CloudMoon} title="N1 — Sono Leve">Transição entre vigília e sono. Dura 5-10 min. Fácil de acordar.</SleepTip>
                  <SleepTip icon={Activity} title="N2 — Sono Moderado">Frequência cardíaca e temperatura caem. Representa ~50% do sono total. Consolida memórias motoras.</SleepTip>
                  <SleepTip icon={Brain} title="N3 — Sono Profundo">Fase mais restauradora. O corpo libera hormônio do crescimento (GH), repara tecidos e fortalece o sistema imunológico. Difícil de acordar.</SleepTip>
                  <SleepTip icon={Sparkles} title="REM — Sono dos Sonhos">O cérebro está muito ativo (quase como acordado). Consolida memórias emocionais e aprendizado. Ocorre em ciclos cada vez mais longos durante a noite.</SleepTip>
                  <SleepTip icon={RefreshCw} title="Ciclos de 90 min">Uma noite completa tem 4-6 ciclos. Acordar entre ciclos (e não no meio) faz você se sentir mais descansado.</SleepTip>
                </AccordionContent>
              </AccordionItem>

              {/* 3 — Sono e Dieta */}
              <AccordionItem value="dieta" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><Apple className="h-4 w-4 text-volt" /> Sono e Dieta</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={Banana} title="Alimentos que ajudam">Banana, kiwi, cereja, leite morno, aveia e castanhas contêm triptofano e magnésio, precursores da melatonina.</SleepTip>
                  <SleepTip icon={Pizza} title="Alimentos que atrapalham">Comidas gordurosas, picantes ou muito açucaradas antes de dormir podem causar refluxo e dificultar o sono profundo.</SleepTip>
                  <SleepTip icon={Clock} title="Última refeição">Ideal jantar 2-3h antes de deitar. Refeições pesadas próximas ao sono sobrecarregam a digestão.</SleepTip>
                  <SleepTip icon={Wine} title="Álcool">Embora dê sonolência, o álcool fragmenta o sono REM e reduz a qualidade geral. Você pode "dormir" mas não descansa.</SleepTip>
                  <SleepTip icon={Droplets} title="Hidratação">Evite beber muita água antes de dormir para não acordar para ir ao banheiro. Hidrate-se bem durante o dia.</SleepTip>
                  <SleepTip icon={Zap} title="Sono ruim engorda">Dormir menos de 6h aumenta a grelina (fome) e reduz a leptina (saciedade), levando a excessos alimentares no dia seguinte.</SleepTip>
                </AccordionContent>
              </AccordionItem>

              {/* 4 — Sono e Exercício */}
              <AccordionItem value="exercicio" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><Dumbbell className="h-4 w-4 text-orange-400" /> Sono e Exercício Físico</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={Dumbbell} title="Exercício melhora o sono">Atividade física regular aumenta o tempo de sono profundo (N3) e reduz o tempo para pegar no sono.</SleepTip>
                  <SleepTip icon={Clock} title="Melhor horário">Exercícios de manhã ou à tarde são ideais. Treinos intensos até 2-3h antes de dormir podem dificultar o sono por elevar cortisol e adrenalina.</SleepTip>
                  <SleepTip icon={PersonStanding} title="Exceção">Yoga, alongamento e caminhada leve à noite podem até ajudar a relaxar.</SleepTip>
                  <SleepTip icon={AlertTriangle} title="Overtraining">Treinar demais sem descanso adequado causa insônia, irritabilidade e queda de desempenho. O sono é quando o músculo cresce!</SleepTip>
                  <SleepTip icon={BatteryCharging} title="Recuperação">Durante o sono profundo, o corpo libera GH e testosterona — essenciais para recuperação muscular e queima de gordura.</SleepTip>
                </AccordionContent>
              </AccordionItem>

              {/* 5 — Sinais de Alerta */}
              <AccordionItem value="alerta" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-400" /> Sinais de Alerta</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={Wind} title="Apneia do sono">Roncos altos, pausas na respiração e sonolência diurna excessiva. Afeta ~30% dos adultos e aumenta risco cardiovascular.</SleepTip>
                  <SleepTip icon={RefreshCw} title="Insônia crônica">Dificuldade para dormir ou manter o sono por mais de 3 noites/semana durante 3+ meses. Procure ajuda médica.</SleepTip>
                  <SleepTip icon={Frown} title="Sonolência excessiva">Se você dorme 7-8h e ainda se sente exausto, pode haver um distúrbio subjacente.</SleepTip>
                  <SleepTip icon={Footprints} title="Pernas inquietas">Sensação de formigamento ou necessidade de mover as pernas ao deitar. Pode ser deficiência de ferro.</SleepTip>
                  <SleepTip icon={Stethoscope} title="Quando procurar um médico">Se problemas de sono persistem por semanas, afetam seu humor, concentração ou desempenho no trabalho.</SleepTip>
                </AccordionContent>
              </AccordionItem>

              {/* 6 — Quanto Tempo Devo Dormir */}
              <AccordionItem value="tempo" className="bg-background/60 backdrop-blur-sm rounded-xl border border-primary/10 px-4 py-1">
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-2">
                  <span className="flex items-center gap-2"><Info className="h-4 w-4 text-blue-400" /> Quanto Tempo Devo Dormir?</span>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed space-y-2 pt-1 pb-3">
                  <SleepTip icon={Baby} title="Bebês (0-1 ano)">12-17 horas</SleepTip>
                  <SleepTip icon={Backpack} title="Crianças (1-13 anos)">9-14 horas</SleepTip>
                  <SleepTip icon={GraduationCap} title="Adolescentes (14-17)">8-10 horas</SleepTip>
                  <SleepTip icon={User} title="Adultos (18-64)">7-9 horas</SleepTip>
                  <SleepTip icon={Glasses} title="Idosos (65+)">7-8 horas</SleepTip>
                  <SleepTip icon={Ban} title="Mito">"Eu consigo funcionar com 5h de sono." Apenas ~1% da população tem o gene DEC2 que permite sono curto sem prejuízos. Para os outros 99%, dormir pouco acumula <strong>débito de sono</strong> que prejudica memória, imunidade e metabolismo.</SleepTip>
                  <SleepTip icon={Repeat} title="Débito de sono">Não dá para "compensar" no fim de semana. A melhor estratégia é manter consistência ao longo da semana.</SleepTip>
                </AccordionContent>
              </AccordionItem>

            </Accordion>
          </CardContent>
        </Card>
      </div>

      {/* Registration Drawer */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent className="w-[calc(100%-2rem)] max-w-md mx-auto rounded-2xl bg-popover backdrop-blur-md border-2 border-primary shadow-xl">
          <DrawerHeader>
            <DrawerTitle className="text-center text-foreground">Registrar Sono</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Bedtime */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Horário que dormiu</p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <WheelPicker
                    value={bedHour}
                    onChange={setBedHour}
                    options={HOURS}
                  />
                </div>
                <span className="flex items-center text-base font-semibold text-foreground">:</span>
                <div className="flex-1">
                  <WheelPicker
                    value={bedMinute}
                    onChange={setBedMinute}
                    options={MINUTES}
                  />
                </div>
              </div>
            </div>

            {/* Wake time */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Horário que acordou</p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <WheelPicker
                    value={wakeHour}
                    onChange={setWakeHour}
                    options={HOURS}
                  />
                </div>
                <span className="flex items-center text-base font-semibold text-foreground">:</span>
                <div className="flex-1">
                  <WheelPicker
                    value={wakeMinute}
                    onChange={setWakeMinute}
                    options={MINUTES}
                  />
                </div>
              </div>
            </div>

            {/* Quality */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Qualidade do sono</p>
              <div className="flex items-center gap-2 justify-center">
                {Array.from({ length: 5 }, (_, i) => (
                  <button key={i} onClick={() => setQuality(i + 1)}>
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        i < quality ? 'text-yellow-400 fill-yellow-400' : 'text-muted'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground text-center mt-1">{QUALITY_LABELS[quality]}</p>
            </div>

            {/* Tags */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Tags (opcional)</p>
              <div className="flex flex-wrap gap-2">
                {TAG_OPTIONS.map(tag => (
                  <button
                    key={tag.value}
                    onClick={() =>
                      setSelectedTags(prev =>
                        prev.includes(tag.value)
                          ? prev.filter(t => t !== tag.value)
                          : [...prev, tag.value]
                      )
                    }
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      selectedTags.includes(tag.value)
                        ? 'bg-primary text-white border-primary'
                        : 'bg-background text-foreground border-border'
                    }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DrawerFooter className="flex-row gap-2">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setIsDrawerOpen(false)}
            >
              Cancelar
            </Button>
            <Button className="flex-1 rounded-xl" onClick={handleSave}>
              Salvar
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default Sleep;
