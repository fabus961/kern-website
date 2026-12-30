// Optional asset export. The normal website build reads the committed files.
const { join } = require('node:path')
const sharp = require('sharp')
const dir = join(__dirname, '../dist/assets/brand')
async function exportLogos() {
  for (const [name, width] of [
    ['kern-dark', 1488],
    ['kern-light', 1488],
    ['kern-avatar', 1024],
  ]) {
    await sharp(join(dir, name + '.svg'), { density: 1152 })
      .resize(width)
      .png()
      .toFile(join(dir, name + '.png'))
  }
}
exportLogos().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
