import type { TOC } from '@ember/component/template-only';

// A calendar page with a peak on it, and a carabiner clipped to its rings:
// the date, belayed.
const Logo: TOC<{ Element: SVGSVGElement }> = <template>
  <svg
    viewBox="0 0 64 64"
    class="size-12 shrink-0 drop-shadow-sm sm:size-16"
    aria-hidden="true"
    ...attributes
  >
    <rect x="6" y="12" width="46" height="44" rx="8" fill="#fff" />
    <rect
      x="6"
      y="12"
      width="46"
      height="44"
      rx="8"
      fill="none"
      stroke="#1c1917"
      stroke-width="3"
    />
    <path d="M6 20a8 8 0 0 1 8-8h30a8 8 0 0 1 8 8v4H6z" fill="#d4361a" />
    <path d="M12 50 24 32l6 8 6-10 12 20z" fill="#1569a8" />
    <path
      d="M24 32l3.4 4.5-3.4 2-3.2-2zM36 30l3.6 6-3.6 2-3.4-2.2z"
      fill="#fff"
    />
    <rect x="16" y="6" width="4" height="12" rx="2" fill="#1c1917" />
    <rect x="38" y="6" width="4" height="12" rx="2" fill="#1c1917" />
    {{! The carabiner, clipped to the right ring }}
    <g transform="rotate(18 52 18)">
      <rect
        x="45"
        y="2"
        width="13"
        height="26"
        rx="6.5"
        fill="none"
        stroke="#ec4a2c"
        stroke-width="3.5"
      />
      <path d="M46.8 10v10" stroke="#fff" stroke-width="2.2" />
    </g>
  </svg>
</template>;

export default Logo;
