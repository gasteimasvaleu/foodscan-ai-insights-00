import { PageIcon } from '@/components/PageIcon';

export const MaternidadeHeader = () => {
  return (
    <div className="mb-2 animate-fade-in">
      <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
        <PageIcon name="maternidade" />
        <h1 className="text-lg font-semibold text-foreground">Maternidade</h1>
      </div>
    </div>
  );
};
