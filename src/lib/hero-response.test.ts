import assert from "node:assert/strict";
import { test } from "node:test";
import { heroLinkHeader, prioritizeLcpImage } from "./hero-response.ts";

const html = `<!DOCTYPE html><html lang="en"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><link rel="stylesheet" href="/assets/styles.css"/><link rel="modulepreload" href="/assets/index.js"/><link rel="canonical" href="https://www.hempstonhome.com"/><link rel="preload" as="image" href="/images/heroes/glen-haven-oak-island-kitchen-800.avif" imageSrcSet="/images/heroes/glen-haven-oak-island-kitchen-480.avif 480w, /images/heroes/glen-haven-oak-island-kitchen-800.avif 800w" imageSizes="100vw" type="image/avif" fetchPriority="high"/></head><body><script type="module" async="" src="/assets/index.js"></script></body></html>`;

test("the hero preload moves ahead of scripts and scripts yield priority", () => {
  const next = prioritizeLcpImage(html);
  const preloadAt = next.html.indexOf('rel="preload" as="image"');
  const scriptAt = next.html.indexOf('rel="modulepreload"');
  assert.ok(preloadAt > 0 && preloadAt < scriptAt);
  assert.match(next.html, /<link fetchpriority="low" rel="modulepreload"/);
  assert.match(next.html, /<script fetchpriority="low" type="module" src=/);
  assert.doesNotMatch(next.html, /<script[^>]*async/);
  assert.equal(next.html.match(/rel="preload" as="image"/g)?.length, 1);
  assert.equal(
    next.link,
    '</images/heroes/glen-haven-oak-island-kitchen-800.avif>; rel="preload"; as="image"; fetchpriority="high"; imagesrcset="/images/heroes/glen-haven-oak-island-kitchen-480.avif 480w, /images/heroes/glen-haven-oak-island-kitchen-800.avif 800w"; imagesizes="100vw"; type="image/avif"',
  );
});

test("a third-party image is not preloaded from the response header", () => {
  assert.equal(
    heroLinkHeader('<link rel="preload" as="image" href="https://cdn.example/hero.avif"/>'),
    null,
  );
});
