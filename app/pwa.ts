import { registerSW } from 'virtual:pwa-register';

// The service worker: offline use, and updates. A new release installs in
// the background and reloads the app (registerType 'autoUpdate' in
// vite.config.mjs). The browser looks for one when the app opens; an app
// left open on a phone for days also looks once a day, and when it comes
// back to the screen after a day away.
const DAY = 24 * 60 * 60 * 1000;

registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    if (!registration) return;

    let checked = Date.now();
    const check = async () => {
      checked = Date.now();
      // Offline it fails, and the version we have stays: fine
      await registration.update().catch(() => undefined);
    };

    setInterval(() => void check(), DAY);
    document.addEventListener('visibilitychange', () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - checked > DAY
      ) {
        void check();
      }
    });
  },
});
