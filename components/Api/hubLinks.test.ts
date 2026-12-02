/**
 * The addresses behind <Api> and <ApiLink>: the Developers hub's playground
 * and home page for the OVHcloud API, the Kimsufi / So you Start consoles for
 * the other two brands.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hubHomeHref, playgroundHref } from './hubLinks';
import { sysHref } from './sysBrand';

test('playground link: method + route, encoded as the hub encodes its "Try it" links', () => {
  assert.equal(
    playgroundHref('eu', 'GET', '/me/marketing'),
    'https://developers.eu.ovhcloud.com/playground?op=GET%20%2Fme%2Fmarketing',
  );
});

test('playground link: the method is upper-cased, the zone picks the hub', () => {
  assert.equal(
    playgroundHref('ca', 'post', '/me/sshKey'),
    'https://developers.ca.ovhcloud.com/playground?op=POST%20%2Fme%2FsshKey',
  );
});

test('playground link: MDX escapes are dropped, braces are kept', () => {
  const expected =
    'https://developers.eu.ovhcloud.com/playground?op=GET%20%2Fdedicated%2Fserver%2F%7BserviceName%7D';
  assert.equal(
    playgroundHref('eu', 'GET', '/dedicated/server/\\{serviceName\\}'),
    expected,
  );
  assert.equal(
    playgroundHref('eu', 'GET', '/dedicated/server/{serviceName}'),
    expected,
  );
});

test('hub home page per zone', () => {
  assert.equal(hubHomeHref('eu'), 'https://developers.eu.ovhcloud.com/');
  assert.equal(hubHomeHref('ca'), 'https://developers.ca.ovhcloud.com/');
});

test('Kimsufi / So you Start: operation, section and home links', () => {
  assert.equal(
    sysHref(
      'ks-eu',
      '/dedicated/server',
      '/dedicated/server/\\{serviceName\\}',
      'get',
    ),
    'https://eu.api.kimsufi.com/console/#/dedicated/server/%7BserviceName%7D~GET',
  );
  assert.equal(
    sysHref('sys-ca', '/dedicated/server'),
    'https://ca.api.soyoustart.com/console/#/dedicated/server',
  );
  assert.equal(sysHref('ks-ca'), 'https://ca.api.kimsufi.com/console/');
});
