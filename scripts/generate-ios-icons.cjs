/**
 * Sri Vaishnava Panchangam — iOS & iPadOS Asset & AppIcon Generator
 *
 * Automatically generates full Apple AppIcon assets for iOS (iPhone) and iPadOS (iPad),
 * including Xcode AppIcon.appiconset catalogs (strictly 24-bit RGB, NO alpha channel,
 * compliant with Xcode actool and Apple ITMS-90717) and Safari WebClip touch icons in public/.
 *
 * Works both with `sharp` (cross-platform) and macOS native `sips` (fallback).
 */

const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

let sharp = null;
try {
  sharp = require('sharp');
} catch (e) {
  sharp = null;
}

const rootDir = path.resolve(__dirname, '..');
const sourceCandidates = [
  path.join(rootDir, 'public', 'ThirumanKappu.png'),
  path.join(rootDir, 'assets', 'icon-only.png'),
  path.join(rootDir, 'build', 'icon.png'),
];
const sourceIcon = sourceCandidates.find((p) => fs.existsSync(p));

// Complete iOS / iPadOS / App Store Marketing Icon Matrix (18 unique files, zero conflicts)
const APPLE_ICON_SIZES = [
  // App Store / Marketing 1024x1024
  { size: 1024, name: 'AppIcon-1024.png', idiom: 'ios-marketing', scale: '1x', pt: '1024x1024' },
  // iPhone
  { size: 40,  name: 'AppIcon-20@2x.png',   idiom: 'iphone', scale: '2x', pt: '20x20' },
  { size: 60,  name: 'AppIcon-20@3x.png',   idiom: 'iphone', scale: '3x', pt: '20x20' },
  { size: 58,  name: 'AppIcon-29@2x.png',   idiom: 'iphone', scale: '2x', pt: '29x29' },
  { size: 87,  name: 'AppIcon-29@3x.png',   idiom: 'iphone', scale: '3x', pt: '29x29' },
  { size: 80,  name: 'AppIcon-40@2x.png',   idiom: 'iphone', scale: '2x', pt: '40x40' },
  { size: 120, name: 'AppIcon-40@3x.png',   idiom: 'iphone', scale: '3x', pt: '40x40' },
  { size: 120, name: 'AppIcon-60@2x.png',   idiom: 'iphone', scale: '2x', pt: '60x60' },
  { size: 180, name: 'AppIcon-60@3x.png',   idiom: 'iphone', scale: '3x', pt: '60x60' },
  // iPad
  { size: 20,  name: 'AppIcon-20@1x-ipad.png', idiom: 'ipad', scale: '1x', pt: '20x20' },
  { size: 40,  name: 'AppIcon-20@2x-ipad.png', idiom: 'ipad', scale: '2x', pt: '20x20' },
  { size: 29,  name: 'AppIcon-29@1x-ipad.png', idiom: 'ipad', scale: '1x', pt: '29x29' },
  { size: 58,  name: 'AppIcon-29@2x-ipad.png', idiom: 'ipad', scale: '2x', pt: '29x29' },
  { size: 40,  name: 'AppIcon-40@1x-ipad.png', idiom: 'ipad', scale: '1x', pt: '40x40' },
  { size: 80,  name: 'AppIcon-40@2x-ipad.png', idiom: 'ipad', scale: '2x', pt: '40x40' },
  { size: 76,  name: 'AppIcon-76@1x.png',      idiom: 'ipad', scale: '1x', pt: '76x76' },
  { size: 152, name: 'AppIcon-76@2x.png',      idiom: 'ipad', scale: '2x', pt: '76x76' },
  { size: 167, name: 'AppIcon-83.5@2x.png',    idiom: 'ipad', scale: '2x', pt: '83.5x83.5' },
];

async function writeOpaqueApplePng(srcPath, destPath, size) {
  if (sharp) {
    const buf = await sharp(srcPath)
      .resize(size, size, { fit: 'cover' })
      .flatten({ background: '#010741' })
      .removeAlpha()
      .png({ progressive: false })
      .toBuffer();
    fs.writeFileSync(destPath, buf);
    return;
  }

  if (process.platform === 'darwin') {
    execSync(`sips -s format png -z ${size} ${size} "${srcPath}" --out "${destPath}"`, { stdio: 'ignore' });
    return;
  }

  throw new Error('Neither sharp nor macOS sips is available to resize PNG icons.');
}

async function generateAppleIcons() {
  console.log('🍎 [Apple iOS & iPadOS] Generating full icon assets...');

  if (!sourceIcon) {
    console.error('❌ Source icon not found in public/ThirumanKappu.png or build/icon.png');
    process.exit(1);
  }

  if (!sharp && process.platform !== 'darwin') {
    console.warn('⚠️ sharp not installed on non-macOS host; keeping existing pre-generated iOS icons.');
    return;
  }

  // 1. Generate PWA Safari Apple Touch Icons in public/
  const publicDir = path.join(rootDir, 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  const touchSizes = [
    { size: 180, file: 'apple-touch-icon.png' },
    { size: 167, file: 'apple-touch-icon-167x167.png' },
    { size: 152, file: 'apple-touch-icon-152x152.png' },
    { size: 120, file: 'apple-touch-icon-120x120.png' },
  ];
  for (const t of touchSizes) {
    await writeOpaqueApplePng(sourceIcon, path.join(publicDir, t.file), t.size);
  }
  console.log('✓ Created public/apple-touch-icon*.png (180, 167, 152, 120px)');

  // 2. Generate clean Xcode AppIcon.appiconset directories
  const targetIconsetDirs = [
    path.join(rootDir, 'resources', 'ios', 'AppIcon.appiconset'),
  ];

  const localIosAssets = path.join(rootDir, 'ios', 'App', 'App', 'Assets.xcassets');
  if (fs.existsSync(localIosAssets)) {
    targetIconsetDirs.push(path.join(localIosAssets, 'AppIcon.appiconset'));
  }

  const contentsJson = {
    images: APPLE_ICON_SIZES.map((s) => ({
      filename: s.name,
      idiom: s.idiom,
      scale: s.scale,
      size: s.pt,
    })),
    info: {
      author: 'xcode',
      version: 1,
    },
  };

  for (const dir of targetIconsetDirs) {
    // Clean any stale Capacitor placeholder icons (e.g., AppIcon-512@2x.png)
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });

    for (const spec of APPLE_ICON_SIZES) {
      await writeOpaqueApplePng(sourceIcon, path.join(dir, spec.name), spec.size);
    }

    fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));
    console.log(`✓ Generated Apple AppIcon.appiconset (${APPLE_ICON_SIZES.length} PNGs) in: ${dir}`);
  }

  console.log('🎉 iOS and iPadOS icon generation complete!');
}

generateAppleIcons().catch((err) => {
  console.error('Error generating iOS/iPadOS icons:', err);
  process.exit(1);
});
