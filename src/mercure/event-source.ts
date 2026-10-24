const READY_STATE_OPEN = 1;
const READY_STATE_CLOSED = 2;

export interface EventSourceConfiguration {
  withCredentials?: boolean;
}

export interface EventSourceLike {
  readonly url: string;
  readonly readyState: number;
  onopen: ((event?: any) => unknown) | null;
  onmessage: ((event: any) => unknown) | null;
  onerror: ((error?: any) => unknown) | null;
  close(): void;
}

export type EventSourceConstructor = new (url: string, configuration?: EventSourceConfiguration) => EventSourceLike;

/*
 * A stand-in for the browser's EventSource in tests: it opens shortly after its creation, and the test
 * triggers its messages and errors.
 */
export class FakeEventSource implements EventSourceLike {
  readyState = READY_STATE_OPEN;
  url: string;
  withCredentials: boolean;

  onopen: ((event?: any) => unknown) | null = () => {};
  onmessage: ((event: any) => unknown) | null = () => {};
  onerror: ((error?: any) => unknown) | null = () => {};

  constructor(url: string, configuration?: EventSourceConfiguration) {
    this.url = url;
    this.withCredentials = configuration?.withCredentials ?? false;
    setTimeout(() => this.onopen?.(), 10);
  }

  close(): void {
    this.readyState = READY_STATE_CLOSED;
  }

  triggerEvent(event: unknown): void {
    this.onmessage?.(event);
  }

  triggerError(error?: unknown): void {
    this.onerror?.(error);
  }
}

const isTestEnvironment = (): boolean => {
  if ('undefined' !== typeof process && 'test' === process?.env?.NODE_ENV) {
    return true;
  }
  const meta = import.meta as ImportMeta & {env?: Record<string, unknown>};
  return 'test' === meta?.env?.NODE_ENV;
};

const EventSourceImplementation: EventSourceConstructor = isTestEnvironment()
  ? FakeEventSource
  : (window.EventSource as unknown as EventSourceConstructor);

export default EventSourceImplementation;
