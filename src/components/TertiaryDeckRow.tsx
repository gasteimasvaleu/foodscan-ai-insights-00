import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const TertiaryDeckRow: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-2.5 items-stretch">
      {/* Card esquerdo: Desafio 14 Dias (16:9) */}
      <button
        onClick={() => navigate('/desafio-14-dias')}
        className="relative rounded-[28px] overflow-hidden shadow-bento active:scale-[0.98] transition-all text-left"
        aria-label="Desafio 14 Dias"
      >
        <img
          src="https://zyhmwcsfifdepqnnrguo.supabase.co/storage/v1/object/public/criativos/image_1778754615806_99ffb4e5.png"
          alt="Desafio 14 Dias"
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
        <div className="invisible aspect-[5/4]" />
        <div className="liquid-glass absolute inset-x-2 bottom-2 flex rounded-[20px] px-3 py-2 items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-white/70">
              Novidade
            </p>
            <p className="truncate text-sm font-medium text-white">
              Desafio 14 Dias
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-white flex-shrink-0" />
        </div>
      </button>

      {/* Card direito: Conquistas */}
      <button
        onClick={() => navigate('/conquistas')}
        className="relative rounded-[28px] overflow-hidden shadow-bento active:scale-[0.98] transition-all"
        aria-label="Conquistas"
      >
        <img
          src="https://zyhmwcsfifdepqnnrguo.supabase.co/storage/v1/object/public/criativos/medalha.png"
          alt="Conquistas"
          className="absolute inset-0 w-full h-full object-cover object-top"
          loading="lazy"
        />
        <span className="liquid-glass absolute inset-x-2 bottom-2 truncate rounded-[20px] py-2 text-center text-xs font-medium text-white">
          Conquistas
        </span>
      </button>
    </div>
  );
};
