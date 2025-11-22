import { useState, useCallback, useRef, useEffect } from 'react';
import { isBase64Image, calculateBase64Size } from '@/lib/image-utils';

interface CacheEntry {
  base64: string;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
  size: number;
}

interface CacheStats {
  totalSize: number;
  totalEntries: number;
  hitRate: number;
  maxSize: number;
}

interface UseImageCacheOptions {
  maxSize?: number; // Maximum cache size in bytes
  maxEntries?: number; // Maximum number of cached images
  maxAge?: number; // Maximum age in milliseconds
  enableStats?: boolean;
}

interface UseImageCacheReturn {
  getCachedImage: (key: string) => string | null;
  setCachedImage: (key: string, base64: string) => void;
  removeCachedImage: (key: string) => void;
  clearCache: () => void;
  getCacheStats: () => CacheStats;
  prefetchImage: (key: string, base64: string) => void;
  isImageCached: (key: string) => boolean;
  getCacheKeys: () => string[];
}

const DEFAULT_OPTIONS: Required<UseImageCacheOptions> = {
  maxSize: 20 * 1024 * 1024, // 20MB
  maxEntries: 100,
  maxAge: 30 * 60 * 1000, // 30 minutes
  enableStats: true,
};

export const useImageCache = (options: UseImageCacheOptions = {}): UseImageCacheReturn => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const statsRef = useRef({ hits: 0, misses: 0 });
  const [, forceUpdate] = useState({});

  const triggerUpdate = useCallback(() => {
    forceUpdate({});
  }, []);

  const evictExpired = useCallback(() => {
    const now = Date.now();
    const cache = cacheRef.current;
    
    for (const [key, entry] of cache.entries()) {
      if (now - entry.timestamp > opts.maxAge) {
        cache.delete(key);
      }
    }
  }, [opts.maxAge]);

  const evictLRU = useCallback(() => {
    const cache = cacheRef.current;
    
    if (cache.size <= opts.maxEntries) return;

    const entries = Array.from(cache.entries());
    entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);

    const toRemove = entries.slice(0, cache.size - opts.maxEntries);
    toRemove.forEach(([key]) => cache.delete(key));
  }, [opts.maxEntries]);

  const evictBySizeLimit = useCallback(() => {
    const cache = cacheRef.current;
    let totalSize = 0;
    
    for (const entry of cache.values()) {
      totalSize += entry.size;
    }

    if (totalSize <= opts.maxSize) return;

    const entries = Array.from(cache.entries());
    entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);

    for (const [key, entry] of entries) {
      cache.delete(key);
      totalSize -= entry.size;
      
      if (totalSize <= opts.maxSize * 0.8) break; // Leave some buffer
    }
  }, [opts.maxSize]);

  const performMaintenance = useCallback(() => {
    evictExpired();
    evictLRU();
    evictBySizeLimit();
  }, [evictExpired, evictLRU, evictBySizeLimit]);

  const getCachedImage = useCallback((key: string): string | null => {
    if (!key) return null;

    const cache = cacheRef.current;
    const entry = cache.get(key);

    if (!entry) {
      if (opts.enableStats) statsRef.current.misses++;
      return null;
    }

    const now = Date.now();
    
    if (now - entry.timestamp > opts.maxAge) {
      cache.delete(key);
      if (opts.enableStats) statsRef.current.misses++;
      return null;
    }

    entry.lastAccessed = now;
    entry.accessCount++;
    
    if (opts.enableStats) statsRef.current.hits++;
    
    return entry.base64;
  }, [opts.maxAge, opts.enableStats]);

  const setCachedImage = useCallback((key: string, base64: string): void => {
    if (!key || !base64 || !isBase64Image(base64)) {
      console.warn('Invalid cache key or Base64 image');
      return;
    }

    const cache = cacheRef.current;
    const now = Date.now();
    const size = calculateBase64Size(base64);

    if (size > opts.maxSize * 0.5) {
      console.warn('Image too large to cache:', size);
      return;
    }

    const entry: CacheEntry = {
      base64,
      timestamp: now,
      lastAccessed: now,
      accessCount: 1,
      size,
    };

    cache.set(key, entry);
    performMaintenance();
    triggerUpdate();
  }, [opts.maxSize, performMaintenance, triggerUpdate]);

  const removeCachedImage = useCallback((key: string): void => {
    if (!key) return;
    
    const cache = cacheRef.current;
    cache.delete(key);
    triggerUpdate();
  }, [triggerUpdate]);

  const clearCache = useCallback((): void => {
    cacheRef.current.clear();
    statsRef.current = { hits: 0, misses: 0 };
    triggerUpdate();
  }, [triggerUpdate]);

  const getCacheStats = useCallback((): CacheStats => {
    const cache = cacheRef.current;
    let totalSize = 0;
    
    for (const entry of cache.values()) {
      totalSize += entry.size;
    }

    const { hits, misses } = statsRef.current;
    const totalRequests = hits + misses;
    const hitRate = totalRequests > 0 ? (hits / totalRequests) * 100 : 0;

    return {
      totalSize,
      totalEntries: cache.size,
      hitRate: Math.round(hitRate * 100) / 100,
      maxSize: opts.maxSize,
    };
  }, [opts.maxSize]);

  const prefetchImage = useCallback((key: string, base64: string): void => {
    if (!getCachedImage(key)) {
      setCachedImage(key, base64);
    }
  }, [getCachedImage, setCachedImage]);

  const isImageCached = useCallback((key: string): boolean => {
    return cacheRef.current.has(key);
  }, []);

  const getCacheKeys = useCallback((): string[] => {
    return Array.from(cacheRef.current.keys());
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      performMaintenance();
    }, 5 * 60 * 1000); // Run maintenance every 5 minutes

    return () => clearInterval(interval);
  }, [performMaintenance]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        performMaintenance();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [performMaintenance]);

  return {
    getCachedImage,
    setCachedImage,
    removeCachedImage,
    clearCache,
    getCacheStats,
    prefetchImage,
    isImageCached,
    getCacheKeys,
  };
};