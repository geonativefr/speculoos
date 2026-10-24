import { computed, reactive, ref, unref } from 'vue';
import type { ComputedRef, Ref } from 'vue';
import mitt from 'mitt';
import type { Emitter } from 'mitt';
import EventSource from './event-source.js';
import type { EventSourceLike } from './event-source.js';

const WILDCARD = '*';
const LONGEST_RECONNECTION_DELAY = 30000;

export interface MercureOptions {
  withCredentials?: boolean;
  // Without it, a failed connection is not reopened
  reconnectInterval?: number;
  [option: string]: unknown;
}

export interface MercureMessage {
  data: string;
  lastEventId?: string;
  [key: string]: unknown;
}

export type MercureEvents = {
  open: {endpoint: string};
  message: MercureMessage;
  error: unknown;
};

export type MercureListener = (event: MercureMessage) => void;

const asArray = (topics: string | string[]): string[] => (Array.isArray(topics) ? topics : [topics]);

// The topics a connection actually listens to: the wildcard makes every other topic irrelevant
const effectiveTopics = (topics: string[]): string[] => (topics.includes(WILDCARD) ? [WILDCARD] : [...topics]);

const sameTopics = (a: string[], b: string[]): boolean => a.length === b.length && a.every(topic => b.includes(topic));

export class Mercure {
  hub: string;
  options: MercureOptions;
  connection: EventSourceLike | undefined = undefined;
  subscribedTopics: Ref<string[]>;
  endpoint: ComputedRef<string>;
  emitter: Emitter<MercureEvents>;
  lastEventId: Ref<string | undefined>;

  private reconnectionTimer: ReturnType<typeof setTimeout> | undefined = undefined;
  private failedReconnections = 0;
  private connectedTopics: string[] = [];
  private topicChangeScheduled = false;

  constructor(hub: string, options: MercureOptions = {}) {
    this.hub = hub;
    this.options = reactive(options) as MercureOptions;
    this.subscribedTopics = ref([]);
    this.lastEventId = ref();
    this.emitter = mitt<MercureEvents>();
    this.endpoint = computed(() => {
      const url = new URL(this.hub);
      for (const topic of effectiveTopics(unref(this.subscribedTopics))) {
        url.searchParams.append('topic', topic);
      }
      const lastEventId = unref(this.lastEventId);
      if (lastEventId) {
        url.searchParams.append('Last-Event-ID', lastEventId);
      }
      return url.toString();
    });
  }

  subscribe(topics: string | string[] = [WILDCARD], listen = true): void {
    const current = unref(this.subscribedTopics);
    const added = asArray(topics).filter(topic => !current.includes(topic));
    if (0 === added.length) {
      return;
    }
    this.subscribedTopics.value = [...new Set([...current, ...added])];
    if (undefined !== this.connection) {
      this.scheduleTopicChange();
      return;
    }
    if (listen) {
      this.listen();
    }
  }

  unsubscribe(topics: string | string[]): void {
    const removed = asArray(topics);
    this.subscribedTopics.value = unref(this.subscribedTopics).filter(topic => !removed.includes(topic));
    if (undefined === this.connection) {
      return;
    }
    if (0 === unref(this.subscribedTopics).length) {
      this.stop();
      return;
    }
    this.scheduleTopicChange();
  }

  addListener(callback: MercureListener): void {
    this.emitter.on('message', callback);
  }

  removeListener(callback: MercureListener): void {
    this.emitter.off('message', callback);
  }

  listen(): void {
    if (0 === unref(this.subscribedTopics).length) {
      this.stop();
      return;
    }
    if (undefined === this.connection) {
      this.connect();
    }
  }

  connect(): void {
    this.stop();
    const connection = new EventSource(unref(this.endpoint), {withCredentials: this.options.withCredentials});
    this.connection = connection;
    this.connectedTopics = [...unref(this.subscribedTopics)];
    connection.onopen = () => {
      if (connection === this.connection) {
        this.failedReconnections = 0;
      }
      this.emitter.emit('open', {endpoint: unref(this.endpoint)});
    };
    connection.onmessage = (event: MercureMessage) => {
      this.lastEventId.value = event.lastEventId;
      this.emitter.emit('message', event);
    };
    // The reconnection is scheduled before the error is emitted, so that an error listener can cancel it with stop()
    connection.onerror = (error: unknown) => {
      if ('number' === typeof this.options.reconnectInterval) {
        this.stop();
        this.scheduleReconnection(this.options.reconnectInterval);
      }
      this.emitter.emit('error', error);
    };
  }

  stop(): void {
    if (undefined !== this.reconnectionTimer) {
      clearTimeout(this.reconnectionTimer);
      this.reconnectionTimer = undefined;
    }
    this.connection?.close();
    this.connection = undefined;
  }

  // The topic changes made in one synchronous run reconnect once, when it ends
  private scheduleTopicChange(): void {
    if (this.topicChangeScheduled) {
      return;
    }
    this.topicChangeScheduled = true;
    void Promise.resolve().then(() => {
      this.topicChangeScheduled = false;
      if (undefined === this.connection) {
        return;
      }
      if (!sameTopics(effectiveTopics(this.connectedTopics), effectiveTopics(unref(this.subscribedTopics)))) {
        this.connect();
      }
    });
  }

  // Each consecutive failure doubles the delay, up to 30 seconds or the interval itself if it is longer
  private scheduleReconnection(interval: number): void {
    const delay = Math.min(interval * 2 ** this.failedReconnections, Math.max(LONGEST_RECONNECTION_DELAY, interval));
    this.failedReconnections++;
    this.reconnectionTimer = setTimeout(() => {
      this.reconnectionTimer = undefined;
      if (0 < unref(this.subscribedTopics).length) {
        this.connect();
      }
    }, delay);
  }
}

export * from './event-source.js';
export * from './mercure-plugin.js';
