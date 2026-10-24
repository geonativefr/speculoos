export class AbortError extends Error {
  reason: unknown;

  constructor(reason?: unknown) {
    super();
    this.name = 'AbortError';
    this.reason = reason;
  }
}
