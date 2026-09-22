const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const svgPath = path.join(__dirname, '../public/assets/icon.svg');
const destDir = path.join(__dirname, '../public/assets');

async function generateIcons() {
  try {
    console.log('Generating PNG icons from SVG...');
    
    // Ensure destination directory exists
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    // 1. Generate 192x192 PNG
    await sharp(svgPath)
      .resize(192, 192)
      .png()
      .toFile(path.join(destDir, 'icon-192.png'));
    console.log('Created icon-192.png successfully!');

    // 2. Generate 512x512 PNG
    await sharp(svgPath)
      .resize(512, 512)
      .png()
      .toFile(path.join(destDir, 'icon-512.png'));
    console.log('Created icon-512.png successfully!');

    console.log('All icons generated successfully!');
  } catch (err) {
    console.error('Error generating icons:', err);
    process.exit(1);
  }
}

generateIcons();
