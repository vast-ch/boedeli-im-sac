// Frontile's theme for Bödeli im SAC: a clear mountain day. Light by default,
// dark at night (<html class="dark">, set in index.html from the system).
//   primary    alpenglow red   the main actions, what you picked
//   secondary  glacier blue    links, dates
//   success    pine green      sign-up open, what you're interested in
//   warning    sun amber       waiting list, deadline soon
//   danger     red             booked out
// The other colours are Frontile's own.
import { frontile } from '@frontile/theme/plugin';

// Tailwind's steps as Frontile's levels: light fills to dark inks...
const light = (c) => ({
  subtle: c[50],
  muted: c[100],
  soft: c[200],
  mild: c[400],
  DEFAULT: c[600],
  firm: c[700],
  strong: c[800],
  bolder: c[900],
});

// ...and the other way round at night
const dark = (c) => ({
  subtle: c[950],
  muted: c[900],
  soft: c[800],
  mild: c[600],
  DEFAULT: c[500],
  firm: c[400],
  strong: c[300],
  bolder: c[200],
});

const alpenglow = {
  50: '#fff3f0',
  100: '#ffe3dc',
  200: '#ffc6b8',
  300: '#ff9e88',
  400: '#f86f53',
  500: '#ec4a2c',
  600: '#d4361a',
  700: '#b02a13',
  800: '#8c2414',
  900: '#742316',
  950: '#3f0e07',
};

const glacier = {
  50: '#f0f7fc',
  100: '#dceefa',
  200: '#b8dcf4',
  300: '#83c3ea',
  400: '#47a3dc',
  500: '#2285c7',
  600: '#1569a8',
  700: '#135488',
  800: '#144870',
  900: '#163d5e',
  950: '#0e273e',
};

// Deep enough to read as text on white (Frontile's own green is a pale lime)
const pine = {
  50: '#effaf3',
  100: '#d8f3e1',
  200: '#b4e6c7',
  300: '#82d2a5',
  400: '#4db67f',
  500: '#2a9a63',
  600: '#1c7d4f',
  700: '#186441',
  800: '#165036',
  900: '#13422e',
  950: '#09251a',
};

export default frontile({
  defaultTheme: 'light',
  themes: {
    light: {
      colors: {
        primary: light(alpenglow),
        secondary: light(glacier),
        success: light(pine),
      },
    },
    dark: {
      colors: {
        primary: dark(alpenglow),
        secondary: dark(glacier),
        success: dark(pine),
      },
    },
  },
});
