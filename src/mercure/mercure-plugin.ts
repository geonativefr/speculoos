import { inject } from 'vue';
import type { App } from 'vue';
import { Mercure } from './index.js';
import type { MercureOptions } from './index.js';

export type MercurePlugin = Mercure & {install(app: App): void};

export const createMercure = (hub: string, options?: MercureOptions): MercurePlugin => {
  const mercure = new Mercure(hub, options);
  return Object.assign(mercure, {
    install(app: App) {
      app.provide('mercure', mercure);
    },
  });
};

export const useMercure = (): Mercure => inject('mercure') as Mercure;
