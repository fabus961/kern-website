// Optionaler Neuaufbau der Linkvorschau mit node tools/share.cjs.
// Nur für dieses Skript genutzt: @napi-rs/canvas 0.1.100 und sharp 0.35.6.
// Alle Schriften und Bilddaten kommen aus dist/assets.
'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const sharp = require('sharp');

const assets = join(__dirname, '../dist/assets');
const asset = file => join(assets, file);
const width = 1200, height = 630, scale = 2;

async function render() {
  const canvas = createCanvas(width * scale, height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Die Hintergrundfläche folgt dem Raster der Startseite.
  const background = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <radialGradient id="light">
        <stop stop-color="#103428"/>
        <stop offset="1" stop-color="#060909"/>
      </radialGradient>
      <pattern id="grid" width="58" height="58" patternUnits="userSpaceOnUse">
        <path d="M58 0H0V58" fill="none" stroke="#a0fad2" stroke-opacity=".13" />
      </pattern>
      <linearGradient id="fade">
        <stop offset=".34" stop-color="#060909"/>
        <stop offset=".66" stop-color="#060909" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="#060909"/>
    <ellipse cx="850" cy="315" rx="580" ry="465" fill="url(#light)"/>
    <rect width="100%" height="100%" fill="url(#grid)"/>
    <rect width="100%" height="100%" fill="url(#fade)"/>
  </svg>`;
  const svg = async (text, w) => loadImage(await sharp(Buffer.from(text), { density: 72 * scale })
    .resize(w * scale).png().toBuffer());
  ctx.drawImage(await svg(background, width), 0, 0, width, height);

  const core = await sharp(asset('core.webp')).modulate({ hue: 15, saturation: 0.89 }).png().toBuffer();
  const image = await loadImage(core);
  const layer = createCanvas(image.width, image.height);
  const art = layer.getContext('2d');
  art.drawImage(image, 0, 0);
  const fade = art.createLinearGradient(100, 0, 280, 0);
  fade.addColorStop(0, '#0000');
  fade.addColorStop(1, '#000');
  art.globalCompositeOperation = 'destination-in';
  art.fillStyle = fade;
  art.fillRect(0, 0, image.width, image.height);
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(layer, 442, -21, 820, 820 * image.height / image.width);
  ctx.globalCompositeOperation = 'source-over';

  const mark = readFileSync(asset('mark.svg'), 'utf8').replace('fill="#070b0b"', 'fill="none"');
  ctx.drawImage(await svg(mark, 170), 53, 142, 170, 170);
  if (!GlobalFonts.register(readFileSync(asset('fonts/manrope.woff2')), 'ShareManrope')) {
    throw Error('Manrope konnte nicht geladen werden.');
  }
  function line(text, x, y, size, weight, tracking, color) {
    ctx.font = '200 ' + size + 'px ShareManrope';
    ctx.fontVariationSettings = '"wght" ' + weight;
    ctx.letterSpacing = tracking + 'px';
    ctx.fillStyle = color;
    const end = x + ctx.measureText(text).width;
    if (end > 585) throw Error('Text ragt in die Illustration hinein.');
    ctx.fillText(text, x, y);
    return end;
  }
  line('Kern', 212, 283, 154, 800, -7, '#f6faf9');
  line('A programming', 79, 386, 46, 580, -1.65, '#dce4e2');
  const end = line('language for ', 79, 446, 46, 580, -1.65, '#dce4e2');
  line('AI agents', end, 446, 46, 740, -1.65, '#86f5c5');

  const result = await sharp(canvas.toBuffer('image/png'))
    .resize(width, height)
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(asset('share.jpg'));
  console.log(`share.jpg · ${result.width} × ${result.height} · ${result.size} Bytes`);
}

render().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
