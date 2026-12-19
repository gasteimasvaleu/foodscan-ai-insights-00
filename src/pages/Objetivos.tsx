import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Target } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import { BentoProgress } from '@/components/home/BentoProgress';
import { useAuth } from '@/hooks/useAuth';
import { useObjectives } from '@/hooks/useObjectives';
import { ObjectiveCard } from '@/components/ObjectiveCard';
import { AddObjectiveModal } from '@/components/AddObjectiveModal';
import { AuthCard } from '@/components/AuthCard';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { WhatsAppNotice } from '@/components/WhatsAppNotice';

const Objetivos = () => {
  const { user, loading: authLoading } = useAuth();
  const { progress, loading, addObjective, removeObjective, objectives } = useObjectives();
  const [modalOpen, setModalOpen] = useState(false);

  if (authLoading) return null;
  if (!user) return <AuthCard />;

  const completedCount = progress.filter(p => p.isWithinGoal).length;
  const totalCount = progress.length;
  const completion = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleRemove = async (id: string) => {
    await removeObjective(id);
    toast({ title: 'Objetivo removido' });
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Meus Objetivos" icon="objetivos" />
        <WhatsAppNotice userId={user.id} />

        {totalCount > 0 && (
          <AppSection title="Progresso semanal" tone="dark">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xl font-semibold leading-8 text-bento-on">{completedCount}<span className="text-base text-bento-on/50">/{totalCount}</span></p>
                <p className="mt-1 text-xs text-bento-on/60">objetivos dentro da meta</p>
              </div>
              <span className="text-sm text-bento-on/70">{completion}%</span>
            </div>
            <BentoProgress value={completion} label="Progresso semanal dos objetivos" />
          </AppSection>
        )}

        <Button onClick={() => setModalOpen(true)} className="h-10 w-full rounded-full text-sm">
          <Plus className="h-4 w-4" />
          Adicionar objetivo
        </Button>

        {loading ? (
          <div className="rounded-3xl border border-border/60 bg-card py-8 text-center text-sm text-muted-foreground shadow-bento">Carregando...</div>
        ) : progress.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl border border-border/60 bg-card px-4 py-8 text-center shadow-bento">
            <Target className="mx-auto h-7 w-7 text-primary/40" />
            <p className="mt-3 text-sm text-foreground">Nenhum objetivo configurado</p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-muted-foreground">Adicione um objetivo para acompanhar seu progresso durante a semana.</p>
          </motion.div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence>
              {progress.map(p => <ObjectiveCard key={p.objective.id} data={p} onRemove={handleRemove} />)}
            </AnimatePresence>
          </div>
        )}
      </main>

      <AddObjectiveModal open={modalOpen} onOpenChange={setModalOpen} onAdd={addObjective} existingKeys={objectives.map(o => o.objective_key)} />
    </div>
  );
};

export default Objetivos;
