import Filter from './filter.js';
import { getIri } from '../hydra/index.js';

function normalizeSingle(item) {
  if ('string' === typeof item) {
    return item;
  }
  try {
    return getIri(item);
  } catch (e) {
    return null;
  }
}

function normalizeMultiple(items) {
  return items.map(item => normalizeSingle(item));
}

// The API says the item is not there for this user: it was deleted, or belongs to another account
const UNAVAILABLE_STATUS_CODES = [403, 404, 410];

function isUnavailable(error) {
  return UNAVAILABLE_STATUS_CODES.includes(error?.statusCode ?? error?.response?.status);
}

async function denormalizeSingle(item, store) {
  try {
    return await store.getItem(item);
  } catch (e) {
    if (isUnavailable(e)) {
      return null;
    }
    // A failure that says nothing of the item (rate limit, server error, network) must not empty the filter: the
    // IRI asked for is kept, so the choice survives and normalize() gives it back
    const iri = normalizeSingle(item);

    return null === iri ? null : {'@id': iri};
  }
}

async function denormalizeMultiple(items, store) {
  return Promise.all(items.map(item => denormalizeSingle(item, store)));
}

export class ItemFilter extends Filter {
  items = [];
  multiple;
  store;
  constructor(items, {store, multiple = false}) {
    super();
    this.items = Array.isArray(items) ? items : [items];
    this.store = store;
    this.multiple = multiple;
  }

  get item() {
    return this.items[0] ?? null;
  }

  set item(item) {
    this.items = [item];
    this.multiple = false;
  }

  normalize() {
    return (this.multiple || this.items.length > 1) ? normalizeMultiple(this.items) : normalizeSingle(this.item);
  }

  async denormalize(input) {
    if (Array.isArray(input)) {
      this.items = await denormalizeMultiple(input, this.store);

      return;
    }

    this.items = [await denormalizeSingle(input, this.store)];
  }
}
