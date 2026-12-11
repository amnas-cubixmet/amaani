import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const categories=JSON.parse(read('app/seo-categories.json'));
assert.equal(new Set(categories.map(c=>c.slug)).size,categories.length);
assert.equal(new Set(categories.map(c=>c.title)).size,categories.length);
assert.equal(new Set(categories.map(c=>c.intro)).size,categories.length);
for(const c of categories){assert.match(c.slug,/^[a-z-]+$/);assert.ok(c.overview.length>80&&c.qa.length>=2);assert.ok(existsSync(new URL('../public/images/'+c.slug+'.png',import.meta.url)),'Missing image '+c.slug)}
for(const p of ['app/products/page.tsx','app/food-sourcing/page.tsx','app/contact/page.tsx','app/robots.ts','app/sitemap.ts'])assert.ok(existsSync(new URL('../'+p,import.meta.url)),p);
assert.ok(read('app/seo.ts').includes('https://www.globalamaani.com'));
assert.ok(read('next.config.mjs').includes('X-Robots-Tag'));
assert.ok(read('app/TradingHome.tsx').includes('autoPlay muted loop playsInline'));
console.log('SEO source checks passed: '+categories.length+' unique categories; routes, media, canonical configuration, noindex and hero video.');
