import React from 'react';
import { Scan, Database, CheckCircle } from 'lucide-react';

export const OpenFoodFactsLoadingState = () => {
  return (
    <div className="glass-panel rounded-3xl p-8 text-center animate-scale-in">
      <div className="space-y-4">
        {/* Animated Icon */}
        <div className="relative">
          <div className="bg-volt/15 rounded-full w-24 h-24 flex items-center justify-center mx-auto animate-pulse-glow">
            <Scan className="w-8 h-8 text-volt animate-pulse" />
          </div>
          <div className="absolute top-0 right-0">
            <Database className="w-5 h-5 text-volt animate-bounce" />
          </div>
        </div>

        {/* Loading Text */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-foreground">
            Consultando Open Food Facts...
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Buscando informações nutricionais na maior base de dados 
            de produtos alimentares do mundo.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="space-y-4">
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Decodificando código de barras</span>
            </div>
          </div>
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Consultando base Open Food Facts</span>
            </div>
          </div>
          <div className="flex justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-white/20 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Processando dados nutricionais</span>
            </div>
          </div>
        </div>

        {/* Loading Bar */}
        <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full animate-pulse w-2/3"></div>
        </div>

        {/* Open Food Facts Badge */}
        <div className="bg-volt/15 border border-volt/30 rounded-lg p-4">
          <div className="flex items-center justify-center space-x-2">
            <CheckCircle className="w-5 h-5 text-volt" />
            <span className="text-sm font-medium text-volt">
              Dados verificados pela comunidade Open Food Facts
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};