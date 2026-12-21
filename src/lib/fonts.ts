import { Alexandria, Cairo, Epilogue, IBM_Plex_Sans_Arabic, Inter } from 'next/font/google';

// Self-hosted at build time by next/font: no request to Google, no layout shift.
export const epilogue = Epilogue({ subsets: ['latin'], variable: '--font-epilogue', display: 'swap' });
export const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
export const alexandria = Alexandria({ subsets: ['arabic'], variable: '--font-alexandria', display: 'swap' });
export const cairo = Cairo({ subsets: ['arabic'], variable: '--font-cairo', display: 'swap' });
export const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['500', '600'],
  variable: '--font-ibm-arabic',
  display: 'swap',
  preload: false,
});

export const fontVariables = [epilogue, inter, alexandria, cairo, ibmArabic].map((f) => f.variable).join(' ');
