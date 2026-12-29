import localFont from 'next/font/local';

export const hanken = localFont({
  src: '../assets/fonts/hanken-grotesk-latin-wght-normal.woff2',
  variable: '--font-hanken',
  weight: '100 900',
  display: 'swap',
});

export const jetbrains = localFont({
  src: '../assets/fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jetbrains',
  weight: '100 800',
  display: 'swap',
  preload: false,
});
