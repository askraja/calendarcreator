let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  try {
    require('./ensure-icons.cjs');
  } catch (err) {}
  process.exit(0);
}
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const iconSourcePath = path.join(__dirname, '../public/ThirumanKappu.png');
const destDir = path.join(__dirname, '../public/assets');
const buildDir = path.join(__dirname, '../build');

async function generateIcons() {
  try {
    console.log('Generating multi-platform icons from ThirumanKappu.png...');
    
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    if (!fs.existsSync(buildDir)) {
      fs.mkdirSync(buildDir, { recursive: true });
    }

    // 1. Generate 192x192 PNG for PWA
    await sharp(iconSourcePath)
      .resize(192, 192)
      .png()
      .toFile(path.join(destDir, 'icon-192.png'));
    console.log('✓ Created public/assets/icon-192.png');

    // 2. Generate 512x512 PNG for PWA
    await sharp(iconSourcePath)
      .resize(512, 512)
      .png()
      .toFile(path.join(destDir, 'icon-512.png'));
    console.log('✓ Created public/assets/icon-512.png');

    // 3. Generate 1024x1024 PNG master icon for Electron
    await sharp(iconSourcePath)
      .resize(1024, 1024)
      .png()
      .toFile(path.join(buildDir, 'icon.png'));
    console.log('✓ Created build/icon.png (1024x1024)');

    // 4. Generate native macOS Apple ICNS file
    const iconTypes = [
      { type: 'icp4', size: 16 },
      { type: 'icp5', size: 32 },
      { type: 'icp6', size: 64 },
      { type: 'ic07', size: 128 },
      { type: 'ic08', size: 256 },
      { type: 'ic09', size: 512 },
      { type: 'ic10', size: 1024 }
    ];
    
    const buffers = [];
    let totalLength = 8;
    for (const item of iconTypes) {
      const pngBuf = await sharp(iconSourcePath).resize(item.size, item.size).png().toBuffer();
      const entryHeader = Buffer.alloc(8);
      entryHeader.write(item.type, 0, 4, 'ascii');
      entryHeader.writeUInt32BE(pngBuf.length + 8, 4);
      buffers.push(Buffer.concat([entryHeader, pngBuf]));
      totalLength += (pngBuf.length + 8);
    }
    const header = Buffer.alloc(8);
    header.write('icns', 0, 4, 'ascii');
    header.writeUInt32BE(totalLength, 4);
    const finalIcns = Buffer.concat([header, ...buffers]);
    fs.writeFileSync(path.join(buildDir, 'icon.icns'), finalIcns);
    console.log('✓ Created build/icon.icns (Apple ICNS bundle)');

    // 5. Generate Windows ICO if imagemagick convert is available
    try {
      execSync(`convert "${path.join(buildDir, 'icon.png')}" -define icon:auto-resize=256,128,64,48,32,16 "${path.join(buildDir, 'icon.ico')}"`, { stdio: 'ignore' });
      console.log('✓ Created build/icon.ico (Windows ICO bundle)');
    } catch (e) {
      // Keep existing icon.ico if convert is not available
    }

    console.log('All platform icons generated successfully!');
  } catch (err) {
    console.error('Error generating icons:', err);
    process.exit(1);
  }
}

generateIcons();
