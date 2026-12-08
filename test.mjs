import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_AGENTS,
  DIRECT_AGENTS,
  PASTE_AGENTS,
  buildAgentUrl,
  buildWeidianUrl,
  convertToAllAgents,
  extractWeidianId,
} from './index.mjs';

const SAMPLE_ID = '7925470160';

test('specification covers 16 unique active agents with zero affiliate parameters', () => {
  assert.equal(DIRECT_AGENTS.length, 14);
  assert.equal(PASTE_AGENTS.length, 2);
  assert.equal(ALL_AGENTS.length, 16);
  assert.equal(new Set(ALL_AGENTS.map((a) => a.key)).size, 16);

  for (const agent of DIRECT_AGENTS) {
    const built = buildAgentUrl(agent.key, SAMPLE_ID);
    assert.ok(built, `missing URL for ${agent.key}`);
    assert.equal(extractWeidianId(built), SAMPLE_ID, `round-trip failed for ${agent.key}`);
    assert.ok(!/affcode|inviteCode|ref=/i.test(built), `unexpected referral param in ${built}`);
  }
});

test('extractWeidianId handles Weidian URLs, shop subdomains, aliases, and strips referral params', () => {
  assert.equal(extractWeidianId(SAMPLE_ID), SAMPLE_ID);
  assert.equal(extractWeidianId(`https://weidian.com/item.html?itemID=${SAMPLE_ID}`), SAMPLE_ID);
  assert.equal(extractWeidianId(`https://shop1676914423.v.weidian.com/item.html?itemId=${SAMPLE_ID}`), SAMPLE_ID);
  assert.equal(extractWeidianId(`https://oopbuy.com/product/weidian/${SAMPLE_ID}?inviteCode=abc123`), SAMPLE_ID);
  assert.equal(
    extractWeidianId(`https://m.oopbuy.com/pages/goods/details?channelId=weidian&spuNo=${SAMPLE_ID}`),
    SAMPLE_ID,
  );
  assert.equal(
    extractWeidianId(`https://www.mycnbox.com/goodsDetail?mallType=weidian&itemId=${SAMPLE_ID}`),
    SAMPLE_ID,
  );
});

test('rejects spoofed hosts, non-Weidian marketplaces, and malformed inputs', () => {
  const invalid = [
    '',
    '123',
    '../etc/passwd',
    `https://weidian.com.evil.example/item.html?itemID=${SAMPLE_ID}`,
    `https://user@weidian.com/item.html?itemID=${SAMPLE_ID}`,
    `https://joyagoo.com/product?id=${SAMPLE_ID}&platform=TAOBAO`,
    `https://usfans.com/product/2/${SAMPLE_ID}`,
    `https://item2.kakobuy.com/item/details?url=https://evil.example/item.html?itemID=${SAMPLE_ID}`,
  ];
  for (const bad of invalid) {
    assert.equal(extractWeidianId(bad), null, `should reject ${bad}`);
  }
  assert.equal(buildAgentUrl('unknown', SAMPLE_ID), null);
  assert.equal(buildWeidianUrl('not-an-id'), null);
});

test('convertToAllAgents returns clean weidian URL and all 14 direct agent URLs', () => {
  const res = convertToAllAgents(`https://item2.kakobuy.com/item/details?url=${encodeURIComponent(buildWeidianUrl(SAMPLE_ID))}`);
  assert.ok(res);
  assert.equal(res.id, SAMPLE_ID);
  assert.equal(res.weidian, `https://weidian.com/item.html?itemID=${SAMPLE_ID}`);
  assert.equal(Object.keys(res.links).length, 14);
});
