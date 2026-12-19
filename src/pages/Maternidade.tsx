import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { MaternidadeHeader } from '@/components/maternidade/MaternidadeHeader';
import { SectionPicker } from '@/components/maternidade/SectionPicker';
import { GestacaoPanel } from '@/components/maternidade/gestacao/GestacaoPanel';
import { PospartoPanel } from '@/components/maternidade/posparto/PospartoPanel';
import { TentantesPanel } from '@/components/maternidade/tentantes/TentantesPanel';
import { BebePanel } from '@/components/maternidade/bebe/BebePanel';

const TABS = [
  { id: 'tentantes', label: 'Tentantes' },
  { id: 'gestacao', label: 'Gestação' },
  { id: 'posparto', label: 'Pós-parto' },
  { id: 'bebe', label: 'Bebê' },
];

const Maternidade = () => {
  const { user, authReady } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('gestacao');

  useEffect(() => {
    if (authReady && !user) navigate('/auth');
  }, [authReady, user, navigate]);

  if (!authReady || !user) return null;

  return (
    <div className="min-h-screen bg-background/80 backdrop-blur-xl pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
      <Navbar />

      <main className="px-[13px] pb-4 max-w-4xl mx-auto space-y-3">
        <MaternidadeHeader />
        <SectionPicker options={TABS} value={tab} onChange={setTab} />

        {tab === 'tentantes' && <TentantesPanel />}
        {tab === 'gestacao' && <GestacaoPanel />}
        {tab === 'posparto' && <PospartoPanel />}
        {tab === 'bebe' && <BebePanel />}
      </main>
    </div>
  );
};

export default Maternidade;
