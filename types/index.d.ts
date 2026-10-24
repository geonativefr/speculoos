/*
 * Trial 1 of the TypeScript analysis: hand-written declarations of the public API of speculoos 1.14.0
 * (the 51 exports of src/index.js), over the JavaScript code as it is.
 */
import type { App, ComputedRef, MaybeRef, Ref, UnwrapNestedRefs } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import type { Emitter } from 'mitt';

/* ------------------------------------------------------------------ Hydra items */

export type Iri = string;

export interface HydraItem {
  '@id'?: Iri;
  '@type'?: string;
  [key: string]: any;
}

export interface StoredItem extends HydraItem {
  '@id': Iri;
}

export type ItemOrIri = Iri | HydraItem;

/*
 * getItem(null) and getRelation(null) resolve to null. An argument typed any (a field of a JavaScript model) must not
 * pick that case, hence the any check first.
 */
type IsAny<T> = 0 extends 1 & T ? true : false;
export type NullableResult<I, T> = IsAny<I> extends true
  ? T | undefined
  : [I] extends [null] ? null : null extends I ? T | null | undefined : T | undefined;

/* ------------------------------------------------------------------ api-client */

export interface RequestOptions extends Omit<RequestInit, 'headers' | 'signal'> {
  headers?: HeadersInit;
  signal?: AbortSignal | null;
  isLoading?: Ref<boolean>;
  aborted?: Ref<boolean>;
  [option: string]: unknown;
}

/* The fetcher's response, with the parsed body that every reader shares. */
export interface ApiResponse<T = any> extends Response {
  data: T;
}

export type Fetcher = (url: string, options?: RequestOptions) => Promise<Response>;

export interface ApiClientOptions {
  baseUri?: string;
  options?: UnwrapNestedRefs<RequestOptions> | RequestOptions;
  fetcher?: Fetcher;
}

export declare class ApiClient {
  baseUri: string;
  options: RequestOptions;
  fetch: (url: string, options?: RequestOptions) => Promise<ApiResponse>;
  constructor(options?: ApiClientOptions);
  resolve(uri: string): string;
  mergeOptions(...options: RequestOptions[]): RequestOptions;
  request<T = any>(method: string, url: MaybeRef<string>, options?: RequestOptions): Promise<ApiResponse<T>>;
  get<T = any>(uri: string, options?: RequestOptions): Promise<ApiResponse<T>>;
  post<T = any>(uri: string, data: unknown, options?: RequestOptions): Promise<ApiResponse<T>>;
  put<T = any>(uri: string, data: unknown, options?: RequestOptions): Promise<ApiResponse<T>>;
  delete<T = any>(uri: string, options?: RequestOptions): Promise<ApiResponse<T>>;
}

export declare function withoutDuplicates(fetcher?: Fetcher): Fetcher;

export declare class HttpError extends Error {
  response: Response;
  statusCode: number;
  constructor(response: Response);
  isStatusCode(...statusCodes: Array<number | string>): boolean;
  isClientError(): boolean;
  isServerError(): boolean;
  static guard<R extends Response>(response: R): R;
}

export declare class AbortError extends Error {
  reason: unknown;
  constructor(reason?: unknown);
}

/* ------------------------------------------------------------------ clone, pager, vulcain */

export declare function clone<T>(orig: T, deep?: boolean): T;

export interface Pager extends Iterable<number> {
  itemsPerPage: number;
  totalItems?: number;
  currentPage: number;
  previousPage: number;
  nextPage: number;
  lastPage: number;
  offset: number;
  readonly pages: number[];
  isPartial(): boolean;
  isFirstPage(page?: number | string): boolean;
  isPreviousPage(page: number | string): boolean;
  isCurrentPage(page: number | string): boolean;
  isNextPage(page: number | string): boolean;
  isLastPage(page?: number | string): boolean;
  truncate(delta: number, includeEdges?: boolean): Pager;
}

export declare function createPager(options: {
  itemsPerPage: number | string;
  currentPage: number | string;
  totalItems?: number | null;
}): Pager;

export declare function vulcain(options?: {fields?: string[]; preload?: string[]}): {fields?: string; preload?: string};

/* ------------------------------------------------------------------ store */

/*
 * The store is an object whose methods plugins graft at install time. HydraPlugin's are declared here; an
 * application declares its own plugins' methods and state by augmenting StoreMethods and StoreState:
 *
 *   declare module 'speculoos' {
 *     interface StoreMethods { date(value: string): string }
 *   }
 */
export interface StoreState {
  items: Items;
  endpoints: Readonly<HydraEndpoints>;
  classmap: Readonly<Classmap>;
  [key: string]: any;
}

export interface StoreMethods {}

export interface StorePlugin {
  install(store: Store): unknown;
  reconciliate?(store: Store): unknown;
}

export interface BaseStore {
  name: string;
  state: StoreState;
  use(plugin: StorePlugin): Promise<this>;
  reconciliate(sequentially?: boolean): Promise<unknown>;
  install(app: App): void;
}

export interface HydraStoreMethods {
  storeItem<T extends HydraItem>(item: T): T;
  removeItem(item: ItemOrIri): void;
  clearItems(): Promise<void>;
  getItem<T extends HydraItem = HydraItem, I extends MaybeRef<ItemOrIri | null> = ItemOrIri>(itemOrIri: I, options?: HydraRequestOptions): Promise<NullableResult<I, T>>;
  fetchItem<T extends HydraItem = HydraItem>(itemOrIri: MaybeRef<ItemOrIri>, options?: HydraRequestOptions): Promise<T | undefined>;
  fetchCollection<T extends HydraItem = HydraItem>(iri: string | HydraEndpoint, options?: HydraRequestOptions): Promise<HydraCollection<T> | undefined>;
  createItem<T extends HydraItem>(item: T, options?: HydraRequestOptions): Promise<T | undefined>;
  updateItem<T extends HydraItem>(item: T, options?: HydraRequestOptions): Promise<T | undefined>;
  upsertItem<T extends HydraItem>(item: T, options?: HydraRequestOptions): Promise<T | undefined>;
  deleteItem(itemOrIri: ItemOrIri, options?: HydraRequestOptions): Promise<void>;
  getRelation<T extends HydraItem = HydraItem>(source: () => ItemOrIri | null | undefined, options?: RelationOptions): Promise<Ref<T | null | undefined>>;
  getRelation<T extends HydraItem = HydraItem, I extends MaybeRef<ItemOrIri | null> = ItemOrIri>(itemOrIri: I, options?: RelationOptions): Promise<NullableResult<I, T>>;
  getRelations<T extends HydraItem = HydraItem>(itemsOrIris: ItemOrIri[], options?: RelationOptions): Promise<T[]>;
  getRelations<T extends HydraItem = HydraItem>(source: () => ItemOrIri[] | null | undefined, options?: RelationOptions): Promise<Ref<T[]>>;
  endpoint(name: string): HydraEndpoint;
  getItemsByType<T extends HydraItem = HydraItem>(type: string): T[];
  factory<T extends HydraItem = HydraItem>(object: HydraItem): T;
  factory<T extends HydraItem = HydraItem>(type: string, object: HydraItem): T;
}

export type Store = BaseStore & HydraStoreMethods & StoreMethods;

export declare function createStore(options?: {
  state?: Record<string, any>;
  methods?: Record<string, (state: any, ...args: any[]) => any>;
  name?: string;
}): Promise<Store>;

export declare function useStore(name?: string): Store;

/* ------------------------------------------------------------------ hydra */

export type Classmap = Record<string, new () => object>;

export type ErrorHandler = (error: HydraError | ConstraintViolationList | HttpError | Error) => unknown;

export interface HydraRequestOptions extends RequestOptions {
  groups?: string | string[];
  store?: boolean;
  errorHandler?: ErrorHandler;
}

export interface RelationOptions extends HydraRequestOptions {
  useExisting?: boolean;
  force?: boolean;
}

export interface HydraClient {
  get(uri: string, options?: any): Promise<{data: any}>;
  post(uri: string, data: unknown, options?: any): Promise<{data: any}>;
  put(uri: string, data: unknown, options?: any): Promise<{data: any}>;
  delete(uri: string, options?: any): Promise<unknown>;
}

export declare class HydraPlugin implements StorePlugin {
  api: HydraClient;
  endpoints: HydraEndpoints;
  classmap: Classmap;
  errorHandler: ErrorHandler;
  constructor(api: HydraClient, options?: {
    endpoints?: Record<string, string>;
    classmap?: Classmap;
    errorHandler?: ErrorHandler;
  });
  factory<T = any>(item: any, statusCode?: number): T;
  install(store: Store): Promise<void>;
}

/* The cache: an object keyed by IRI, iterable over its items. */
export interface Items extends Iterable<StoredItem> {
  [iri: string]: any;
  readonly length: number;
  forEach(callback: (item: StoredItem, index: number) => void): void;
  map<U>(callback: (item: StoredItem, index: number) => U): U[];
  filter(callback: (item: StoredItem, index: number) => unknown): StoredItem[];
  find(callback: (item: StoredItem, index: number) => unknown): StoredItem | undefined;
  findIndex(callback: (item: StoredItem, index: number) => unknown): number;
}

export declare class HydraCollection<T = HydraItem> implements Iterable<T> {
  [key: string]: any;
  'hydra:member': T[];
  'hydra:totalItems'?: number;
  'hydra:view'?: HydraItem;
  'hydra:search'?: HydraItem;
  constructor(data?: Record<string, unknown>);
  [Symbol.iterator](): Iterator<T>;
  readonly length: number;
  totalItems: number;
  member: T[];
  view: HydraItem | undefined;
  search: HydraItem | undefined;
  readonly items: T[];
  forEach(callback: (item: T, index: number) => void): void;
  map<U>(callback: (item: T, index: number) => U): U[];
  filter(callback: (item: T, index: number) => unknown): T[];
  find(callback: (item: T, index: number) => unknown): T | undefined;
  findIndex(callback: (item: T, index: number) => unknown): number;
}

export declare class HydraError extends Error {
  [key: string]: any;
  statusCode?: number;
  title: string | undefined;
  description: string | undefined;
}

export declare class Violation {
  id: string;
  propertyPath: string;
  message: string;
  code?: string;
}

export declare class ConstraintViolationList extends HydraError implements Iterable<Violation> {
  constructor(data?: Record<string, unknown>);
  [Symbol.iterator](): Iterator<Violation>;
  violations: Violation[];
  getPropertyPaths(): string[];
  getViolations(propertyPath?: string | null): Violation[];
}

export declare class HydraEndpoint {
  endpoint: string;
  constructor(endpoint: string);
  toString(): string;
  toJSON(): string;
  buildIri(id: string | number): string;
  withQuery(params: Record<string, unknown>): HydraEndpoint;
  paginated(itemsPerPageOrFalse: MaybeRef<number | false>, partial?: MaybeRef<boolean>): HydraEndpoint;
  synchronize(location?: string): HydraEndpoint;
}

export declare class HydraEndpoints {
  [type: string]: HydraEndpoint | ((type: string | HydraItem) => HydraEndpoint);
  constructor(data: Record<string, string>);
  for(type: string | HydraItem): HydraEndpoint;
}

export declare function useEndpoint(endpoint: string, storeName?: string): HydraEndpoint;

export declare function hasIri(item: MaybeRef<unknown>): boolean;
export declare function getIri(itemOrIri: MaybeRef<ItemOrIri>): Iri;
export declare function getIri(itemOrIri: MaybeRef<null>): null;
export declare function getId(itemOrIri: MaybeRef<ItemOrIri>): string;
export declare function getIris(itemsOrIris: ItemOrIri[]): Iri[];
export declare function getIds(itemsOrIris: ItemOrIri[]): string[];
export declare function checkValidItem(item: unknown, type?: string | string[] | null): asserts item is StoredItem;
export declare function areSameIris(a: MaybeRef<ItemOrIri | null>, b: MaybeRef<ItemOrIri | null>): boolean;
export declare function containsIri(
  itemsOrIris: MaybeRef<Iterable<MaybeRef<ItemOrIri>>>,
  iriOrItem: MaybeRef<ItemOrIri | ItemOrIri[]>,
): boolean;
export declare function withoutIri<T extends ItemOrIri>(itemsOrIris: T[], itemOrIri: ItemOrIri): T[];
export declare function getItemByIri<T extends HydraItem>(items: {find(callback: (item: T) => unknown): T | undefined}, iri: ItemOrIri): T | null;
export declare function getItemIndexByIri<T extends HydraItem>(items: T[], iri: ItemOrIri): number;
export declare function getItemsByType<T extends HydraItem>(items: {filter(callback: (item: T) => unknown): T[]}, type: string): T[];
export declare function normalizeIris(itemsOrIris: ItemOrIri[]): void;
export declare function partialItem<T extends HydraItem = HydraItem>(item: MaybeRef<HydraItem>, mergeWith?: Partial<T>): T;
export declare function normalizeItemRelations<T extends HydraItem>(item: T): T;

export interface ItemForm<T extends HydraItem> {
  item: UnwrapNestedRefs<T>;
  isUnsavedDraft: ComputedRef<boolean>;
  isCreationMode: ComputedRef<boolean>;
  isSubmitting: Ref<boolean>;
  reset(resetItem?: MaybeRef<T>): T;
  submit(submittedItem?: MaybeRef<T>): Promise<T | undefined>;
}

export declare function useItemForm<T extends HydraItem>(itemInitialState: MaybeRef<T>): ItemForm<T>;

export interface UnmappedViolation {
  propertyPath: string;
  message: string;
}

export declare function useFormValidation(): {
  resetValidity(form: MaybeRef<HTMLFormElement>): void;
  bindViolations(form: MaybeRef<HTMLFormElement>, violations: Iterable<Violation>): void;
  unmappedViolations: Ref<UnmappedViolation[]>;
  validate(form: MaybeRef<HTMLFormElement>, report?: boolean): boolean;
};

/* ------------------------------------------------------------------ mercure */

export interface MercureOptions {
  withCredentials?: boolean;
  reconnectInterval?: number;
}

export type MercureEvents = {
  open: {endpoint: string};
  message: MessageEvent;
  error: Event;
};

export declare class Mercure {
  hub: string;
  options: MercureOptions;
  connection: EventSource | undefined;
  subscribedTopics: Ref<string[]>;
  endpoint: ComputedRef<string>;
  emitter: Emitter<MercureEvents>;
  lastEventId: Ref<string | undefined>;
  constructor(hub: string, options?: MercureOptions);
  subscribe(topics?: string | string[], listen?: boolean): void;
  unsubscribe(topics: string | string[]): void;
  addListener(callback: (event: MessageEvent) => void): void;
  removeListener(callback: (event: MessageEvent) => void): void;
  listen(): void;
  connect(): void;
  stop(): void;
}

export declare function createMercure(hub: string, options?: MercureOptions): Mercure & {install(app: App): void};
export declare function useMercure(): Mercure;

export declare class FakeEventSource {
  readyState: number;
  url: string;
  withCredentials: boolean;
  onerror(error?: unknown): void;
  onmessage(event?: unknown): void;
  onopen(): void;
  close(): void;
  constructor(url: string, configuration?: {withCredentials?: boolean});
  triggerEvent(event: unknown): void;
  triggerError(error: unknown): void;
}

export type MercureListener = (event: MessageEvent) => void;

export declare function mercureSync<T extends HydraItem>(
  mercure: Mercure,
  items: MaybeRef<T | T[]>,
  topics?: string | string[],
  onUpdate?: (update: HydraItem, item: T) => void,
  onDelete?: (iri: Iri) => void,
): MercureListener;

export declare function on(mercure: Mercure, topics: string | string[], callback: (item: HydraItem) => void): MercureListener;

export declare function useMercureSync(mercure?: Mercure, options?: {removeListenersOnUnmount?: boolean}): {
  synchronize<T extends HydraItem>(
    items: MaybeRef<T | T[]>,
    topics?: string | string[],
    onUpdate?: (update: HydraItem, item: T) => void,
    onDelete?: (iri: Iri) => void,
  ): MercureListener;
  on(topics: string | string[], callback: (item: HydraItem) => void): MercureListener;
};

/* ------------------------------------------------------------------ filters */

declare abstract class Filter {
  normalize(): unknown;
  denormalize(input: unknown): Promise<void>;
}

export declare class TextFilter extends Filter {
  value: string | null;
  constructor(value?: string | number | null);
  normalize(): string | null;
}

export declare class ArrayFilter<T = string> extends Filter {
  values: T[];
  constructor(values?: T[]);
  normalize(): T[];
}

export declare class TruthyFilter extends Filter {
  value: boolean | null;
  constructor(value?: boolean | null);
  normalize(): 'true' | 'false' | null;
}

export declare class OrderFilter extends Filter {
  order: Record<string, 'asc' | 'desc' | string>;
  constructor(order?: Record<string, 'asc' | 'desc' | string>);
  revert(): this;
  normalize(): Record<string, string>;
}

export declare class RangeFilter extends Filter {
  left: number | string | null | undefined;
  right: number | string | null | undefined;
  includeLeft: boolean;
  includeRight: boolean;
  constructor(left?: number | string | null, right?: number | string | null, includeLeft?: boolean, includeRight?: boolean);
  normalize(): {gt?: string; gte?: string; lt?: string; lte?: string} | undefined;
}

export declare class ItemFilter<T extends HydraItem = HydraItem> extends Filter {
  items: Array<T | Iri | null>;
  multiple: boolean;
  store: Store;
  constructor(items: T | Iri | null | Array<T | Iri | null>, options: {store: Store; multiple?: boolean});
  item: T | Iri | null;
  normalize(): Iri | null | Array<Iri | null>;
}

export declare class DateRangeFilter extends Filter {
  static userTimezone: string | undefined;
  after: string | null;
  before: string | null;
  normalizedFormat: string;
  useUserTimezone: boolean;
  withTime: boolean;
  constructor(range?: {after?: string | null; before?: string | null}, options?: {withTime?: boolean; useUserTimezone?: boolean});
  normalize(): {after?: string; before?: string};
}

export declare class DatetimeRangeFilter extends Filter {
  static userTimezone: string | undefined;
  after: string | null;
  before: string | null;
  constructor(range?: {after?: string | null; before?: string | null});
  normalize(): {after?: string; before?: string};
}

export type FilterCollection<F extends Record<string, Filter> = Record<string, Filter>> = F & {
  normalize(): Record<string, unknown>;
  denormalize(input: Record<string, unknown>): Promise<FilterCollection<F>>;
};

export declare const FilterCollection: {
  new <F extends Record<string, Filter>>(filters?: F): FilterCollection<F>;
};

export declare function useFilters<F extends Record<string, Filter>>(
  initialState: () => FilterCollection<F>,
  options?: {preserveQuery?: boolean; targetRoute?: MaybeRef<RouteLocationRaw | undefined>},
): Promise<{
  filters: Ref<FilterCollection<F>>;
  buildQueryParams(additionalParams?: Record<string, unknown>): Record<string, unknown>;
  submit(additionalParams?: Record<string, unknown>): Promise<void>;
  clear(): void;
}>;
