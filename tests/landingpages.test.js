import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const pages = ['index.html', 'hno-erlangen.html', 'kinderhoerdiagnostik-erlangen.html', 'avws-diagnostik-erlangen.html'];
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

for (const f of pages) {
  const html = read(f);
  test(`${f}: one h1, title, description, canonical, parsable JSON-LD`, () => {
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(title.length > 20 && title.length <= 70, `title length ${title.length}`);
    const desc = html.match(/<meta name="description" content="(.*?)">/)[1];
    assert.ok(desc.length >= 80 && desc.length <= 165, `description length ${desc.length}`);
    assert.match(html, /<link rel="canonical" href="https:\/\/dr-mayer-brix\.de\/[^"]*">/);
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    assert.doesNotThrow(() => JSON.parse(ld));
  });
  test(`${f}: booking button and phone link are present, no sticky bar`, () => {
    assert.match(html, /class="cta cta--primary js-open-321med"/);
    assert.match(html, /href="tel:\+499131208899"/);
    assert.doesNotMatch(html, /cta-bar/);
    assert.match(html, /<body data-page="/);
  });
  test(`${f}: local links point to existing files`, () => {
    for (const m of html.matchAll(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g)) {
      assert.ok(existsSync(new URL('../' + m[1], import.meta.url)), `${m[1]} missing`);
    }
  });
}

test('landing pages are in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const f of pages.slice(1)) assert.match(sitemap, new RegExp(f.replace('.', '\\.')));
});

test('practice name is spelled "Mayer-Brix" everywhere', () => {
  for (const f of pages) assert.doesNotMatch(read(f), /Meyer/);
});

test('no health data / URLs go to analytics: page code is neutral', () => {
  for (const f of pages) assert.match(read(f), /data-page="(start|lp\d)"/);
});
