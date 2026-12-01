import { Capacitor } from '@capacitor/core';

/** Nome do servico de saude da plataforma atual, para textos da interface. */
export const healthProviderName = (): string =>
  Capacitor.getPlatform() === 'android' ? 'Health Connect' : 'Apple Health';

export const healthDeviceName = (): string =>
  Capacitor.getPlatform() === 'android' ? 'Android' : 'iPhone';
