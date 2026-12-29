export const SEEN_YT_STORAGE_KEY = 'viva_plus_seen_videos_yt_v1';
export const SEEN_TT_STORAGE_KEY = 'viva_plus_seen_videos_tt_v1';
export const MAX_SEEN_VIDEOS = 200;

export const TIKTOK_TOPIC_QUERIES: readonly string[] = [
  'tiktok angola viral danca',
  'futebol skills golos tiktok viral',
  'comedia angola tiktok shorts',
  'kizomba kuduro afro house tiktok',
  'amapiano danca viral tiktok',
];

export function loadSeenVideoIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        const clean = item.trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          out.push(clean);
        }
      }
    }
    return out.slice(-MAX_SEEN_VIDEOS);
  } catch {
    return [];
  }
}

export function mergeSeenVideoIds(
  existing: string[],
  newlySeen: string[],
  max = MAX_SEEN_VIDEOS,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [...existing, ...newlySeen]) {
    const clean = raw.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out.length > max ? out.slice(out.length - max) : out;
}

export function pickUnseenVideos<T extends { id: string }>(
  items: T[],
  seenIds: string[],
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

  const seenSet = new Set(seenIds.map((s) => s.trim()).filter(Boolean));
  const poolKeys = new Set<string>();
  const uniqueUnseen: T[] = [];

  for (const item of items) {
    const key = item.id.trim();
    if (!key || poolKeys.has(key)) continue;
    poolKeys.add(key);
    if (!seenSet.has(key)) {
      uniqueUnseen.push(item);
    }
  }

  const visible = uniqueUnseen.slice(0, cap);
  const newlySeen = visible.map((i) => i.id.trim()).filter(Boolean);
  const unseenRemaining = Math.max(0, uniqueUnseen.length - visible.length);

  return {
    visible,
    newlySeen,
    unseenRemaining,
    allSeen: items.length > 0 && visible.length === 0,
  };
}

export function nextTopicIndex(currentIndex: number, total = TIKTOK_TOPIC_QUERIES.length): number {
  if (total <= 0) return 0;
  return (Math.max(0, currentIndex) + 1) % total;
}
