import NodeCache from 'node-cache';

const ttlSeconds = Number(process.env.CACHE_TTL_SECONDS || 6 * 60 * 60); // default 6h
export const memoryCache = new NodeCache({ stdTTL: ttlSeconds, checkperiod: ttlSeconds / 2 });

export function cacheGet(key) {
  return memoryCache.get(key);
}

export function cacheSet(key, value, ttl = ttlSeconds) {
  return memoryCache.set(key, value, ttl);
}
