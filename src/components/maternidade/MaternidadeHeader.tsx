import { Baby } from 'lucide-react';

export const MaternidadeHeader = () => {
  return (
    <div className="mb-2 animate-fade-in">
      <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
          <Baby className="size-[18px]" />
        </div>
        <h1 className="text-lg font-semibold text-foreground">Maternidade</h1>
      </div>
    </div>
  );
};
