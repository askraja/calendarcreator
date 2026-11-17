/**
 * Sri Vaishnava Panchangam — iOS & iPadOS Asset & AppIcon Generator
 *
 * Automatically generates full Apple AppIcon assets for iOS (iPhone) and iPadOS (iPad),
 * including Xcode Universal + Marketing AppIcon catalogs (strictly 24-bit RGB, NO alpha channel)
 * and Safari WebClip touch icons in public/.
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const sourceCandidates = [
  path.join(rootDir, 'public', 'ThirumanKappu.png'),
  path.join(rootDir, 'assets', 'icon-only.png'),
  path.join(rootDir, 'build', 'icon.png'),
];
const sourceIcon = sourceCandidates.find((p) => fs.existsSync(p));

// Complete iOS / iPadOS / Marketing Icon Matrix
const APPLE_ICON_SIZES = [
  // Universal / Marketing 1024x1024
  { size: 1024, name: 'AppIcon-1024.png', idiom: 'universal', platform: 'ios', scale: null, pt: '1024x1024' },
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

async function renderOpaqueApplePng(srcPath, size) {
  return sharp(srcPath)
    .resize(size, size, { fit: 'cover' })
    .flatten({ background: '#010741' })
    .removeAlpha()
    .png({ progressive: false })
    .toBuffer();
}

async function generateAppleIcons() {
  console.log('🍎 [Apple iOS & iPadOS] Generating full icon assets...');

  if (!sourceIcon) {
    console.error('❌ Source icon not found in public/ThirumanKappu.png or build/icon.png');
    return;
  }

  // 1. Generate PWA Safari Apple Touch Icons in public/
  const touchSizes = [
    { size: 180, file: 'apple-touch-icon.png' },
    { size: 167, file: 'apple-touch-icon-167x167.png' },
    { size: 152, file: 'apple-touch-icon-152x152.png' },
    { size: 120, file: 'apple-touch-icon-120x120.png' },
  ];
  for (const t of touchSizes) {
    const buf = await renderOpaqueApplePng(sourceIcon, t.size);
    fs.writeFileSync(path.join(rootDir, 'public', t.file), buf);
  }
  console.log('✓ Created public/apple-touch-icon*.png (180, 167, 152, 120px)');

  // 2. Generate Xcode AppIcon.appiconset directories
  const targetIconsetDirs = [
    path.join(rootDir, 'resources', 'ios', 'AppIcon.appiconset'),
  ];

  const localIosIconset = path.join(rootDir, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  if (fs.existsSync(path.join(rootDir, 'ios', 'App', 'App', 'Assets.xcassets'))) {
    targetIconsetDirs.push(localIosIconset);
  }

  for (const dir of targetIconsetDirs) {
    fs.mkdirSync(dir, { recursive: true });

    for (const spec of APPLE_ICON_SIZES) {
      const buf = await renderOpaqueApplePng(sourceIcon, spec.size);
      fs.writeFileSync(path.join(dir, spec.name), buf);
    }

    const images = [
      {
        filename: 'AppIcon-1024.png',
        idiom: 'universal',
        platform: 'ios',
        size: '1024x1024',
      },
      ...APPLE_ICON_SIZES.filter((s) => s.size !== 1024).map((s) => ({
        filename: s.name,
        idiom: s.idiom,
        scale: s.scale,
        size: s.pt,
      })),
      {
        filename: 'AppIcon-1024.png',
        idiom: 'ios-marketing',
        scale: '1x',
        size: '1024x1024',
      },
    ];

    const contentsJson = {
      images,
      info: {
        author: 'xcode',
        version: 1,
      },
    };

    fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));
    console.log(`✓ Generated Apple AppIcon.appiconset (${APPLE_ICON_SIZES.length} PNGs) in: ${dir}`);
  }

  console.log('🎉 iOS and iPadOS icon generation complete!');
}

generateAppleIcons().catch((err) => {
  console.error('Error generating iOS/iPadOS icons:', err);
  process.exit(1);
});
