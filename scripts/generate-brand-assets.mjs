/**
 * Renders the favicon, app icons and social preview image from the monogram and wallpaper.
 *
 *   npx playwright install chromium   (once)
 *   node scripts/generate-brand-assets.mjs
 */
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;
const svg = await readFile('src/app/icon.svg', 'utf8');
const mark = svg.replace(/<rect width="64" height="64"[^>]*>/, '');
const dataUrl = async (path, type) => `data:${type};base64,${(await readFile(path)).toString('base64')}`;
const wallpaper = await dataUrl('public/wallpapers/night-1920.avif', 'image/avif');
const font = await dataUrl('src/assets/fonts/hanken-grotesk-latin-wght-normal.woff2', 'font/woff2');

const browser = await chromium.launch({ executablePath });

async function render(html, width, height, options = {}) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}svg{display:block}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  const image = await page.screenshot({ omitBackground: true, ...options });
  await page.close();
  return image;
}

const rounded = (size) => `<div style="width:${size}px;height:${size}px">${svg}</div>`;
const square = (size, scale) =>
  `<div style="width:${size}px;height:${size}px;background:#17323f;display:grid;place-items:center"><div style="width:${size * scale}px">${mark}</div></div>`;

await writeFile('public/icons/icon-192.png', await render(rounded(192), 192, 192));
await writeFile('public/icons/icon-512.png', await render(rounded(512), 512, 512));
await writeFile('public/icons/icon-maskable-512.png', await render(square(512, 0.72), 512, 512));
await writeFile('src/app/apple-icon.png', await render(square(180, 0.86), 180, 180));

// An .ico file is a small directory followed by the PNGs themselves.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => render(rounded(size), size, size)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images[i].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[i].length;
});
await writeFile('src/app/favicon.ico', Buffer.concat([header, ...images]));

const preview = `
<style>
  @font-face { font-family: Hanken; src: url(${font}); font-weight: 100 900 }
  body { width: 1200px; height: 630px; font-family: Hanken; color: #eef5f5;
         background: url(${wallpaper}) 50% 62% / cover; }
  main { padding: 74px 80px; }
  h1 { font-size: 104px; line-height: 1; font-weight: 700; letter-spacing: -0.035em; margin-top: 38px }
  p { font-size: 36px; line-height: 1.3; font-weight: 500; margin-top: 20px; color: #c9d8da }
</style>
<main><div style="width:84px;margin-left:-14px">${mark}</div><h1>Sukhad Sahay</h1>
<p>I write software, and I know<br>the servers it runs on.</p></main>`;
await writeFile(
  'public/opengraph-image.jpg',
  await render(preview, 1200, 630, { type: 'jpeg', quality: 86, omitBackground: false }),
);

await browser.close();
