/**
 * The trailing-slash script: which paths it rewrites, and its injection into a
 * 404 page by scripts/combine-builds.ts.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  injectTrailingSlashScript,
  trailingSlashScript,
} from './trailing-slash-script';

/** Runs the script against a fake `location`; returns the replace() target. */
function redirectFor(pathname: string, search = '', hash = '') {
  let target: string | undefined;
  const location = {
    pathname,
    search,
    hash,
    replace: (url: string) => {
      target = url;
    },
  };
  new Function('location', trailingSlashScript)(location);
  return target;
}

test('strips the trailing slash of a locale-prefixed page, keeping query and hash', () => {
  assert.equal(
    redirectFor('/fr/guides/web-cloud/foo/', '?from=EU', '#step-2'),
    '/fr/guides/web-cloud/foo?from=EU#step-2',
  );
  assert.equal(redirectFor('/en/guides/foo//'), '/en/guides/foo');
});

test('leaves canonical URLs, locale roots and the site root alone', () => {
  for (const pathname of ['/fr/guides/foo', '/fr/', '/en/', '/', '/xx/foo/']) {
    assert.equal(redirectFor(pathname), undefined, pathname);
  }
});

const PAGE =
  '<!doctype html>\n<html lang="fr">\n  <head><meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width">\n' +
  '<title>404</title></head><body></body></html>';
const TAG = `<script>${trailingSlashScript}</script>`;

test('injects the script right after <meta charset>', () => {
  const html = injectTrailingSlashScript(PAGE);
  assert.ok(html.includes(`<meta charset="utf-8">\n${TAG}\n<meta name`));
  assert.equal(html.split(TAG).length - 1, 1);
});

test('injects it once, however many times the step runs', () => {
  const once = injectTrailingSlashScript(PAGE);
  assert.equal(injectTrailingSlashScript(once), once);
});

test('falls back to the start of <head> without <meta charset>', () => {
  const html = injectTrailingSlashScript(
    '<html><head data-x="1"><title>404</title></head></html>',
  );
  assert.ok(html.startsWith(`<html><head data-x="1">\n${TAG}<title>`));
});

test('fails on a page without <head>', () => {
  assert.throws(() => injectTrailingSlashScript('<p>404</p>'), /No <head>/);
});
