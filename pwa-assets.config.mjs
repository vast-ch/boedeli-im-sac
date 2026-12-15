// The app icons (PNG sizes for Android, iOS and Windows), made from
// public/pwa-icon.svg at build time by vite-plugin-pwa
import {
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config';

const night = { background: '#e0f2fe' };

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: night },
    apple: { ...minimal2023Preset.apple, resizeOptions: night },
  },
  images: ['public/pwa-icon.svg'],
});
