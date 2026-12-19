import { Capacitor, registerPlugin } from '@capacitor/core';

export interface SharedDataPlugin {
  saveWidgetData(data: {
    caloriesTarget: number;
    caloriesConsumed: number;
    caloriesRemaining: number;
    proteinsTarget: number;
    proteinsConsumed: number;
    carbsTarget: number;
    carbsConsumed: number;
    fatsTarget: number;
    fatsConsumed: number;
    mealsCount: number;
    hydrationMl: number;
    hydrationTarget: number;
    lastUpdate: string;
  }): Promise<{ success: boolean }>;
  clearWidgetData(): Promise<{ success: boolean }>;
  /** Só Android: abre a janela que coloca o widget na tela inicial. */
  pinWidget(): Promise<{ success: boolean }>;
}

const SharedData = registerPlugin<SharedDataPlugin>('SharedData');

/** iPhone sempre; Android só nas versões do app que já têm o widget. */
export const widgetAvailable = () =>
  Capacitor.getPlatform() === 'ios' ||
  (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('SharedData'));

export default SharedData;
