export const SEEN_NEWS_STORAGE_KEY = 'viva_plus_seen_news_v1';
export const MAX_SEEN_NEWS = 200;

export function normalizeNewsTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function loadSeenNewsTitles(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        const key = normalizeNewsTitle(item);
        if (key && !seen.has(key)) {
          seen.add(key);
          out.push(key);
        }
      }
    }
    return out.slice(-MAX_SEEN_NEWS);
  } catch {
    return [];
  }
}

export function mergeSeenNewsTitles(
  existing: string[],
  newlySeen: string[],
  max = MAX_SEEN_NEWS,
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const raw of [...existing, ...newlySeen]) {
    const key = normalizeNewsTitle(raw);
    if (key && !seen.has(key)) {
      seen.add(key);
      merged.push(key);
    }
  }
  return merged.length > max ? merged.slice(merged.length - max) : merged;
}

export function pickUnseenNews<T extends { title: string }>(
  items: T[],
  seenTitles: string[],
  limit: number,
  allowRepeats: boolean,
): {
  visible: T[];
  newlySeen: string[];
  unseenRemaining: number;
  allSeen: boolean;
} {
  const cap = Math.max(0, limit);
  if (allowRepeats) {
    const visible = items.slice(0, cap);
    return {
      visible,
      newlySeen: [],
      unseenRemaining: Math.max(0, items.length - visible.length),
      allSeen: false,
    };
  }

  const seenSet = new Set(seenTitles.map(normalizeNewsTitle).filter(Boolean));
  const uniquePool: T[] = [];
  const poolKeys = new Set<string>();

  for (const item of items) {
    const key = normalizeNewsTitle(item.title);
    if (!key || poolKeys.has(key)) continue;
    poolKeys.add(key);
    if (!seenSet.has(key)) {
      uniquePool.push(item);
    }
  }

  const visible = uniquePool.slice(0, cap);
  const newlySeen = visible.map((i) => normalizeNewsTitle(i.title)).filter(Boolean);
  const unseenRemaining = Math.max(0, uniquePool.length - visible.length);

  return {
    visible,
    newlySeen,
    unseenRemaining,
    allSeen: items.length > 0 && visible.length === 0,
  };
}
