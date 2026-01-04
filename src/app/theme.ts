// src/app/theme.ts

import { createTheme } from '@mantine/core';

export const theme = createTheme({
  colors: {
    dark: [
      '#C1C2C5',
      '#A6A7AB',
      '#909296',
      '#5C5F66',
      '#373A40',
      '#2C2E33',
      '#25262B',
      '#151515',
      '#202020',
      '#151515',
    ],
  },
  components: {
    AppShell: {
      styles: () => ({
        header: {
          borderBottom: `0.5px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-9))`,
        },
        navbar: {
          borderRight: `0.5px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-8))`,
        },
      }),
    },
  },
});
