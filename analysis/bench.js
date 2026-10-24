/*
 * Micro-benchmark of the store, base (1.14, reactive store) against proto (Pinia-backed facade).
 * usage: node --expose-gc bench.js <base|proto> <items> [--subscribe]
 * --subscribe adds what the Pinia DevTools plugin adds in development: a deep, synchronous $subscribe.
 * Prints one JSON line of median timings (ms) over RUNS runs, and the retained heap after storing the items.
 */
import { createApp, effectScope, computed } from 'vue';

const [variant, itemsArg] = process.argv.slice(2);
const subscribe = process.argv.includes('--subscribe');
const untracked = process.argv.includes('--untracked');
const N = Number(itemsArg ?? 10000);
const RUNS = Number(process.env.RUNS ?? 7);

const { createStore } = await import(`./${variant}/src/store/index.js`);
const { HydraPlugin } = await import(`./${variant}/src/hydra/hydra-plugin.js`);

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

async function makeStore() {
  const store = await createStore(untracked ? {trackActions: false} : {});
  const plugin = new HydraPlugin(api, {classmap: {Foo}});
  await store.use(plugin);
  if (subscribe) {
    store.pinia.$subscribe(() => {}, {flush: 'sync', detached: true});
  }
  const app = createApp({render: () => null});
  let injected;
  app.provide = new Proxy(app.provide, {
    apply(target, self, args) {
      injected = args[1];
      return Reflect.apply(target, self, args);
    },
  });
  app.use(store);
  return {store, plugin, injected};
}

const now = () => performance.now();
const median = (values) => values.slice().sort((a, b) => a - b)[Math.floor(values.length / 2)];

const results = {insert: [], update: [], getItem: [], readState: [], computedByType: []};
let heap;

for (let run = 0; run < RUNS; run++) {
  global.gc();
  const before = process.memoryUsage().heapUsed;
  const {store, plugin, injected} = await makeStore();

  let t = now();
  for (let i = 0; i < N; i++) {
    store.storeItem(plugin.factory(payload(i)));
  }
  results.insert.push(now() - t);

  global.gc();
  if (0 === run) {
    heap = process.memoryUsage().heapUsed - before;
  }

  t = now();
  for (let i = 0; i < N; i++) {
    store.storeItem(payload(i, 1));
  }
  results.update.push(now() - t);

  t = now();
  for (let i = 0; i < N; i++) {
    await store.getItem(`/api/foos/${i}`);
  }
  results.getItem.push(now() - t);

  t = now();
  let total = 0;
  for (const item of Object.values(injected.state.items)) {
    total += item.n + item.label.length + item.address.city.length;
  }
  results.readState.push(now() - t);

  // What the front-office plugins do: a computed over every item of a type, read again after each write
  const scope = effectScope();
  t = now();
  scope.run(() => {
    const all = computed(() => injected.state.items.filter((item) => 'Foo' === item['@type']).length);
    for (let i = 0; i < 20; i++) {
      store.storeItem(plugin.factory(payload(N + i)));
      void all.value;
    }
  });
  results.computedByType.push(now() - t);
  scope.stop();
  if (total < 0) {
    console.log(total);
  }
}

const out = {variant, items: N, subscribe, untracked, env: process.env.NODE_ENV ?? 'development', heapMB: +(heap / 1048576).toFixed(1)};
for (const [key, values] of Object.entries(results)) {
  out[key] = +median(values).toFixed(1);
}
console.log(JSON.stringify(out));
