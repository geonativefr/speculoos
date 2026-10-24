import { computed, createApp, nextTick, ref, toRaw, watch } from 'vue';
import { createPinia } from 'pinia';
import { getInjectedStore } from '../../../vue-tests-setup.js';
import { createStore } from '../index.js';
import { HydraPlugin } from '../../hydra/hydra-plugin.js';
import { clone } from '../../clone/index.js';

const api = {
  get: async (iri) => ({data: {'@id': iri, '@type': 'Foo', name: 'fetched'}}),
};

it('keeps its state in Pinia', async () => {
  const store = await createStore({state: {foo: 'bar'}});
  await store.use(new HydraPlugin(api));
  await store.use({
    async install(store) {
      store.state.auth = {user: null};
    },
  });
  expect(store.pinia.$state).toBe(store.state);
  expect(Object.keys(store.pinia.$state)).toEqual(['foo', 'items', 'endpoints', 'classmap', 'auth']);
});

it('reports the plugin functions to $onAction, with their name and arguments', async () => {
  const store = await createStore();
  await store.use(new HydraPlugin(api));
  await store.use({
    async install(store) {
      store.state.auth = {user: null};
      store.auth = {
        prefix: 'user:',
        // Method syntax: `this` is the object the plugin built
        label(name) {
          return this.prefix + name;
        },
        login: async (user) => (store.state.auth.user = user),
      };
    },
  });
  const calls = [];
  store.pinia.$onAction(({name, args, after}) => after(() => calls.push({name, args})));

  store.storeItem({'@id': '/api/foos/1', name: 'foo'});
  await store.getItem('/api/foos/2');
  await store.auth.login('alice');
  expect(store.auth.label('alice')).toBe('user:alice');
  await store.reconciliate();

  expect(calls.map(({name}) => name)).toEqual([
    'storeItem',
    // getItem calls fetchItem through the plugin, not through the store: one action only
    'getItem',
    'auth.login',
    'auth.label',
    'reconciliate',
  ]);
  expect(calls[2].args).toEqual(['alice']);
});

it('reports the state mutations to $subscribe', async () => {
  const store = await createStore();
  await store.use(new HydraPlugin(api));
  const mutations = [];
  store.pinia.$subscribe(({type, events}) => mutations.push(`${type} ${events.key}`), {flush: 'sync', detached: true});
  store.storeItem({'@id': '/api/foos/1', name: 'foo'});
  expect(mutations).toEqual(['direct /api/foos/1']);
});

it('keeps the refs and computed the plugins put in the state, unwrapped', async () => {
  const store = await createStore();
  await store.use({
    async install(store) {
      const toasts = ref([]);
      store.state.toasts = toasts;
      store.state.toastCount = computed(() => store.state.toasts.length);
      store.toasts = {add: (toast) => store.state.toasts.unshift(toast)};
    },
  });
  const injected = await getInjectedStore(store);
  injected.toasts.add({id: 1});
  expect(injected.state.toasts).toEqual([{id: 1}]);
  expect(injected.state.toastCount).toBe(1);
});

it('runs the watchers the plugins set on the state', async () => {
  const store = await createStore();
  const seen = [];
  await store.use({
    async install(store) {
      store.state.auth = {currentAccount: null};
      watch(() => store.state.auth.currentAccount, (account) => seen.push(account), {flush: 'sync'});
      store.auth = {setCurrentAccount: (account) => (store.state.auth.currentAccount = account)};
    },
  });
  store.auth.setCurrentAccount('/api/accounts/1');
  expect(seen).toEqual(['/api/accounts/1']);
});

it('lets a plugin replace the item cache, as on an account switch', async () => {
  const store = await createStore();
  await store.use(new HydraPlugin(api));
  store.storeItem({'@id': '/api/foos/1', name: 'foo'});
  store.state.items = [store.state.items['/api/foos/1']];
  expect(store.state.items).toHaveLength(1);
  expect(Object.keys(store.pinia.$state.items)).toEqual(['0']);
});

it('gives destructured methods that work', async () => {
  const store = await getInjectedStore(await (await createStore()).use(new HydraPlugin(api)));
  const {getItem, storeItem} = store;
  storeItem({'@id': '/api/foos/1', name: 'foo'});
  expect((await getItem('/api/foos/1')).name).toBe('foo');
});

it('serves the same item under two proxies, as before (D24)', async () => {
  const store = await createStore();
  await store.use(new HydraPlugin(api));
  const injected = await getInjectedStore(store);
  const item = await store.getItem('/api/foos/1');
  expect(injected.state.items['/api/foos/1']).not.toBe(item);
  expect(toRaw(injected.state.items['/api/foos/1'])).toBe(toRaw(item));
});

it('keeps Pinia out of what clone() copies', async () => {
  const store = await createStore();
  await store.use(new HydraPlugin(api));
  const injected = await getInjectedStore(store);
  expect(Object.keys(injected)).not.toContain('pinia');
  const cloned = clone(injected);
  expect(Object.keys(cloned).sort()).toEqual(Object.keys(injected).sort());
});

it('misses the Pinia plugins of an application it was created before', async () => {
  const seen = [];
  const piniaPlugin = ({store}) => seen.push(store.$id);

  // A store created before the application is installed, as the applications' main.js do, gets no Pinia plugin
  const pinia = createPinia();
  pinia.use(piniaPlugin);
  const early = await createStore({name: 'early', pinia});
  const app = createApp({render: () => null});
  app.use(pinia);
  const late = await createStore({name: 'late', pinia});
  app.use(early);
  app.use(late);
  await nextTick();

  expect(seen).toEqual(['late']);
});

it('refuses a second store of the same name in one Pinia', async () => {
  const pinia = createPinia();
  await createStore({pinia});
  await expect(createStore({pinia})).rejects.toThrow('A store named "store" already exists');
});

it('leaves the pure readers out of the actions, by default or by a filter', async () => {
  const names = async (trackActions) => {
    const store = await createStore({trackActions});
    await store.use(new HydraPlugin(api));
    await store.use({
      async install(store) {
        store.date = (value) => `${value}`;
        store.auth = {isGranted: () => true, login: async () => null};
      },
    });
    const calls = [];
    store.pinia.$onAction(({name}) => calls.push(name));
    store.endpoint('Foo');
    store.factory({'@id': '/api/foos/1'});
    store.date('2026-10-24');
    store.auth.isGranted('X');
    await store.auth.login();
    return calls;
  };
  expect(await names(true)).toEqual(['date', 'auth.isGranted', 'auth.login']);
  expect(await names((path) => !['date', 'auth.isGranted'].includes(path))).toEqual(['endpoint', 'factory', 'auth.login']);
  expect(await names(false)).toEqual([]);
});
