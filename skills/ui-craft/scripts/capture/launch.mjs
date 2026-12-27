// Launch a browser for capture. Playwright's own Chromium first; if that build is not downloaded,
// fall back to an installed Chrome or Edge so visual checks still work.

// Lets WebGL render in software where headless Chromium has no GPU; ignored when one is available.
const ARGS = ['--enable-unsafe-swiftshader'];
const CHANNELS = [undefined, 'chrome', 'msedge'];

/** Resolves to { browser, channel }; channel is undefined for Playwright's own Chromium. */
export async function launchBrowser(chromium, channels = CHANNELS) {
  let firstError;
  for (const channel of channels) {
    try {
      const browser = await chromium.launch({ args: ARGS, ...(channel && { channel }) });
      return { browser, channel };
    } catch (error) {
      firstError ??= error;
    }
  }
  throw firstError;
}
