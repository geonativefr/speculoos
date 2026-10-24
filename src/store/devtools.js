import { isRef, toRaw, unref } from 'vue';
import { setupDevtoolsPlugin } from '@vue/devtools-api';

export const INSPECTOR_ID = 'speculoos';
export const TIMELINE_LAYER_ID = 'speculoos:actions';

// The store's own members, and Hydra's pure readers, called on every render: kept out of the timeline
export const UNTRACKED = ['name', 'state', 'use', 'install', 'endpoint', 'factory', 'getItemsByType'];

const isPlainObject = (value) => null != value && 'object' === typeof value && !('$id' in value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));

/*
 * Calls back with every function the plugins grafted on the store, on the store itself (store.getItem) or one level
 * down (store.auth.login), with the object that holds it and its dotted path.
 */
export function eachStoreFunction(store, callback) {
  for (const key of Object.keys(store)) {
    if (isPlainObject(store[key])) {
      for (const subKey of Object.keys(store[key])) {
        if ('function' === typeof store[key][subKey]) {
          callback(store[key], subKey, `${key}.${subKey}`);
        }
      }
      continue;
    }
    if ('function' === typeof store[key]) {
      callback(store, key, key);
    }
  }
}

const countItems = (items) => (Array.isArray(items) ? items.length : Object.keys(items ?? {}).length);

function itemsByType(items, perType) {
  const groups = {};
  for (const [iri, value] of Object.entries(toRaw(items) ?? {})) {
    const item = unref(value);
    const type = item?.['@type'] ?? '?';
    groups[type] = groups[type] ?? [];
    if (groups[type].length < perType) {
      groups[type].push({key: item?.['@id'] ?? iri, value: item});
    }
  }
  return groups;
}

/*
 * The Vue DevTools for the existing store, without Pinia: an inspector that lists the state's keys (the item cache
 * grouped by type, perType items at most per type), and a timeline of the calls to the functions the plugins grafted.
 * Call it before app.use(store): the functions are wrapped now, so the copy the store provides holds the wrappers. Until
 * the DevTools connect, a wrapper only checks one variable; no watcher is ever put on the state.
 */
export function registerStoreDevtools(app, store, {track = (path) => !UNTRACKED.includes(path), perType = 100} = {}) {
  let devtools = null;
  let groupId = 0;

  setupDevtoolsPlugin({
    id: 'speculoos.store',
    label: 'speculoos',
    packageName: 'speculoos',
    homepage: 'https://github.com/bpolaszek/speculoos',
    app,
  }, (api) => {
    devtools = api;
    api.addTimelineLayer({id: TIMELINE_LAYER_ID, label: `speculoos: ${store.name}`, color: 0x3ba776});
    api.addInspector({id: INSPECTOR_ID, label: `speculoos: ${store.name}`, icon: 'storage', treeFilterPlaceholder: 'state key'});

    api.on.getInspectorTree((payload) => {
      if (payload.app !== app || payload.inspectorId !== INSPECTOR_ID) {
        return;
      }
      const filter = (payload.filter ?? '').toLowerCase();
      payload.rootNodes = Object.keys(store.state)
        .filter((key) => key.toLowerCase().includes(filter))
        .map((key) => ({
          id: key,
          label: key,
          tags: 'items' === key ? [{label: `${countItems(store.state.items)}`, textColor: 0xffffff, backgroundColor: 0x3ba776}] : [],
        }));
    });

    api.on.getInspectorState((payload) => {
      if (payload.app !== app || payload.inspectorId !== INSPECTOR_ID) {
        return;
      }
      const raw = toRaw(store.state)[payload.nodeId];
      payload.state = 'items' === payload.nodeId
        ? itemsByType(store.state.items, perType)
        : {[payload.nodeId]: [{key: payload.nodeId, value: isRef(raw) ? raw.value : store.state[payload.nodeId]}]};
    });
  });

  const event = (title, subtitle, data, id, logType) => devtools.addTimelineEvent({
    layerId: TIMELINE_LAYER_ID,
    event: {time: devtools.now(), title, subtitle, data, groupId: id, logType},
  });

  eachStoreFunction(store, (owner, key, path) => {
    if (!track(path)) {
      return;
    }
    const fn = owner[key];
    owner[key] = function () {
      if (null === devtools) {
        return fn.apply(this, arguments);
      }
      const id = groupId++;
      const args = Array.from(arguments);
      event(path, 'start', {args}, id);
      let result;
      try {
        result = fn.apply(this, arguments);
      } catch (error) {
        event(path, 'error', {args, error}, id, 'error');
        throw error;
      }
      if (result instanceof Promise) {
        return result.then(
          (value) => (event(path, 'end', {args, result: value}, id), value),
          (error) => {
            event(path, 'error', {args, error}, id, 'error');
            throw error;
          },
        );
      }
      event(path, 'end', {args, result}, id);
      return result;
    };
  });
}
