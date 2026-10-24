/*
 * The store benchmark of bench.js, in Chromium, with the DevTools connected where it matters. Bundled by
 * browser-bench-run.mjs into an IIFE (one for NODE_ENV=development, one for production) that exposes
 * window.runBench(variant, items, {runs, budget}):
 * - base: the 1.14 store (src/store/tests/reactive-store.js);
 * - proto: the Pinia-backed facade, its own Pinia, no DevTools;
 * - proto-devtools: the facade in an application that installs Pinia first, @vue/devtools-kit initialised, its
 *   « high performance mode » off and the Pinia timeline layer on, as a connected DevTools client leaves them;
 * - route: the 1.14 store with the DevTools route of src/store/devtools.js, no DevTools connected;
 * - route-devtools: the same, connected as above, its timeline layer on.
 * The kit must be initialised before the first application: one page per variant.
 */
import { computed, createApp, effectScope, inject, nextTick } from 'vue';
import * as kit from '@vue/devtools-kit';
import { createPinia } from 'pinia';
import { createStore as createBaseStore } from '../src/store/tests/reactive-store.js';
import { createStore as createFacade } from '../src/store/index.js';
import { HydraPlugin } from '../src/hydra/hydra-plugin.js';
import { registerStoreDevtools } from '../src/store/devtools.js';

class Foo {
  get label() {
    return `${this.name} #${this.n}`;
  }
}

const api = {get: async () => { throw new Error('no network in the benchmark'); }};

const payload = (i, version = 0) => ({
  '@id': `/api/foos/${i}`,
  '@type': 'Foo',
  name: `foo ${i}`,
  n: i + version,
  owner: `/api/users/${i % 50}`,
  tags: ['a', 'b'],
  address: {street: 'rue', city: 'Paris'},
});

const tick = () => new Promise((resolve) => setTimeout(resolve));

async function connect(layer) {
  kit.toggleHighPerfMode(false);
  await tick();
  kit.updateTimelineLayersState({[layer]: true});
}

async function makeStore(variant) {
  const connected = variant.endsWith('-devtools');
  let injected;
  const app = createApp({setup: () => void (injected = inject('store')), render: () => null});
  let store;
  if (variant.startsWith('proto')) {
    const pinia = createPinia();
    app.use(pinia);
    store = await createFacade({pinia});
  } else {
    store = await createBaseStore();
  }
  const plugin = new HydraPlugin(api, {classmap: {Foo}});
  await store.use(plugin);
  if (variant.startsWith('route')) {
    registerStoreDevtools(app, store);
  }
  app.use(store);
  app.mount(document.createElement('div'));
  await nextTick();
  if (connected) {
    await connect(variant.startsWith('proto') ? 'dev.esm.pinia' : 'speculoos.store');
  }
  return {store, plugin, injected};
}

const median = (values) => values.slice().sort((a, b) => a - b)[Math.floor(values.length / 2)];

window.runBench = async (variant, items, {runs = 5, budget = Infinity} = {}) => {
  if (variant.endsWith('-devtools')) {
    kit.devtools.init();
  }
  const results = {insert: [], update: [], getItem: [], readState: [], computedByType: []};
  let inserted = items;
  for (let run = 0; run < runs; run++) {
    // The kit registers the plugins of the first application only: one store per page when connected
    if (variant.endsWith('-devtools') && run > 0) {
      break;
    }
    const {store, plugin, injected} = await makeStore(variant);
    let t = performance.now();
    for (let i = 0; i < items; i++) {
      if (0 === i % 100 && performance.now() - t > budget) {
        inserted = i;
        break;
      }
      store.storeItem(plugin.factory(payload(i)));
    }
    results.insert.push(performance.now() - t);
    if (inserted < items) {
      break;
    }

    t = performance.now();
    for (let i = 0; i < items; i++) {
      if (0 === i % 100 && performance.now() - t > budget) {
        break;
      }
      store.storeItem(payload(i, 1));
    }
    results.update.push(performance.now() - t);

    t = performance.now();
    for (let i = 0; i < items; i++) {
      await store.getItem(`/api/foos/${i}`);
    }
    results.getItem.push(performance.now() - t);

    t = performance.now();
    let total = 0;
    for (const item of Object.values(injected.state.items)) {
      total += item.n + item.label.length + item.address.city.length;
    }
    results.readState.push(performance.now() - t);

    const scope = effectScope();
    t = performance.now();
    scope.run(() => {
      const all = computed(() => injected.state.items.filter((item) => 'Foo' === item['@type']).length);
      for (let i = 0; i < 20; i++) {
        store.storeItem(plugin.factory(payload(items + i)));
        void all.value;
      }
    });
    results.computedByType.push(performance.now() - t);
    scope.stop();
    if (total < 0) {
      console.log(total);
    }
  }
  const out = {variant, items, env: process.env.NODE_ENV};
  if (inserted < items) {
    out.insertedWithinBudget = inserted;
  }
  for (const [key, values] of Object.entries(results)) {
    if (values.length) {
      out[key] = +median(values).toFixed(1);
    }
  }
  return out;
};
