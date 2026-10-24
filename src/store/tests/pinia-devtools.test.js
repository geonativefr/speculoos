/*
 * The Pinia DevTools on the facade, through the real @vue/devtools-kit (the layer the extension reads; the extension's
 * own display is not checked here). Pinia turns its DevTools off when NODE_ENV is « test »: the modules are required
 * once NODE_ENV says « development ». The kit only runs the plugins once a client turns its « high performance mode »
 * off, and only forwards the events of a timeline layer the client enabled: both done by hand, as a client would.
 */
process.env.NODE_ENV = 'development';
const { createApp, nextTick } = require('vue');
const kit = require('@vue/devtools-kit');
kit.devtools.init();
const { createPinia } = require('pinia');
const { createStore } = require('../index.js');
const { HydraPlugin } = require('../../hydra/hydra-plugin.js');

const timeline = [];
kit.devtoolsContext.hooks.hook(kit.DevToolsMessagingHookKeys.SEND_TIMELINE_EVENT_TO_CLIENT, (event) => {
  if ('pinia:mutations' === event.layerId) {
    timeline.push(`${event.event.data.store._custom.display} ${event.event.title}`.replace(/"/g, ''));
  }
});

const api = {
  get: async (iri) => ({data: {'@id': iri, '@type': 'Foo', name: 'fetched'}}),
};

const pluginLikeTheApplications = {
  async install(store) {
    store.state.auth = {user: null};
    store.auth = {
      login: async (user) => (store.state.auth.user = user),
      isGranted: () => true,
    };
    store.date = (value) => `${value}`;
  },
};

// What the applications call on every render: kept out of the timeline
const trackActions = (path) => !['endpoint', 'factory', 'getItemsByType', 'date', 'auth.isGranted'].includes(path);

async function storeFor(name, pinia) {
  const store = await createStore({name, pinia, trackActions});
  await store.use(new HydraPlugin(api));
  await store.use(pluginLikeTheApplications);
  return store;
}

let early;
let late;
beforeAll(async () => {
  const pinia = createPinia();
  // As the applications' main.js do today: the store before the application
  early = await storeFor('early', pinia);
  const app = createApp({render: () => null});
  app.use(pinia);
  // As main.js would have to do it: Pinia installed first
  late = await storeFor('late', pinia);
  app.use(early);
  app.use(late);
  app.mount(document.createElement('div'));
  await nextTick();
  kit.toggleHighPerfMode(false);
  await new Promise((resolve) => setTimeout(resolve));
  kit.updateTimelineLayersState({'dev.esm.pinia': true});
});

it('shows both stores and their state in the Pinia inspector', async () => {
  const tree = await kit.devtools.api.getInspectorTree({inspectorId: 'pinia', filter: ''});
  expect(tree.map(({id}) => id)).toEqual(['_root', 'early', 'late']);
  early.storeItem({'@id': '/api/foos/1', name: 'foo'});
  const state = await kit.devtools.api.getInspectorState({inspectorId: 'pinia', nodeId: 'early'});
  expect(state.state.map(({key}) => key)).toEqual(['items', 'endpoints', 'classmap', 'auth']);
});

it('puts on the timeline the actions and mutations of the store created after Pinia only, without the readers', async () => {
  timeline.length = 0;
  for (const store of [early, late]) {
    store.storeItem({'@id': '/api/foos/2', name: 'foo'});
    await store.auth.login('alice');
    store.auth.isGranted('X');
    store.date('2026-10-24');
    store.endpoint('Foo');
  }
  await new Promise((resolve) => setTimeout(resolve));
  expect(timeline).toEqual([
    'late 🛫 storeItem',
    'late mutation',
    'late 🛬 storeItem',
    'late 🛫 auth.login',
    'late mutation',
    'late 🛬 auth.login',
  ]);
});
