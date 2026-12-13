import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const ALLOWED_URL =
  /https:\/\/(policies\.google\.com\/privacy|smartcall1\.github\.io\/aicasoft-policy\/[a-z0-9-]+\/|aero-voyage-api\.aica\.workers\.dev\/account\/delete)(?![\w\-@]|\.\w)/g;

test('tilemerge/index.html contains the required identifiers and facts', () => {
  const html = read('tilemerge/index.html');
  for (const s of [
    '2048 숫자합치기',
    '2048 Slide',
    'kr.aicasoft.tilemerge',
    '더퍼스트타이탄',
    'support@aicasoft.app',
    'Google AdMob',
    '배너·전면·보상형',
    'banner, interstitial and rewarded',
    'remove_ads',
    'allowBackup=false',
    'https://policies.google.com/privacy',
    'https://smartcall1.github.io/aicasoft-policy/tilemerge/',
  ]) {
    assert.ok(html.includes(s), `tilemerge/index.html: '${s}' missing`);
  }
});

test('tilemerge/index.html has valid structure, links, and no disallowed URLs or template leftovers', () => {
  const rel = 'tilemerge/index.html';
  const filePath = join(root, rel);
  const html = read(rel);
  for (const bad of ['{{', '}}', 'TODO', '[앱 이름]', 'className', '{name}', '<script', '<iframe']) {
    assert.ok(!html.includes(bad), `${rel}: '${bad}' still present`);
  }
  const stripped = html.replace(/<style>[\s\S]*?<\/style>/, '').replace(ALLOWED_URL, '');
  assert.ok(!/https?:\/\//i.test(stripped), `${rel}: disallowed external URL present`);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta charset="utf-8">/i);
  assert.match(html, /<meta name="viewport" content="[^"]*width=device-width/);
  assert.match(html, /<footer><p>The First Titan \(AICA SOFT\)<\/p><\/footer>/);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (u.startsWith('mailto:')) continue;
    assert.ok(!/^[a-z]+:|^\//.test(u), `${rel}: disallowed link ${u}`);
    let target = resolve(dirname(filePath), u.split('#')[0]);
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    assert.ok(existsSync(target), `${rel}: broken link ${u}`);
  }
});

test('first page index.html links to tilemerge/ with valid metadata', () => {
  const html = read('index.html');
  assert.match(html, /href="tilemerge\/"/);
  assert.match(html, /<html lang="ko">/);
  assert.match(html, /<footer><p>더퍼스트타이탄 \(서비스명 AICA SOFT\)<\/p><\/footer>/);
});
