import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadSeenVideoIds,
  mergeSeenVideoIds,
  nextTopicIndex,
  pickUnseenVideos,
  TIKTOK_TOPIC_QUERIES,
} from './videoFeed.ts';

test('loadSeenVideoIds safely parses JSON and deduplicates', () => {
  assert.deepEqual(loadSeenVideoIds(null), []);
  assert.deepEqual(loadSeenVideoIds('{bad'), []);
  assert.deepEqual(loadSeenVideoIds(JSON.stringify(['v1', ' v1 ', 'v2', 123])), ['v1', 'v2']);
});

test('mergeSeenVideoIds enforces uniqueness and max cap', () => {
  assert.deepEqual(mergeSeenVideoIds(['v1', 'v2'], ['v2', 'v3', 'v4'], 3), ['v2', 'v3', 'v4']);
});

test('pickUnseenVideos rotates unseen batches without repeating', () => {
  const pool = [
    { id: 'yt1', title: 'A' },
    { id: 'yt2', title: 'B' },
    { id: 'yt3', title: 'C' },
    { id: 'yt4', title: 'D' },
  ];
  const r1 = pickUnseenVideos(pool, [], 2, false);
  assert.deepEqual(r1.visible.map((v) => v.id), ['yt1', 'yt2']);
  assert.equal(r1.unseenRemaining, 2);
  assert.equal(r1.allSeen, false);

  const r2 = pickUnseenVideos(pool, r1.newlySeen, 2, false);
  assert.deepEqual(r2.visible.map((v) => v.id), ['yt3', 'yt4']);
  assert.equal(r2.unseenRemaining, 0);
  assert.equal(r2.allSeen, false);

  const seenAll = mergeSeenVideoIds(r1.newlySeen, r2.newlySeen);
  const r3 = pickUnseenVideos(pool, seenAll, 2, false);
  assert.equal(r3.visible.length, 0);
  assert.equal(r3.allSeen, true);
});

test('pickUnseenVideos allows repeats in search mode', () => {
  const pool = [{ id: 't1' }, { id: 't2' }];
  const r = pickUnseenVideos(pool, ['t1', 't2'], 6, true);
  assert.equal(r.visible.length, 2);
  assert.equal(r.allSeen, false);
  assert.equal(r.newlySeen.length, 0);
});

test('nextTopicIndex wraps cleanly around TikTok viral topics', () => {
  assert.equal(nextTopicIndex(0, TIKTOK_TOPIC_QUERIES.length), 1);
  assert.equal(nextTopicIndex(TIKTOK_TOPIC_QUERIES.length - 1, TIKTOK_TOPIC_QUERIES.length), 0);
});
