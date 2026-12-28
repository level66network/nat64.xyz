// Builds the site and checks the output. Run: node --test tests/*.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync, cpSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HUGO = process.env.HUGO ?? 'hugo';
// Expectations come from the data file, so adding a provider needs no test change.
const providers = readFileSync('data/providers.yaml', 'utf8').split(/^(?=- name:)/m).filter((block) => block.startsWith('- name:'));
const monitored = providers.filter((block) => /^  monitors:/m.test(block));
const prefixes = providers.join('').match(/[0-9a-f:]+::\/96/g);
let out;
let html;

before(() => {
  out = mkdtempSync(join(tmpdir(), 'nat64-'));
  execFileSync(HUGO, ['--minify', '-d', out], { stdio: 'pipe' });
  html = readFileSync(join(out, 'index.html'), 'utf8');
});
after(() => rmSync(out, { recursive: true, force: true }));

const read = (file) => readFileSync(join(out, file), 'utf8');

test('should load no assets from third parties', () => {
  const assets = [...html.matchAll(/<(?:script|img)[^>]*\ssrc="?([^"\s>]+)|<link[^>]*rel="?(?:stylesheet|preload|icon)[^>]*href="?([^"\s>]+)/g)];
  assert.ok(assets.length > 0);
  for (const [, src, href] of assets) assert.match(src ?? href, /^(\/|https:\/\/nat64\.xyz\/)/);
});

test('should list every provider with its prefixes', () => {
  assert.equal(html.match(/<tr role="?row"? class="?provider/g)?.length, providers.length);
  assert.equal(html.match(/\sdata-copy[\s>]/g)?.length, providers.length);
  for (const value of prefixes) {
    assert.ok(html.includes(value), value);
  }
});

test('should link website and terms of exactly the providers that have them', () => {
  const terms = providers.flatMap((block) => block.match(/^  terms: (\S+)/m)?.[1] ?? []);
  assert.ok(terms.length > 0);
  assert.equal(html.match(/>TOS<\/a>/g)?.length, terms.length);
  assert.equal(html.match(/>Website<\/a>/g)?.length, providers.filter((block) => /^  url:/m.test(block)).length);
  assert.equal(read('llms.txt').match(/\[Terms\]\(/g)?.length, terms.length);
  for (const url of terms) {
    assert.ok(html.includes(url), url);
    assert.ok(read('llms.txt').includes(`[Terms](${url})`), url);
  }
});

test('should carry title, description, canonical and one h1', () => {
  assert.match(html, /<title>[^<]*NAT64[^<]*<\/title>/);
  assert.match(html, /<meta name="?description"? content=/);
  assert.match(html, /<link rel="?canonical"? href="?https:\/\/nat64\.xyz\//);
  assert.equal(html.match(/<h1[\s>]/g).length, 1);
});

test('should embed valid JSON-LD listing the providers', () => {
  const json = html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1];
  const data = JSON.parse(json);
  assert.equal(data['@type'], 'ItemList');
  assert.equal(data.itemListElement.length, providers.length);
});

test('should publish robots.txt, sitemap and llms.txt', () => {
  assert.match(read('robots.txt'), /Sitemap: https:\/\/nat64\.xyz\/sitemap\.xml/);
  assert.ok(existsSync(join(out, 'sitemap.xml')));
  assert.match(read('llms.txt'), /2001:67c:2960:6464::\/96/);
});

test('should say who runs the list and that they are listed', () => {
  assert.match(html, /Run by <a[^>]*>level66\.network<\/a>, which is also one of the listed providers/);
});

test('should keep hex colours inside the token file', () => {
  const dir = 'themes/nat64.xyz/assets/css';
  for (const file of readdirSync(dir).filter((name) => name !== 'tokens.css')) {
    assert.doesNotMatch(readFileSync(join(dir, file), 'utf8'), /#[0-9a-f]{3,8}\b/i, file);
  }
});

test('should link monitored providers to their monitors', () => {
  assert.equal(html.match(/data-monitors="?\d+(,\d+)*/g)?.length ?? 0, monitored.length);
  assert.match(html, /loaded by your browser from UptimeRobot/);
});

test('should serve and link a favicon.ico', () => {
  const icon = readFileSync(join(out, 'favicon.ico'));
  assert.equal(icon.readUInt16LE(2), 1, 'ICO type');
  assert.match(html, /<link rel="?icon"? href="?\/favicon\.ico/);
});

test('should use Markdown links in llms.txt', () => {
  assert.match(read('llms.txt'), /\[[^\]]+\]\(https:\/\/[^)]+\)/);
});

test('should build with a provider that has only the required fields', () => {
  const copy = mkdtempSync(join(tmpdir(), 'nat64-min-'));
  try {
    for (const path of ['hugo.toml', 'content', 'data', 'themes']) cpSync(path, join(copy, path), { recursive: true });
    appendFileSync(join(copy, 'data/providers.yaml'), '- name: Minimal\n  location: Nowhere\n  dns64: ["2001:db8::64"]\n  prefixes: ["2001:db8:64::/96"]\n');
    execFileSync(HUGO, ['-s', copy, '-d', join(copy, 'public')], { stdio: 'pipe' });
    assert.match(readFileSync(join(copy, 'public/index.html'), 'utf8'), /2001:db8:64::\/96/);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});
