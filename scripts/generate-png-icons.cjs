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

const rootDir = path.resolve(__dirname, '..');
const iconSourcePath = path.join(rootDir, 'public/ThirumanKappu.png');
const destDir = path.join(rootDir, 'public/assets');
const buildDir = path.join(rootDir, 'build');
const macResDir = path.join(rootDir, 'resources/mac');

async function generateIcons() {
  try {
    console.log('Generating multi-platform icons from ThirumanKappu.png...');

    for (const d of [destDir, buildDir, macResDir, path.join(buildDir, 'build')]) {
      if (!fs.existsSync(d)) {
        fs.mkdirSync(d, { recursive: true });
      }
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

    // 3. Generate 1024x1024 PNG master icon for Electron & macOS
    const buildIconPng = path.join(buildDir, 'icon.png');
    await sharp(iconSourcePath)
      .resize(1024, 1024)
      .png()
      .toFile(buildIconPng);
    fs.copyFileSync(buildIconPng, path.join(macResDir, 'icon.png'));
    console.log('✓ Created build/icon.png (1024x1024)');

    // 4. Generate complete macOS Apple ICNS file (standard + @2x Retina chunks)
    const targetIcns = path.join(buildDir, 'icon.icns');
    let builtWithNative = false;

    if (process.platform === 'darwin') {
      try {
        execSync('which iconutil && which sips', { stdio: 'ignore' });
        const iconsetDir = path.join(buildDir, 'icon.iconset');
        fs.rmSync(iconsetDir, { recursive: true, force: true });
        fs.mkdirSync(iconsetDir, { recursive: true });
        const nativeSizes = [
          { name: 'icon_16x16.png', size: 16 },
          { name: 'icon_16x16@2x.png', size: 32 },
          { name: 'icon_32x32.png', size: 32 },
          { name: 'icon_32x32@2x.png', size: 64 },
          { name: 'icon_128x128.png', size: 128 },
          { name: 'icon_128x128@2x.png', size: 256 },
          { name: 'icon_256x256.png', size: 256 },
          { name: 'icon_256x256@2x.png', size: 512 },
          { name: 'icon_512x512.png', size: 512 },
          { name: 'icon_512x512@2x.png', size: 1024 },
        ];
        for (const s of nativeSizes) {
          await sharp(iconSourcePath).resize(s.size, s.size).png().toFile(path.join(iconsetDir, s.name));
        }
        execSync(`iconutil -c icns "${iconsetDir}" -o "${targetIcns}"`, { stdio: 'ignore' });
        fs.rmSync(iconsetDir, { recursive: true, force: true });
        builtWithNative = true;
        console.log('✓ Created build/icon.icns via macOS iconutil');
      } catch (e) {
        builtWithNative = false;
      }
    }

    if (!builtWithNative) {
      const iconTypes = [
        { type: 'icp4', size: 16 },
        { type: 'icp5', size: 32 },
        { type: 'icp6', size: 64 },
        { type: 'ic07', size: 128 },
        { type: 'ic08', size: 256 },
        { type: 'ic09', size: 512 },
        { type: 'ic10', size: 1024 },
        { type: 'ic11', size: 32 },   // 16x16@2x Retina
        { type: 'ic12', size: 64 },   // 32x32@2x Retina
        { type: 'ic13', size: 256 },  // 128x128@2x Retina
        { type: 'ic14', size: 512 },  // 256x256@2x Retina
      ];

      const buffers = [];
      let totalLength = 8;
      for (const item of iconTypes) {
        const pngBuf = await sharp(iconSourcePath).resize(item.size, item.size).png().toBuffer();
        const entryHeader = Buffer.alloc(8);
        entryHeader.write(item.type, 0, 4, 'ascii');
        entryHeader.writeUInt32BE(pngBuf.length + 8, 4);
        buffers.push(Buffer.concat([entryHeader, pngBuf]));
        totalLength += pngBuf.length + 8;
      }
      const header = Buffer.alloc(8);
      header.write('icns', 0, 4, 'ascii');
      header.writeUInt32BE(totalLength, 4);
      const finalIcns = Buffer.concat([header, ...buffers]);
      fs.writeFileSync(targetIcns, finalIcns);
      console.log('✓ Created build/icon.icns (11-chunk standard + Retina Apple ICNS bundle)');
    }

    // Synchronize ICNS across root, nested build/, and resources/mac/
    fs.copyFileSync(targetIcns, path.join(rootDir, 'icon.icns'));
    fs.copyFileSync(targetIcns, path.join(buildDir, 'build', 'icon.icns'));
    fs.copyFileSync(targetIcns, path.join(macResDir, 'icon.icns'));

    // 5. Generate Windows ICO if imagemagick convert is available
    try {
      execSync(`convert "${buildIconPng}" -define icon:auto-resize=256,128,64,48,32,16 "${path.join(buildDir, 'icon.ico')}"`, { stdio: 'ignore' });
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
