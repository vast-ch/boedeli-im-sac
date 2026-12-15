import { registerCustomStyles, tv, useStyles } from '@frontile/theme';

// Frontile's components, for every instance at once. The colours are in
// frontile.config.mjs; templates pass no classes to Frontile components.

const components = useStyles();

const COLORS = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'danger',
] as const;

type Color = (typeof COLORS)[number];

// A chip that's on: a light tint of its colour, its border, its dark ink.
// Written out in full: Tailwind only builds classes it can read in the source.
const SELECTED: Record<Color, string> = {
  primary:
    'bg-primary-subtle border-primary text-primary-bolder hover:bg-primary-muted hover:border-primary hover:text-primary-bolder active:bg-primary-soft active:border-primary active:text-primary-bolder',
  secondary:
    'bg-secondary-subtle border-secondary text-secondary-bolder hover:bg-secondary-muted hover:border-secondary hover:text-secondary-bolder active:bg-secondary-soft active:border-secondary active:text-secondary-bolder',
  tertiary:
    'bg-tertiary-subtle border-tertiary text-tertiary-bolder hover:bg-tertiary-muted hover:border-tertiary hover:text-tertiary-bolder active:bg-tertiary-soft active:border-tertiary active:text-tertiary-bolder',
  success:
    'bg-success-subtle border-success text-success-bolder hover:bg-success-muted hover:border-success hover:text-success-bolder active:bg-success-soft active:border-success active:text-success-bolder',
  warning:
    'bg-warning-subtle border-warning text-warning-bolder hover:bg-warning-muted hover:border-warning hover:text-warning-bolder active:bg-warning-soft active:border-warning active:text-warning-bolder',
  danger:
    'bg-danger-subtle border-danger text-danger-bolder hover:bg-danger-muted hover:border-danger hover:text-danger-bolder active:bg-danger-soft active:border-danger active:text-danger-bolder',
};

// A chip that's off: the same quiet white for every colour
const RESTING =
  'bg-white border-stone-300 text-stone-700 hover:bg-stone-50 hover:border-stone-400 hover:text-stone-900 active:bg-stone-100 active:border-stone-400 active:text-stone-900 dark:bg-stone-900 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:border-stone-600 dark:hover:text-white dark:active:bg-stone-800';

registerCustomStyles({
  // Filter chips: pills, quiet when off, tinted when on
  toggleButton: tv({
    extend: components.toggleButton,
    base: 'rounded-full font-medium',
    defaultVariants: { size: 'sm', variant: 'outline' },
    compoundVariants: [
      ...COLORS.flatMap((color) => [
        {
          variant: 'outline' as const,
          color,
          isSelected: false,
          class: RESTING,
        },
        {
          variant: 'outline' as const,
          color,
          isSelected: true,
          class: SELECTED[color],
        },
      ]),
    ],
  }),

  button: tv({
    extend: components.button,
    base: 'font-semibold',
  }),

  // Room between the search icon and the text
  input: tv({
    extend: components.input,
    compoundVariants: [{ hasStartContent: true, class: { input: 'ps-10' } }],
  }),

  // The leader picker sits among the filter chips, so it looks like one:
  // the same height, pill, type and colours, tinted once someone is picked
  select: tv({
    extend: components.select,
    compoundVariants: [
      {
        size: 'sm',
        class: {
          input: `h-[31px] rounded-full py-1 font-header text-strong-sm font-medium placeholder:text-stone-700 dark:placeholder:text-stone-300 ${RESTING}`,
          startContent: 'ps-3',
        },
      },
      {
        size: 'sm',
        hasSelection: true,
        class: { input: SELECTED.secondary },
      },
    ],
  }),

  segmentedControl: tv({
    extend: components.segmentedControl,
    slots: {
      base: 'rounded-full',
      indicator: 'rounded-full',
      item: 'rounded-full',
    },
  }),
});
