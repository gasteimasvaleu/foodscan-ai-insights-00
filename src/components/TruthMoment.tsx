
import React from 'react';
import { Star, Trophy, Zap, Frown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TruthMomentProps {
  score: number;
  feedback: string;
  isLoading: boolean;
}

export const TruthMoment: React.FC<TruthMomentProps> = ({ score, feedback, isLoading }) => {
  const getScoreIcon = () => {
    if (score >= 8) return <Trophy className="w-6 h-6 text-yellow-400" />;
    if (score >= 6) return <Star className="w-6 h-6 text-blue-400" />;
    if (score >= 4) return <Zap className="w-6 h-6 text-orange-400" />;
    return <Frown className="w-6 h-6 text-red-400" />;
  };

  const getScoreColor = () => {
    if (score >= 8) return 'text-yellow-300 bg-yellow-500/15';
    if (score >= 6) return 'text-blue-300 bg-blue-500/15';
    if (score >= 4) return 'text-orange-300 bg-orange-500/15';
    return 'text-red-300 bg-red-500/15';
  };

  const getTitle = () => {
    if (score >= 9) return '🏆 LENDÁRIO!';
    if (score >= 7) return '💪 FORTE DEMAIS!';
    if (score >= 5) return '⚠️ TEM POTENCIAL!';
    if (score >= 3) return '😤 ACORDA, CAMPEÃO!';
    return '🚨 CÓDIGO VERMELHO!';
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-3xl p-4 mt-4">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Analisando seu desempenho... 🤔</p>
        </div>
      </div>
    );
  }

  if (!feedback) return null;

  return (
    <div className="glass-panel rounded-3xl p-4 mt-4 animate-scale-in">
      <div className="text-center mb-4 animate-fade-in">
        <div className="flex justify-center mb-4 transform transition-transform duration-300 hover:scale-110">
          {getScoreIcon()}
        </div>
        <h3 className="text-base font-semibold text-foreground mb-3">{getTitle()}</h3>
        <div className={`inline-flex items-center px-6 py-3 rounded-full ${getScoreColor()} shadow-lg transform transition-transform duration-200 hover:scale-105`}>
          <span className="text-2xl font-semibold">Nota: {score}/10</span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-white/[0.06] to-white/[0.06] rounded-2xl p-4 shadow-inner">
        <div className="prose prose-gray max-w-none">
          <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base font-medium">
            {feedback}
          </p>
        </div>
      </div>
    </div>
  );
};
