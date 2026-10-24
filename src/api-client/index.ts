import { whenever } from '@vueuse/core';
import { HttpError } from './errors/HttpError.js';
import { AbortError } from './errors/AbortError.js';
import { isRef, unref } from 'vue';
import type { MaybeRef, Ref } from 'vue';
import clone from 'clone-deep';
import md5 from 'md5';

export type HeadersRecord = Record<string, string>;

/*
 * The options of a request: those of fetch(), plus the refs the client drives. Any other key is kept and passed to
 * the fetcher as it is, as the Hydra plugin's own options are (groups, store…).
 */
export interface RequestOptions extends Omit<RequestInit, 'headers'> {
  headers?: HeadersInit;
  isLoading?: Ref<boolean>;
  aborted?: Ref<boolean>;
  [option: string]: unknown;
}

// The response the client resolves to, with its body read once and parsed when it is JSON
export interface ApiResponse<T = any> extends Response {
  data: T;
}

export type Fetcher = (url: string, options?: RequestOptions) => Promise<Response>;

export interface ApiClientOptions {
  baseUri?: string;
  options?: RequestOptions;
  fetcher?: Fetcher;
}

const normalizeHeaders = <H extends HeadersInit | undefined>(headers: H): H | HeadersRecord => {
  if (!(headers instanceof Headers)) {
    return headers;
  }
  const output: HeadersRecord = {};
  for (const key of headers.keys()) {
    output[key] = headers.get(key) as string;
  }

  return output;
};

const mergeHeaders = (...sources: Array<HeadersInit | undefined>): HeadersRecord => {
  const output: HeadersRecord = {};
  for (const headers of sources) {
    const normalized = (normalizeHeaders(headers) ?? {}) as HeadersRecord;
    for (const name of Object.keys(normalized)) {
      // Header names are case-insensitive: the latest source wins, with its own spelling
      for (const existingName of Object.keys(output)) {
        if (existingName.toLowerCase() === name.toLowerCase()) {
          delete output[existingName];
        }
      }
      output[name] = normalized[name];
    }
  }

  return output;
};

const defaultHeaders: HeadersRecord = {
  Accept: 'application/ld+json, application/json',
};

const readResponse = async (response: Response): Promise<ApiResponse> => {
  const tapped = response as ApiResponse;
  try {
    const body = await response.text();
    try {
      tapped.data = JSON.parse(body);
      tapped.json = () => new Promise(resolve => resolve(tapped.data));
    } catch (e) {
      tapped.data = body;
      tapped.json = () => new Promise(resolve => resolve(tapped.data));
    }
  } catch (e) {
    // ignore
  }

  return tapped;
};

// A response shared between duplicate requests is tapped by each of them: its body can only be read once
const tappedResponses = new WeakMap<Response, Promise<ApiResponse>>();

const tapResponse = (response: Response): Promise<ApiResponse> => {
  if (!tappedResponses.has(response)) {
    tappedResponses.set(response, readResponse(response));
  }

  return tappedResponses.get(response) as Promise<ApiResponse>;
};

export class ApiClient {
  baseUri: string;
  options: RequestOptions;
  fetch: (url: string, options?: RequestOptions) => Promise<ApiResponse>;
  constructor({baseUri = '', options = {}, fetcher}: ApiClientOptions = {}) {
    this.baseUri = baseUri;
    this.options = options;
    const resolvedFetcher: Fetcher = fetcher ?? window.fetch?.bind(window);
    this.fetch = async (url, options) => resolvedFetcher(url, options).then(tapResponse);
  }

  resolve(uri: string): string {
    return new URL(uri, this.baseUri).toString();
  }

  mergeOptions(...sources: RequestOptions[]): RequestOptions {
    let output: RequestOptions = {...this.options};
    if (Object.keys(output).includes('headers')) {
      output.headers = normalizeHeaders(output.headers);
    }
    for (const argument of sources) {
      const options: RequestOptions = {...argument};
      if (Object.keys(options).includes('headers')) {
        options.headers = mergeHeaders(output.headers, options.headers);
      }
      output = {...clone(output), ...clone(options)};
    }

    return output;
  }

  async request(method: string, url: MaybeRef<string>, options?: RequestOptions): Promise<ApiResponse> {
    const resolvedUrl = `${unref(url)}`; // Ensure string
    const merged = this.mergeOptions({method}, options ?? {});
    if (Object.keys(merged).includes('headers')) {
      merged.headers = new Headers(mergeHeaders(defaultHeaders, merged.headers));
    }
    let stopWatchingAborted = () => {};
    try {
      if (isRef(merged?.isLoading)) {
        merged.isLoading.value = true;
      }
      if (isRef(merged?.aborted)) {
        const controller = new AbortController();
        const { signal } = controller;
        merged.signal = signal;
        stopWatchingAborted = whenever(merged.aborted, () => controller.abort(), {immediate: true});
      }
      try {
        const response = await this.fetch(resolvedUrl, merged);
        return HttpError.guard(response);
      } catch (e) {
        if ('AbortError' === (e as Error).name) {
          throw new AbortError((e as Error & {reason?: unknown}).reason);
        }
        throw e;
      }
    } finally {
      stopWatchingAborted();
      if (isRef(merged?.isLoading)) {
        merged.isLoading.value = false;
      }
    }
  }

  async get(uri: string, options: RequestOptions = {}): Promise<ApiResponse> {
    return await this.request('GET', this.resolve(uri), this.mergeOptions(options));
  }

  async post(uri: string, data: unknown, options: RequestOptions = {}): Promise<ApiResponse> {
    return await this.request('POST', this.resolve(uri), this.mergeOptions(
      {
        body: JSON.stringify(unref(data)),
        headers: {
          'Content-Type': 'application/json',
        }
      },
      options
    ));
  }

  async put(uri: string, data: unknown, options: RequestOptions = {}): Promise<ApiResponse> {
    return await this.request('PUT', this.resolve(uri), this.mergeOptions(
      {
        body: JSON.stringify(unref(data)),
        headers: {
          'Content-Type': 'application/json',
        }
      },
      options
    ));
  }

  async delete(uri: string, options: RequestOptions = {}): Promise<ApiResponse> {
    return await this.request('DELETE', this.resolve(uri), this.mergeOptions(options));
  }
}

// A signal belongs to its caller, and a body other than a string cannot be compared
const isShareable = (options?: RequestOptions): boolean =>
  null == options?.signal && (null == options?.body || 'string' === typeof options.body);

const hashRequest = (url: string, options?: RequestOptions): string => {
  const headers = (normalizeHeaders(options?.headers) ?? {}) as HeadersRecord;
  const normalizedHeaders = Object.keys(headers)
    .map(name => [name.toLowerCase(), `${headers[name]}`])
    .sort(([a], [b]) => (a < b ? -1 : (a > b ? 1 : 0)));

  return md5(JSON.stringify({
    method: options?.method,
    url: `${url}`,
    body: options?.body,
    headers: normalizedHeaders,
    credentials: options?.credentials,
    mode: options?.mode,
    cache: options?.cache,
    redirect: options?.redirect,
  }));
};

interface PendingRequest {
  hash: string;
  promise: Promise<ApiResponse>;
}

/*
 * The fetcher withoutDuplicates() returns. Its constructor returns the fetching function itself, so that
 * `new PreventDuplicates()` keeps working as a fetcher: the class only holds the pending requests.
 */
class PreventDuplicates {
  fetch: Fetcher;
  pendingRequests: PendingRequest[] = [];

  removePendingRequest(hash: string): void {
    const index = this.pendingRequests.findIndex(pending => hash === pending.hash);
    if (index >= 0) {
      this.pendingRequests.splice(index, 1);
    }
  }

  constructor(fetcher: Fetcher = window.fetch?.bind(window)) {
    this.fetch = fetcher;
    const fetchWithoutDuplicates: Fetcher = (url, options) => {
      if (!isShareable(options)) {
        return this.fetch(url, options).then(tapResponse);
      }
      const hash = hashRequest(url, options);
      const index = this.pendingRequests.findIndex(pending => hash === pending.hash);
      if (index >= 0) {
        return this.pendingRequests[index].promise;
      }
      const promise = this.fetch(url, options).then(tapResponse);
      this.pendingRequests.push({hash, promise});
      return promise.then(
        (result) => {
          this.removePendingRequest(hash);
          return result;
        },
        (error) => {
          this.removePendingRequest(hash);
          throw error;
        }
      );
    };
    return fetchWithoutDuplicates as unknown as PreventDuplicates;
  }
}

export function withoutDuplicates(fetcher: Fetcher | undefined = undefined): Fetcher {
  return new PreventDuplicates(fetcher) as unknown as Fetcher;
}

export { HttpError } from './errors/HttpError.js';
export { AbortError } from './errors/AbortError.js';
