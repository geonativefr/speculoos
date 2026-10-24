/*
 * Runs browser-bench.js in one headless Chromium, one page per variant, and prints one JSON line per run.
 * usage (from the clone): node analysis/browser-bench-run.mjs <out dir> <items> <env> <variant>... [--runs n] [--budget ms]
 * Binds no port: the page is served by page.route() from a fake origin (the DevTools kit needs localStorage, which
 * about:blank denies).
 */
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? Number(args[args.indexOf(name) + 1]) : fallback);
const [outDir, items, env, ...rest] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
const variants = rest;
const runs = option('--runs', 5);
const budget = option('--budget', 600000);

const outfile = join(outDir, `browser-bench.${env}.js`);
await build({
  entryPoints: ['analysis/browser-bench.js'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  minify: 'production' === env,
  outfile,
  define: {
    'process.env.NODE_ENV': JSON.stringify(env),
    global: 'globalThis',
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  logLevel: 'warning',
});
const bundle = readFileSync(outfile, 'utf8');

const browser = await chromium.launch({headless: true});
try {
  for (const variant of variants) {
    const page = await browser.newPage();
    page.on('pageerror', (error) => console.error(`${variant}: ${error.message}`));
    await page.route('http://bench.invalid/', (route) => route.fulfill({contentType: 'text/html', body: '<!doctype html><title>bench</title>'}));
    await page.goto('http://bench.invalid/');
    await page.addScriptTag({content: bundle});
    const result = await page.evaluate(([v, n, o]) => window.runBench(v, n, o), [variant, Number(items), {runs, budget}]);
    console.log(JSON.stringify({...result, browser: browser.version()}));
    await page.close();
  }
} finally {
  await browser.close();
}
