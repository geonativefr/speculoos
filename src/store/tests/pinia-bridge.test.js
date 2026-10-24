import { computed, ref, watch } from 'vue';
import { createPinia, defineStore, storeToRefs } from 'pinia';
import { getInjectedStore } from '../../../vue-tests-setup.js';
import { createStore } from '../index.js';
import { HydraPlugin } from '../../hydra/hydra-plugin.js';

/*
 * « Pinia with its own API », reached one plugin at a time: a plugin rewritten as a Pinia setup store, hung on the
 * facade under its old names, so the files that still use store.auth and store.state.auth keep working.
 */
const api = {
  get: async (iri) => ({data: {'@id': iri, '@type': 'Foo', name: 'fetched'}}),
};

const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const currentAccount = ref(null);
  const authenticated = computed(() => null != user.value);
  async function login(name) {
    user.value = name;
  }
  function setCurrentAccount(account) {
    currentAccount.value = account;
  }
  return {user, currentAccount, authenticated, login, setCurrentAccount};
});

class AuthBridgePlugin {
  constructor(pinia) {
    this.pinia = pinia;
  }

  async install(store) {
    const auth = useAuthStore(this.pinia);
    store.auth = auth;
    store.state.auth = auth;
  }
}

async function setup() {
  const pinia = createPinia();
  const store = await createStore({pinia});
  await store.use(new HydraPlugin(api));
  await store.use(new AuthBridgePlugin(pinia));
  return {pinia, store, auth: useAuthStore(pinia)};
}

it('serves a migrated plugin under its old names', async () => {
  const {store, auth} = await setup();
  const injected = await getInjectedStore(store);

  await injected.auth.login('alice');
  expect(injected.state.auth.user).toBe('alice');
  expect(injected.state.auth.authenticated).toBe(true);
  expect(auth.user).toBe('alice');
});

it('lets an old plugin write the migrated state, and an old watcher see it', async () => {
  const {store, auth} = await setup();
  const seen = [];
  watch(() => store.state.auth.currentAccount, (account) => seen.push(account), {flush: 'sync'});

  store.state.auth.currentAccount = '/api/accounts/1';
  expect(auth.currentAccount).toBe('/api/accounts/1');
  auth.setCurrentAccount('/api/accounts/2');
  expect(seen).toEqual(['/api/accounts/1', '/api/accounts/2']);
});

it('gives the new code storeToRefs and the actions, once', async () => {
  const {store, auth} = await setup();
  const calls = [];
  auth.$onAction(({name}) => calls.push(name));
  const {user} = storeToRefs(auth);

  await store.auth.login('bob');
  expect(user.value).toBe('bob');
  // The facade leaves the Pinia store's own actions alone: one call, one action
  expect(store.auth.login).toBe(auth.login);
  expect(calls).toEqual(['login']);
});
