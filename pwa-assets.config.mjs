// The app icons (PNG sizes for Android, iOS and Windows), made from
// public/pwa-icon.svg at build time by vite-plugin-pwa
import {
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config';

// The sky behind, and no padding: public/pwa-icon.svg has its own margin
const sky = { background: '#e0f2fe' };

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: sky },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: sky },
  },
  images: ['public/pwa-icon.svg'],
});
