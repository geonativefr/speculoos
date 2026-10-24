import { createApp, nextTick } from 'vue';
import {
  devtools,
  devtoolsContext,
  DevToolsMessagingHookKeys,
  toggleHighPerfMode,
  updateTimelineLayersState,
} from '@vue/devtools-kit';
import { createStore, useStore } from './reactive-store.js';
import { HydraPlugin } from '../../hydra/hydra-plugin.js';
import { INSPECTOR_ID, registerStoreDevtools, TIMELINE_LAYER_ID } from '../devtools.js';

/*
 * The DevTools route without Pinia, on the 1.14 store, through the real @vue/devtools-kit: the layer the extension
 * reads (the extension's own display is not checked here). The kit only runs the plugins once a client turns its
 * « high performance mode » off, and only forwards the events of a timeline layer the client enabled: done by hand.
 */
devtools.init();

const timeline = [];
devtoolsContext.hooks.hook(DevToolsMessagingHookKeys.SEND_TIMELINE_EVENT_TO_CLIENT, (event) => {
  if (TIMELINE_LAYER_ID === event.layerId) {
    timeline.push(`${event.event.title} ${event.event.subtitle}`);
  }
});

class Foo {}

const api = {
  get: async (iri) => ({data: {'@id': iri, '@type': 'Foo', name: 'fetched'}}),
};

async function mountWithDevtools(options) {
  const store = await createStore();
  await store.use(new HydraPlugin(api, {classmap: {Foo}}));
  await store.use({
    async install(store) {
      store.state.auth = {user: null};
      store.auth = {login: async (user) => (store.state.auth.user = user)};
      store.date = (value) => `${value}`;
    },
  });
  const app = createApp({setup: () => void (injected = useStore()), render: () => null});
  let injected;
  registerStoreDevtools(app, store, options);
  app.use(store);
  app.mount(document.createElement('div'));
  await nextTick();
  toggleHighPerfMode(false);
  // The layer is added, disabled, once the plugin is set up: enable it after that
  await new Promise((resolve) => setTimeout(resolve));
  updateTimelineLayersState({'speculoos.store': true});
  return {store, injected, app};
}

// The kit registers the plugins of the first application only: one application for the file
let mounted;
beforeAll(async () => {
  mounted = await mountWithDevtools({track: (path) => !['date', 'endpoint', 'factory', 'getItemsByType'].includes(path)});
});

it('lists the state in an inspector, the items grouped by type', async () => {
  const {store} = mounted;
  store.storeItem({'@id': '/api/foos/1', '@type': 'Foo', name: 'one'});
  store.storeItem({'@id': '/api/bars/1', '@type': 'Bar', name: 'bar'});

  const tree = await devtools.api.getInspectorTree({inspectorId: INSPECTOR_ID, filter: ''});
  expect(tree.map(({id}) => id)).toEqual(['items', 'endpoints', 'classmap', 'auth']);
  expect(tree[0].tags[0].label).toBe('2');

  const items = await devtools.api.getInspectorState({inspectorId: INSPECTOR_ID, nodeId: 'items'});
  expect(Object.keys(items)).toEqual(['Foo', 'Bar']);
  expect(items.Foo[0].key).toBe('/api/foos/1');
  const auth = await devtools.api.getInspectorState({inspectorId: INSPECTOR_ID, nodeId: 'auth'});
  expect(auth.auth[0].value).toEqual({user: null});
});

it('puts the calls through the injected store on the timeline, not the pure readers', async () => {
  timeline.length = 0;
  const {injected} = mounted;
  injected.storeItem({'@id': '/api/foos/1', '@type': 'Foo', name: 'one'});
  await injected.getItem('/api/foos/2');
  await injected.auth.login('alice');
  injected.date('2026-10-24');
  injected.factory({'@id': '/api/foos/3', '@type': 'Foo'});

  expect(timeline).toEqual([
    'storeItem start', 'storeItem end',
    'getItem start', 'getItem end',
    'auth.login start', 'auth.login end',
  ]);
});
