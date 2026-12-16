import { ItemFilter } from '../item-filter.js';
import { getItemByIri, HydraError } from '../../hydra/index.js';
import { HttpError } from '../../api-client/errors/HttpError.js';

const foo = {
  '@id': '/api/foos/1',
  name: 'foo',
};

const bar = {
  '@id': '/api/bars/1',
  name: 'bar',
};

const store = {
  getItem(iri) {
    return getItemByIri([foo, bar], iri);
  },
};

it('should work with a single item', async () => {
  let filter = new ItemFilter(undefined, {store});
  await filter.denormalize('/api/foos/1');
  expect(filter.item).toBe(foo);
  expect(filter.normalize()).toBe('/api/foos/1');

  await filter.denormalize('/api/foos/2');
  expect(filter.item).toBe(null);
  expect(filter.normalize()).toBe(null);

  filter = new ItemFilter('/api/foos/3', {store});
  expect(filter.normalize()).toBe('/api/foos/3');
});

it('should work with several items', async () => {
  const filter = new ItemFilter(undefined, {store});
  await filter.denormalize(['/api/foos/1', '/api/bars/1']);
  expect(filter.items).toEqual([foo, bar]);
  expect(filter.normalize()).toEqual(['/api/foos/1', '/api/bars/1']);

  await filter.denormalize(['/api/foos/1', '/api/foos/2']);
  expect(filter.items).toEqual([foo, null]);
  expect(filter.normalize()).toEqual(['/api/foos/1', null]);
});

describe('when the store fails to give an item', () => {
  const failingStore = (error) => ({
    getItem() {
      return Promise.reject(error);
    },
  });
  const httpError = (status) => new HttpError({status, statusText: `HTTP ${status}`});
  const hydraError = (statusCode) => Object.assign(new HydraError(), {statusCode});

  it.each([
    ['too many requests', httpError(429)],
    ['server error', httpError(500)],
    ['gateway timeout', hydraError(504)],
    ['network failure', new TypeError('Failed to fetch')],
  ])('should keep the requested item on a transient failure (%s)', async (_, error) => {
    const filter = new ItemFilter(undefined, {store: failingStore(error)});
    await filter.denormalize('/api/foos/1');
    expect(filter.item).toEqual({'@id': '/api/foos/1'});
    expect(filter.normalize()).toBe('/api/foos/1');
  });

  it('should keep every requested item on a transient failure', async () => {
    const filter = new ItemFilter(undefined, {store: failingStore(httpError(429))});
    await filter.denormalize(['/api/foos/1', '/api/bars/1']);
    expect(filter.items).toEqual([{'@id': '/api/foos/1'}, {'@id': '/api/bars/1'}]);
    expect(filter.normalize()).toEqual(['/api/foos/1', '/api/bars/1']);
  });

  it('should keep only the items the failure hit', async () => {
    const mixedStore = {
      getItem(iri) {
        return '/api/foos/1' === iri ? Promise.resolve(foo) : Promise.reject(httpError(429));
      },
    };
    const filter = new ItemFilter(undefined, {store: mixedStore});
    await filter.denormalize(['/api/foos/1', '/api/bars/1']);
    expect(filter.items).toEqual([foo, {'@id': '/api/bars/1'}]);
  });

  it.each([
    ['not found', httpError(404)],
    ['gone', httpError(410)],
    ['forbidden', hydraError(403)],
  ])('should drop the item the API says is unavailable (%s)', async (_, error) => {
    const filter = new ItemFilter(undefined, {store: failingStore(error)});
    await filter.denormalize('/api/foos/1');
    expect(filter.item).toBe(null);
    expect(filter.normalize()).toBe(null);
  });
});
