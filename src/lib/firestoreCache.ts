import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  Query,
  DocumentData
} from 'firebase/firestore';
import { db } from './firebase';
import { isQuotaExceededError, notifyQuotaExceeded } from './errorHandler';

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

const DEFAULT_TTL_MS = 3 * 60 * 1000; // 3 minutes
const memoryCache = new Map<string, CacheEntry<any>>();
const inflightRequests = new Map<string, Promise<any>>();

/**
 * Deduplicates concurrent Firestore collection reads and caches results in memory
 * so navigating between views or mounting duplicate responsive widgets does not
 * re-scan the same collections repeatedly.
 */
export async function fetchCachedCollection<T = any>(
  cacheKey: string,
  q: Query<DocumentData>,
  mapDoc: (id: string, data: DocumentData) => T | null = (id, data) => ({ id, ...data } as T),
  ttlMs: number = DEFAULT_TTL_MS,
  forceRefresh: boolean = false
): Promise<T[]> {
  const now = Date.now();
  const cached = memoryCache.get(cacheKey);
  if (!forceRefresh && cached && now - cached.fetchedAt < ttlMs) {
    return cached.data as T[];
  }

  const inflight = inflightRequests.get(cacheKey);
  if (inflight) {
    return inflight as Promise<T[]>;
  }

  const req = getDocs(q)
    .then((snapshot) => {
      const items: T[] = [];
      snapshot.forEach((docSnap) => {
        const mapped = mapDoc(docSnap.id, docSnap.data());
        if (mapped !== null) {
          items.push(mapped);
        }
      });
      memoryCache.set(cacheKey, { data: items, fetchedAt: Date.now() });
      return items;
    })
    .catch((err) => {
      if (isQuotaExceededError(err)) {
        notifyQuotaExceeded();
        // Return stale cached data if available so UI stays usable
        if (cached) return cached.data as T[];
        return [];
      }
      throw err;
    })
    .finally(() => {
      inflightRequests.delete(cacheKey);
    });

  inflightRequests.set(cacheKey, req);
  return req;
}

export function invalidateCollectionCache(cacheKey?: string) {
  if (!cacheKey) {
    memoryCache.clear();
    return;
  }
  memoryCache.delete(cacheKey);
}

const normalizeCreatedAt = (createdAt: any): number => {
  if (createdAt?.toMillis) return createdAt.toMillis();
  if (typeof createdAt === 'number') return createdAt;
  if (createdAt?.seconds) return createdAt.seconds * 1000;
  return Date.now();
};

export function fetchCachedUsers(forceRefresh = false) {
  return fetchCachedCollection(
    'users_bounded',
    query(collection(db, 'users'), limit(300)),
    (id, data) => ({ id, ...data }),
    DEFAULT_TTL_MS,
    forceRefresh
  );
}

export function fetchCachedFolders(forceRefresh = false) {
  return fetchCachedCollection(
    'folders_bounded',
    query(collection(db, 'folders'), limit(200)),
    (id, data) => ({ id, ...data }),
    DEFAULT_TTL_MS,
    forceRefresh
  );
}

export function fetchCachedAssignments(forceRefresh = false) {
  return fetchCachedCollection(
    'assignments_bounded',
    query(collection(db, 'assignments'), orderBy('createdAt', 'desc'), limit(200)),
    (id, data) => ({
      id,
      ...data,
      createdAt: normalizeCreatedAt(data.createdAt)
    }),
    DEFAULT_TTL_MS,
    forceRefresh
  );
}

export function fetchCachedSubmissions(forceRefresh = false) {
  return fetchCachedCollection(
    'submissions_bounded',
    query(collection(db, 'submissions'), orderBy('createdAt', 'desc'), limit(300)),
    (id, data) => {
      if (data.isDeleted) return null;
      return {
        id,
        ...data,
        createdAt: normalizeCreatedAt(data.createdAt)
      };
    },
    DEFAULT_TTL_MS,
    forceRefresh
  );
}

export function fetchCachedNotifications(forceRefresh = false) {
  return fetchCachedCollection(
    'notifications_recent',
    query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(35)),
    (id, data) => ({ id, ...data }),
    2 * 60 * 1000,
    forceRefresh
  );
}

export function fetchCachedRecentSubmissions(forceRefresh = false) {
  return fetchCachedCollection(
    'submissions_recent_35',
    query(collection(db, 'submissions'), orderBy('createdAt', 'desc'), limit(35)),
    (id, data) => (data.isDeleted ? null : { id, ...data }),
    2 * 60 * 1000,
    forceRefresh
  );
}
