import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHealthKit } from '@/hooks/useHealthKit';
import { BentoAction, BentoCard, BentoSupport, BentoValue } from './BentoCard';
import { BentoProgress } from './BentoProgress';

const STEP_GOAL = 10000;

export const StepsSummaryCard = () => {
  const navigate = useNavigate();
  const { isSupported, isConnected, dailySteps, isLoading, refreshData } = useHealthKit();
  const connected = isSupported && isConnected;

  useEffect(() => {
    if (connected) refreshData();
  }, [connected, refreshData]);

  const percentage = connected ? Math.min((dailySteps / STEP_GOAL) * 100, 100) : 0;
  const open = () => navigate('/apple-health');

  return (
    <BentoCard
      tone="lime"
      title="Passos"
      aside={connected ? `${Math.round(percentage)}%` : undefined}
      onClick={open}
      aria-label="Abrir dados de saúde"
      footer={
        <BentoAction onClick={(e) => { e.stopPropagation(); open(); }}>
          {connected ? 'Ver atividade' : 'Conectar saúde'}
        </BentoAction>
      }
    >
      <BentoValue>{connected ? (isLoading ? '…' : dailySteps.toLocaleString('pt-BR')) : '—'}</BentoValue>
      <BentoSupport>{connected ? `de ${STEP_GOAL.toLocaleString('pt-BR')} passos` : 'Não conectado'}</BentoSupport>
      <BentoProgress value={percentage} label="Passos do dia" accent="volt" />
    </BentoCard>
  );
};
