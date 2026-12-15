import type { TOC } from '@ember/component/template-only';

// Bödeli im SAC: a sack, and a peak sticking out of it. The same drawing as
// public/favicon.svg and public/pwa-icon.svg.
const Logo: TOC<{ Element: SVGSVGElement }> = <template>
  <svg
    viewBox="0 0 64 64"
    class="size-12 shrink-0 drop-shadow-sm sm:size-16"
    aria-hidden="true"
    ...attributes
  >
    {{! The peak, sticking out of the open sack }}
    <path
      d="M16 31 29 4l6.5 10L40 8l9 23z"
      fill="#1569a8"
      stroke="#1c1917"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <path
      d="M29 4l4.6 7.7-3 1.6-3.2-2.4-3 1.4zM40 8l3.4 5.6-2.4 1.2-2.2-1.6-1.6.8z"
      fill="#fff"
    />
    {{! The sack: body, ruffled mouth, the cord round its neck }}
    <path
      d="M23 34C9 39 4 51 9 56.5 13 61 51 61 55 56.5 60 51 55 39 41 34z"
      fill="#d4361a"
      stroke="#1c1917"
      stroke-width="3"
      stroke-linejoin="round"
    />
    <path
      d="M15 33.5Q17 25 23.5 29.5 27 23.5 32 29 37 23.5 40.5 29.5 47 25 49 33.5z"
      fill="#d4361a"
      stroke="#1c1917"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <path
      d="M14 50c1-6 5-10 9-12"
      fill="none"
      stroke="#ef7a5f"
      stroke-width="3"
      stroke-linecap="round"
    />
    <rect x="19" y="31.5" width="26" height="5" rx="2.5" fill="#1c1917" />
    <path
      d="M38 36c1 4 4 6 7 6.5M38 36c-1 4.5 0 7.5 2 9.5"
      fill="none"
      stroke="#1c1917"
      stroke-width="2.2"
      stroke-linecap="round"
    />
  </svg>
</template>;

export default Logo;
