/**
 * remarkNoApiHardcoded's patterns: bare API, console and Developers hub roots
 * are rejected (each has a zone-aware component); deep links pass.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORBIDDEN_PATTERNS } from './remarkNoApiHardcoded';

const rejected = (url: string) =>
  FORBIDDEN_PATTERNS.some(({ regex }) => regex.test(url));

test('bare roots are rejected', () => {
  for (const url of [
    'https://developers.eu.ovhcloud.com',
    'https://developers.ca.ovhcloud.com/',
    'https://api.eu.ovhcloud.com/',
    'https://api.ca.ovhcloud.com/console/',
    'https://api.eu.ovhcloud.com/console',
    'https://eu.api.ovh.com/',
    'https://api.ovh.com/console/',
    'https://auth.eu.ovhcloud.com/api/createToken?GET=/*',
  ]) {
    assert.ok(rejected(url), url);
  }
});

test('deep links pass', () => {
  for (const url of [
    'https://developers.eu.ovhcloud.com/playground?op=GET%20%2Fme',
    'https://developers.ca.ovhcloud.com/reference/network/dns/',
    'https://api.eu.ovhcloud.com/console/?section=%2Fme&branch=v1#get-/me',
    'https://api.eu.ovhcloud.com/v1/me',
  ]) {
    assert.ok(!rejected(url), url);
  }
});
