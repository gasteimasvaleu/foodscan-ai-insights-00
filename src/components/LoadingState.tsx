
import React from 'react';
import { Brain, Sparkles } from 'lucide-react';

export const LoadingState = () => {
  return (
    <div className="glass-panel rounded-3xl p-8 text-center animate-scale-in">
      <div className="space-y-4">
        {/* Animated Icon */}
        <div className="relative">
          <div className="bg-primary/15 rounded-full w-24 h-24 flex items-center justify-center mx-auto animate-pulse-glow">
            <Brain className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <div className="absolute top-0 right-0">
            <Sparkles className="w-5 h-5 text-primary-500 animate-bounce" />
          </div>
        </div>

        {/* Loading Text */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-foreground">
            Analisando seu prato...
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Segura aí, Chef! Nossa IA está identificando os alimentos e 
            buscando informações nutricionais detalhadas.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="space-y-4">
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Processando imagem</span>
            </div>
          </div>
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-primary-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Identificando alimentos</span>
            </div>
          </div>
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-white/20 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Buscando dados nutricionais</span>
            </div>
          </div>
        </div>

        {/* Loading Bar */}
        <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
          <div className="bg-gradient-to-r from-primary-500 to-success-500 h-2 rounded-full animate-pulse w-2/3"></div>
        </div>
      </div>
    </div>
  );
};
