import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const doneKey = (uid: string) => `firstStepsDone:${uid}`;

export const FirstStepsCard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [steps, setSteps] = useState<boolean[] | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (localStorage.getItem(doneKey(user.id))) { setHidden(true); return; }
    let cancelled = false;
    (async () => {
      const [goal, meal, profile] = await Promise.all([
        supabase.from('daily_goals').select('id').eq('user_id', user.id).limit(1),
        supabase.from('meal_records').select('id').eq('user_id', user.id).limit(1),
        supabase.from('profiles').select('name, avatar_url').eq('id', user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      const s = [
        (goal.data?.length ?? 0) > 0,
        (meal.data?.length ?? 0) > 0,
        !!(profile.data?.name?.trim() && profile.data?.avatar_url),
      ];
      if (s.every(Boolean)) {
        localStorage.setItem(doneKey(user.id), '1');
        setHidden(true);
        return;
      }
      setSteps(s);
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!user || hidden || !steps) return null;

  const items = [
    { label: 'Definir seu objetivo diário', to: '/controle-diario' },
    { label: 'Escanear sua 1ª refeição com IA', to: '/foodscan' },
    { label: 'Completar seu perfil (nome e foto)', to: '/profile' },
  ];
  const count = steps.filter(Boolean).length;
  const pct = Math.round((count / items.length) * 100);

  return (
    <div className="bg-[#FFD1E7] rounded-3xl border border-white/20 shadow-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base text-foreground">Primeiros passos</h3>
        <span className="text-xs text-foreground/70">{count} de {items.length}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/60 overflow-hidden mb-3">
        <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={it.to}>
            <button
              onClick={() => !steps[i] && navigate(it.to)}
              disabled={steps[i]}
              className="w-full flex items-center gap-3 rounded-2xl bg-white/60 px-3 py-2.5 text-left"
            >
              <span className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${steps[i] ? 'bg-primary text-primary-foreground' : 'border-2 border-primary/40'}`}>
                {steps[i] && <Check className="h-4 w-4" />}
              </span>
              <span className={`flex-1 text-sm ${steps[i] ? 'line-through text-foreground/50' : 'text-foreground'}`}>{it.label}</span>
              {!steps[i] && <ChevronRight className="h-4 w-4 text-primary" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
