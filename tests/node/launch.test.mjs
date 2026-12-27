// Browser fallback order for capture.mjs, with a fake launcher.
import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBrowser } from '../../skills/ui-craft/scripts/capture/launch.mjs';

const fake = (available) => ({
  launch: async ({ channel, args }) => {
    if (!available.includes(channel)) throw new Error(`no ${channel ?? 'bundled'}`);
    return { channel, args };
  },
});

test('prefers the bundled Chromium, with software WebGL allowed', async () => {
  const { browser, channel } = await launchBrowser(fake([undefined, 'chrome']));
  assert.equal(channel, undefined);
  assert.deepEqual(browser.args, ['--enable-unsafe-swiftshader']);
});

test('falls back to installed Chrome, then Edge', async () => {
  assert.equal((await launchBrowser(fake(['chrome', 'msedge']))).channel, 'chrome');
  assert.equal((await launchBrowser(fake(['msedge']))).channel, 'msedge');
});

test('reports the bundled browser error when nothing launches', async () => {
  await assert.rejects(launchBrowser(fake([])), /no bundled/);
});
