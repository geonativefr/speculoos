import { readonly, inject } from 'vue';
import { createPinia, defineStore } from 'pinia';

// The store's own members: never turned into Pinia actions
const RESERVED = ['name', 'state', 'use', 'reconciliate', 'install'];

// Hydra's pure readers, called on every render: tracked, they would flood $onAction and the DevTools timeline
export const UNTRACKED = ['endpoint', 'factory', 'getItemsByType'];

// A Pinia store a plugin hangs on the store (store.auth = useAuthStore()) already reports its own actions
const isPlainObject = (value) => null != value && 'object' === typeof value && !('$id' in value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));

/*
 * The state lives in Pinia (pinia.state.value[name]), so the Pinia DevTools see it. The functions the plugins graft on
 * the store, on the store itself or one level down (store.auth.login), are registered as Pinia actions once their
 * plugin is installed: $onAction, and the DevTools timeline, see their calls. trackActions picks them: true (all but
 * UNTRACKED), false (none), or a function of the dotted path ('auth.isGranted') that answers true for those to track.
 */
export const createStore = async ({state = {}, methods = {}, name = 'store', pinia, trackActions = true} = {}) => {
  const tracks = 'function' === typeof trackActions ? trackActions : (path) => trackActions && !UNTRACKED.includes(path);
  const ownsPinia = null == pinia;
  pinia = pinia ?? createPinia();
  if (undefined !== pinia.state.value[name]) {
    throw new Error(`A store named "${name}" already exists in this Pinia instance.`);
  }
  // A setup store keeps the initial state it finds in pinia.state, as on SSR hydration
  pinia.state.value[name] = state;

  let action;
  const useDefinition = defineStore(name, (helpers) => {
    action = helpers.action;
    return Object.keys(methods).reduce(function(resolvedMethods, name) {
      const func = methods[name];
      resolvedMethods[name] = function () {
        return func(state, ...arguments);
      };
      return resolvedMethods;
    }, {});
  });
  const piniaStore = useDefinition(pinia);
  state = piniaStore.$state;
  const plugins = [];
  const tracked = new WeakSet();

  const track = (owner, key, path) => {
    const fn = owner[key];
    if ('function' !== typeof fn || tracked.has(fn) || !tracks(path)) {
      return;
    }
    const wrapped = action(fn.bind(owner), path);
    tracked.add(wrapped);
    owner[key] = wrapped;
  };

  const trackPluginFunctions = (store) => {
    if (false === trackActions) {
      return;
    }
    for (const key of Object.keys(store)) {
      if (RESERVED.includes(key)) {
        continue;
      }
      if (isPlainObject(store[key])) {
        for (const subKey of Object.keys(store[key])) {
          track(store[key], subKey, `${key}.${subKey}`);
        }
        continue;
      }
      track(store, key, key);
    }
  };

  const store = {
    name,
    state,
    ...Object.keys(methods).reduce(function(resolvedMethods, name) {
      resolvedMethods[name] = function () {
        return piniaStore[name](...arguments);
      };
      tracked.add(resolvedMethods[name]);
      return resolvedMethods;
    }, {}),
    async use(plugin) {
      plugins.push(plugin);
      await plugin.install(this);
      trackPluginFunctions(this);
      return this;
    },
    async reconciliate(sequentially = false) {
      const reconcilablePlugins = plugins.filter(({reconciliate}) => 'function' === typeof reconciliate);
      if (false === sequentially) {
        return Promise.all(reconcilablePlugins.map(plugin => plugin.reconciliate(this)));
      }
      for (const plugin of reconcilablePlugins) {
        await plugin.reconciliate(this);
      }
    },
  };
  store.reconciliate = action(store.reconciliate.bind(store), 'reconciliate');

  // Pinia stays out of the store's enumerable members: clone(), which useFilters().clear() runs on an ItemFilter, copies those
  Object.defineProperty(store, 'pinia', {value: piniaStore, enumerable: false});

  store.install = app => {
    if (ownsPinia) {
      app.use(pinia);
    }
    app.provide(name, {...store, state: readonly(state)});
  };

  return store;
};

export const useStore = (name = 'store') => inject(name);
