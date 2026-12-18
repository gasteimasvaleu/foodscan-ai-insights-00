import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Assessment { assessment_date: string; weight: number; body_fat_percentage: number; lean_mass: number; fat_mass: number; }

export const PhysicalEvolutionChart = () => {
  const [data, setData] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { loadAssessments(); }, []);
  const loadAssessments = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return;
      const { data: assessments, error } = await supabase.from('physical_assessments').select('assessment_date, weight, body_fat_percentage, lean_mass, fat_mass').eq('user_id', user.user.id).order('assessment_date', { ascending: true }).limit(10);
      if (error) throw error;
      setData(assessments || []);
    } catch (error) { console.error('Error loading assessments:', error); } finally { setLoading(false); }
  };

  if (loading) return <Card className="mb-3 rounded-3xl border-border/60 shadow-bento"><CardHeader className="p-4"><CardTitle className="text-[13px] font-normal text-primary">Evolução física</CardTitle><CardDescription className="text-xs">Carregando dados...</CardDescription></CardHeader></Card>;
  if (data.length === 0) return <Card className="mb-3 rounded-3xl border-border/60 shadow-bento"><CardHeader className="p-4"><CardTitle className="text-[13px] font-normal text-primary">Evolução física</CardTitle><CardDescription className="text-xs">Nenhuma avaliação registrada ainda</CardDescription></CardHeader></Card>;

  const chartData = data.map(item => ({ date: format(new Date(item.assessment_date), 'dd/MM', { locale: ptBR }), 'Peso (kg)': item.weight, 'Gordura (%)': item.body_fat_percentage, 'Massa magra (kg)': item.lean_mass, 'Massa gorda (kg)': item.fat_mass }));
  return (
    <Card className="mb-3 rounded-3xl border-border/60 bg-card shadow-bento">
      <CardHeader className="p-4 pb-0"><CardTitle className="text-[13px] font-normal text-primary">Evolução física</CardTitle><CardDescription className="text-xs">Acompanhe sua evolução ao longo do tempo</CardDescription></CardHeader>
      <CardContent className="px-2 pb-3 pt-3"><ResponsiveContainer width="100%" height={240}><LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" className="stroke-muted" /><XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} /><YAxis width={32} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: 12 }} /><Legend wrapperStyle={{ fontSize: 11 }} /><Line type="monotone" dataKey="Peso (kg)" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="Gordura (%)" stroke="hsl(var(--metric-fasting))" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="Massa magra (kg)" stroke="hsl(var(--metric-water))" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="Massa gorda (kg)" stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></CardContent>
    </Card>
  );
};
