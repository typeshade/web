import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

export const colorModes = ['light', 'dark'];

export const typeshadeTheme = defineTheme({
  name: 'typeshade',
  extends: neutralTheme,
  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: {
      family: 'IBM Plex Sans Variable',
      fallbacks: "'IBM Plex Sans', 'IBM Plex Sans KR', ui-sans-serif, system-ui, sans-serif",
    },
    heading: {
      family: 'IBM Plex Sans Variable',
      fallbacks: "'IBM Plex Sans', 'IBM Plex Sans KR', ui-sans-serif, system-ui, sans-serif",
      weights: { 3: 'semibold', 4: 'semibold' },
    },
    code: {
      family: 'IBM Plex Mono',
      fallbacks: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    },
  },
  tokens: {
    '--color-accent': ['#0958d9', '#1668dc'],
    '--color-on-accent': ['#ffffff', '#ffffff'],
    '--color-text-accent': ['#0958d9', '#4d94f0'],
    '--color-icon-accent': ['#0958d9', '#4d94f0'],
    '--color-background-surface': ['#ffffff', '#141414'],
    '--color-background-body': ['#ffffff', '#141414'],
  },
});
