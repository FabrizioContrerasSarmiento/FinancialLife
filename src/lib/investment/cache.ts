/**
 * FINLIFE Investment Simulator & Market Data Domain — In-Memory Cache
 *
 * Implements an in-memory TTL cache with request coalescing (in-flight deduplication)
 * to prevent repeated or redundant requests to external or demo market data providers.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class MarketDataCache {
  private store: Map<string, CacheEntry<unknown>> = new Map();
  private inFlightRequests: Map<string, Promise<unknown>> = new Map();

  // Default TTL constants
  public static readonly TTL_QUOTES = 5 * 60 * 1000; // 5 minutes
  public static readonly TTL_HISTORICAL = 60 * 60 * 1000; // 1 hour
  public static readonly TTL_CATALOG = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Retrieves a cached item if present and not expired.
   */
  public get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Stores a value in cache with a TTL in milliseconds.
   */
  public set<T>(key: string, value: T, ttlMs: number = MarketDataCache.TTL_HISTORICAL): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  /**
   * Checks whether a valid (non-expired) key exists.
   */
  public has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Removes a specific key from cache.
   */
  public delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Clears the entire cache.
   */
  public clear(): void {
    this.store.clear();
    this.inFlightRequests.clear();
  }

  /**
   * Fetches data with automatic caching and concurrent request coalescing.
   * If multiple calls for the same key happen while a request is in flight,
   * only ONE request is sent to the provider.
   */
  public async fetchCached<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = MarketDataCache.TTL_HISTORICAL
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    // Check if an identical request is already in-flight
    const inFlight = this.inFlightRequests.get(key);
    if (inFlight) {
      return inFlight as Promise<T>;
    }

    // Launch single flight promise
    const promise = (async () => {
      try {
        const result = await fetcher();
        if (result !== null && result !== undefined) {
          this.set(key, result, ttlMs);
        }
        return result;
      } finally {
        this.inFlightRequests.delete(key);
      }
    })();

    this.inFlightRequests.set(key, promise);
    return promise;
  }

  /**
   * Number of items currently in cache (including potentially expired ones before cleanup).
   */
  public get size(): number {
    return this.store.size;
  }
}

export const defaultMarketDataCache = new MarketDataCache();
