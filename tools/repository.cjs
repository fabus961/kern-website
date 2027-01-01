// README banner. Install the exact export tools with npm ci --prefix tools.
'use strict';

const { mkdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const sharp = require('sharp');

const file = name => join(__dirname, '..', name);
const asset = name => file('dist/assets/' + name);
const css = readFileSync(file('dist/site.css'), 'utf8');
const home = readFileSync(file('src/home.html'), 'utf8');
const width = 1600, height = 460, scale = 2;

function color(id) {
  const match = css.match(new RegExp('--' + id + ':\\s*(#[0-9a-f]{6})', 'i'));
  if (!match) throw Error('Fehlende CSS-Farbe ' + id);
  return match[1];
}
const bg = color('bg'), mint = color('mint'), ink = color('ink');

async function svg(context, markup, x, y, w, h) {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    ${markup}
  </svg>`;
  const image = await sharp(Buffer.from(source), { density: scale * 72 }).png().toBuffer();
  context.drawImage(await loadImage(image), x, y, w, h);
}

async function backdrop(ctx, ledger) {
  await svg(ctx, `
    <defs>
      <radialGradient id="glow">
        <stop stop-color="#12372c"/>
        <stop offset="1" stop-color="${bg}"/>
      </radialGradient>
      <pattern id="grid" width="58" height="58" patternUnits="userSpaceOnUse">
        <path d="M58 0H0V58" fill="none" stroke="#a0fad2" stroke-opacity=".15"/>
      </pattern>
      <linearGradient id="fade">
        <stop offset=".18" stop-color="${bg}"/>
        <stop offset=".71" stop-color="${bg}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="${bg}"/>
    <ellipse cx="1180" cy="230" rx="730" ry="450" fill="url(#glow)"/>
    <rect width="100%" height="100%" fill="url(#grid)"/>
    <rect width="100%" height="100%" fill="url(#fade)"/>
  `, 0, 0, width, height);

  const img = await loadImage(await sharp(asset(ledger ? 'ledger.webp' : 'core.webp'))
    .modulate({ hue: 15, saturation: 0.89 }).png().toBuffer());
  const layer = createCanvas(img.width, img.height);
  const art = layer.getContext('2d');
  art.drawImage(img, 0, 0);
  const mask = art.createLinearGradient(0, 0, img.width, 0);
  mask.addColorStop(0, '#0000');
  mask.addColorStop(0.13, '#000');
  mask.addColorStop(0.89, '#000');
  mask.addColorStop(1, '#0000');
  art.globalCompositeOperation = 'destination-in';
  art.fillStyle = mask;
  art.fillRect(0, 0, img.width, img.height);

  const coreWidth = ledger ? 858 : 1000, coreHeight = coreWidth * img.height / img.width;
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(layer, (ledger ? 1160 : 1190) - coreWidth / 2, 230 - coreHeight * (ledger ? 0.49 : 0.516), coreWidth, coreHeight);
  ctx.globalCompositeOperation = 'source-over';
}

async function wordmark(ctx, ledger) {
  // Übernimm das vollständige Signet inklusive Pfad und Punkt aus dem Header.
  const mark = home.match(/<symbol id="mark" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/);
  if (!mark) throw Error('Das Kern-Signet fehlt in src/home.html.');
  const size = ledger ? 106 : 184;
  await svg(ctx, `<svg width="${size}" height="${size}" viewBox="${mark[1]}"
    fill="none" color="${mint}" stroke="currentColor"
    stroke-linejoin="round" stroke-linecap="round">${mark[2]}</svg>`, 106, ledger ? 126 : 81, size, size);

  if (!GlobalFonts.register(readFileSync(asset('fonts/manrope.woff2')), 'RepositoryManrope')) {
    throw Error('Manrope konnte nicht geladen werden.');
  }
  function line(text, x, y, px, weight, tracking, fill) {
    ctx.font = '200 ' + px + 'px RepositoryManrope';
    ctx.fontVariationSettings = '"wght" ' + weight;
    ctx.letterSpacing = (tracking * px) + 'px';
    ctx.fillStyle = fill;
    const end = x + ctx.measureText(text).width;
    if (end > 813) throw Error('Der Text hat zu wenig Abstand zum Motiv.');
    ctx.fillText(text, x, y);
    return end;
  }
  if (ledger) {
    const end = line('Kern', 220, 217, 108, 800, -0.047, ink);
    line('Ledger', end + 28, 217, 108, 700, -0.047, mint);
    line('Encrypted program history', 111, 323, 48, 620, -0.034, ink);
    return;
  }
  line('Kern', 304, 241, 190, 800, -0.047, ink);
  const x = line('Trace the logic. ', 111, 350, 48, 680, -0.043, ink);
  const shade = ctx.createLinearGradient(x, 314, x + 250, 350);
  shade.addColorStop(0, '#a4fbd2');
  shade.addColorStop(1, '#68e6b4');
  line('Test the change.', x, 350, 48, 700, -0.043, shade);
}

async function render(ledger) {
  const name = ledger ? 'ledger-repository.jpg' : 'repository.jpg';
  const canvas = createCanvas(width * scale, height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  await backdrop(ctx, ledger);
  await wordmark(ctx, ledger);
  mkdirSync(asset('brand'), { recursive: true });
  const result = await sharp(canvas.toBuffer('image/png')).resize(width, height)
    .jpeg({ quality: 91, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(asset('brand/' + name));
  console.log(`${name} · ${result.width} × ${result.height} · ${result.size} Bytes`);
}

render(false).then(() => render(true)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
