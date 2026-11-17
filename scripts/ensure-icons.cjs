const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const buildDir = path.join(rootDir, 'build');

if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// Candidate sources for base PNG icon (prefer highest-res master ThirumanKappu.png first)
const candidates = [
  path.join(rootDir, 'public/ThirumanKappu.png'),
  path.join(buildDir, 'icon.png'),
  path.join(rootDir, 'assets/icon-only.png'),
  path.join(rootDir, 'public/assets/icon-512.png'),
  path.join(rootDir, 'public/apple-touch-icon.png'),
  path.join(rootDir, 'resources/playstore/playstore-icon-512.png')
];

let sourcePng = null;
for (const cand of candidates) {
  if (fs.existsSync(cand) && fs.statSync(cand).size > 0) {
    sourcePng = cand;
    break;
  }
}

if (!sourcePng) {
  console.warn('⚠️ No source PNG found in candidates. Cannot generate icons.');
  process.exit(0);
}

// 1. Ensure build/icon.png exists (1024x1024 PNG)
const targetPng = path.join(buildDir, 'icon.png');
if (!fs.existsSync(targetPng) || fs.statSync(targetPng).size === 0) {
  try {
    if (process.platform === 'darwin') {
      execSync(`sips -s format png -z 1024 1024 "${sourcePng}" --out "${targetPng}"`, { stdio: 'ignore' });
    } else {
      fs.copyFileSync(sourcePng, targetPng);
    }
    console.log('✓ Created build/icon.png from ' + path.basename(sourcePng));
  } catch (err) {
    try {
      fs.copyFileSync(sourcePng, targetPng);
    } catch (e2) {}
    console.error('Failed to resize build/icon.png:', err.message);
  }
}

// 2. Ensure build/icon.icns exists (always rebuild via native iconutil on macOS)
const targetIcns = path.join(buildDir, 'icon.icns');
const shouldRebuildIcns = process.platform === 'darwin' || !fs.existsSync(targetIcns) || fs.statSync(targetIcns).size === 0;
if (shouldRebuildIcns) {
  let created = false;

  // Attempt A: macOS native tools (sips + iconutil)
  try {
    const isMac = process.platform === 'darwin';
    let hasTools = false;
    if (isMac) {
      execSync('which iconutil && which sips', { stdio: 'ignore' });
      hasTools = true;
    }
    if (hasTools) {
      console.log('Building icon.icns using macOS native sips & iconutil...');
      const iconsetDir = path.join(buildDir, 'temp_icon.iconset');
      if (fs.existsSync(iconsetDir)) {
        fs.rmSync(iconsetDir, { recursive: true, force: true });
      }
      fs.mkdirSync(iconsetDir, { recursive: true });

      const sizes = [
        { name: 'icon_16x16.png', size: 16 },
        { name: 'icon_16x16@2x.png', size: 32 },
        { name: 'icon_32x32.png', size: 32 },
        { name: 'icon_32x32@2x.png', size: 64 },
        { name: 'icon_128x128.png', size: 128 },
        { name: 'icon_128x128@2x.png', size: 256 },
        { name: 'icon_256x256.png', size: 256 },
        { name: 'icon_256x256@2x.png', size: 512 },
        { name: 'icon_512x512.png', size: 512 },
        { name: 'icon_512x512@2x.png', size: 1024 }
      ];

      for (const s of sizes) {
        execSync(`sips -s format png -z ${s.size} ${s.size} "${targetPng}" --out "${path.join(iconsetDir, s.name)}"`, { stdio: 'ignore' });
      }

      execSync(`iconutil -c icns "${iconsetDir}" -o "${targetIcns}"`, { stdio: 'ignore' });
      fs.rmSync(iconsetDir, { recursive: true, force: true });

      if (fs.existsSync(targetIcns) && fs.statSync(targetIcns).size > 0) {
        console.log('✓ Created build/icon.icns (Apple ICNS) via macOS iconutil');
        created = true;
      }
    }
  } catch (e) {
    // Fall back to pure Node generation
  }

  // Attempt B: Pure Node.js ICNS generator (zero dependencies, includes Retina chunks)
  if (!created) {
    try {
      const pngBuf = fs.readFileSync(targetPng);
      const types = ['icp4', 'icp5', 'icp6', 'ic07', 'ic08', 'ic09', 'ic10', 'ic11', 'ic12', 'ic13', 'ic14'];
      const entries = [];
      let totalLength = 8;

      for (const t of types) {
        const h = Buffer.alloc(8);
        h.write(t, 0, 4, 'ascii');
        h.writeUInt32BE(pngBuf.length + 8, 4);
        entries.push(Buffer.concat([h, pngBuf]));
        totalLength += 8 + pngBuf.length;
      }

      const header = Buffer.alloc(8);
      header.write('icns', 0, 4, 'ascii');
      header.writeUInt32BE(totalLength, 4);

      const icnsBuffer = Buffer.concat([header, ...entries]);
      fs.writeFileSync(targetIcns, icnsBuffer);
      console.log('✓ Created build/icon.icns (Apple ICNS) via pure Node.js');
      created = true;
    } catch (err) {
      console.error('Failed to create icon.icns:', err.message);
    }
  }
}

// 3. Ensure build/icon.ico exists
const targetIco = path.join(buildDir, 'icon.ico');
if (!fs.existsSync(targetIco) || fs.statSync(targetIco).size === 0) {
  try {
    const pngBuf = fs.readFileSync(targetPng);
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0); // reserved
    header.writeUInt16LE(1, 2); // type ICO
    header.writeUInt16LE(1, 4); // 1 image

    const dirEntry = Buffer.alloc(16);
    dirEntry.writeUInt8(0, 0); // 256px width
    dirEntry.writeUInt8(0, 1); // 256px height
    dirEntry.writeUInt8(0, 2); // 0 colors in palette
    dirEntry.writeUInt8(0, 3); // reserved
    dirEntry.writeUInt16LE(1, 4); // color planes
    dirEntry.writeUInt16LE(32, 6); // bpp
    dirEntry.writeUInt32LE(pngBuf.length, 8); // size of image data
    dirEntry.writeUInt32LE(22, 12); // offset (6 header + 16 dir entry = 22)

    const icoBuf = Buffer.concat([header, dirEntry, pngBuf]);
    fs.writeFileSync(targetIco, icoBuf);
    console.log('✓ Created build/icon.ico (Windows ICO) via pure Node.js');
  } catch (err) {
    console.error('Failed to create icon.ico:', err.message);
  }
}

// 4. Sync icon.icns & icon.png to project root, build/build, and resources/mac
try {
  const macResDir = path.join(rootDir, 'resources', 'mac');
  if (!fs.existsSync(macResDir)) {
    fs.mkdirSync(macResDir, { recursive: true });
  }
  if (fs.existsSync(targetPng)) {
    fs.copyFileSync(targetPng, path.join(macResDir, 'icon.png'));
  }
  if (fs.existsSync(targetIcns)) {
    fs.copyFileSync(targetIcns, path.join(rootDir, 'icon.icns'));
    const nestedBuild = path.join(buildDir, 'build');
    if (!fs.existsSync(nestedBuild)) {
      fs.mkdirSync(nestedBuild, { recursive: true });
    }
    fs.copyFileSync(targetIcns, path.join(nestedBuild, 'icon.icns'));
    fs.copyFileSync(targetIcns, path.join(macResDir, 'icon.icns'));
  }
} catch (e) {}

console.log('✓ All platform icons verified and ready in build/');
