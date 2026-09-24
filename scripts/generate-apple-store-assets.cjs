/**
 * Sri Vaishnava Panchangam — Apple App Store Graphic Assets & Icon Generator
 *
 * Generates official App Store Connect assets according to Apple Human Interface Guidelines:
 * 1. App Store Icon (1024x1024 PNG, strictly NO ALPHA CHANNEL / 24-bit RGB, solid background)
 *    Ensures compliance with Apple Error ITMS-90717: "The icon must not contain an alpha channel or transparency."
 * 2. Xcode AppIcon.appiconset catalog for iOS (iPhone) and iPadOS (iPad)
 * 3. Mac App Store 1024x1024 icon
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const sourceIcon = path.join(rootDir, 'public', 'ThirumanKappu.png');
const appStoreDir = path.join(rootDir, 'resources', 'appstore');
const iosIconsetDir = path.join(rootDir, 'resources', 'ios', 'AppIcon.appiconset');

// Apple Icon Dimension Specs (pt * scale = px)
const APPLE_SPECS = [
  { size: 1024, name: 'AppIcon-1024.png', idiom: 'universal', scale: '1x' },
  { size: 180, name: 'AppIcon-60@3x.png', idiom: 'iphone', scale: '3x' },
  { size: 120, name: 'AppIcon-60@2x.png', idiom: 'iphone', scale: '2x' },
  { size: 167, name: 'AppIcon-83.5@2x.png', idiom: 'ipad', scale: '2x' }, // iPad Pro
  { size: 152, name: 'AppIcon-76@2x.png', idiom: 'ipad', scale: '2x' },   // iPad Retina
  { size: 76, name: 'AppIcon-76@1x.png', idiom: 'ipad', scale: '1x' },     // iPad standard
  { size: 87, name: 'AppIcon-29@3x.png', idiom: 'iphone', scale: '3x' },  // Settings iPhone
  { size: 58, name: 'AppIcon-29@2x.png', idiom: 'iphone', scale: '2x' },  // Settings
  { size: 80, name: 'AppIcon-40@2x.png', idiom: 'iphone', scale: '2x' },  // Spotlight
  { size: 120, name: 'AppIcon-40@3x.png', idiom: 'iphone', scale: '3x' }, // Spotlight @3x
];

async function generateAppleStoreAssets() {
  console.log('🍎 [Apple App Store] Generating App Store and iOS/iPadOS/macOS icon assets...');

  if (!fs.existsSync(appStoreDir)) {
    fs.mkdirSync(appStoreDir, { recursive: true });
  }
  if (!fs.existsSync(iosIconsetDir)) {
    fs.mkdirSync(iosIconsetDir, { recursive: true });
  }

  // 1. Generate 1024x1024 App Store Master Icon (STRICTLY NO ALPHA / FLATTENED)
  const masterLogo = await sharp(sourceIcon)
    .resize(860, 860, { fit: 'contain', background: { r: 1, g: 7, b: 65, alpha: 0 } })
    .png()
    .toBuffer();

  const appStore1024 = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 3, // 3 channels = RGB without Alpha!
      background: { r: 1, g: 7, b: 65 }, // Solid Royal Midnight Navy #010741
    },
  })
    .composite([
      {
        input: masterLogo,
        top: Math.round((1024 - 860) / 2),
        left: Math.round((1024 - 860) / 2),
      },
    ])
    .flatten({ background: '#010741' }) // Guarantees removal of any residual alpha channel
    .png({ progressive: false })
    .toBuffer();

  // Save to App Store directory
  fs.writeFileSync(path.join(appStoreDir, 'AppStore-Icon-1024.png'), appStore1024);
  console.log('✓ Created resources/appstore/AppStore-Icon-1024.png (1024x1024, RGB no-alpha for App Store Connect)');

  // Save to Xcode AppIcon catalog as AppIcon-1024.png
  fs.writeFileSync(path.join(iosIconsetDir, 'AppIcon-1024.png'), appStore1024);
  console.log('✓ Updated resources/ios/AppIcon.appiconset/AppIcon-1024.png (Apple Silicon/Universal)');

  // 2. Generate each iOS/iPadOS icon size with solid background
  for (const spec of APPLE_SPECS) {
    if (spec.size === 1024) continue;

    const scaledLogoSize = Math.round(spec.size * 0.84);
    const scaledLogo = await sharp(sourceIcon)
      .resize(scaledLogoSize, scaledLogoSize, { fit: 'contain', background: { r: 1, g: 7, b: 65, alpha: 0 } })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: spec.size,
        height: spec.size,
        channels: 3,
        background: { r: 1, g: 7, b: 65 },
      },
    })
      .composite([
        {
          input: scaledLogo,
          top: Math.round((spec.size - scaledLogoSize) / 2),
          left: Math.round((spec.size - scaledLogoSize) / 2),
        },
      ])
      .flatten({ background: '#010741' })
      .png()
      .toFile(path.join(iosIconsetDir, spec.name));
  }

  // 3. Xcode Contents.json
  const contentsJson = {
    images: [
      {
        filename: 'AppIcon-1024.png',
        idiom: 'universal',
        platform: 'ios',
        size: '1024x1024',
      },
      ...APPLE_SPECS.filter(s => s.size !== 1024).map(s => ({
        filename: s.name,
        idiom: s.idiom,
        scale: s.scale,
        size: `${s.size / parseInt(s.scale)}x${s.size / parseInt(s.scale)}`,
      })),
    ],
    info: {
      author: 'xcode',
      version: 1,
    },
  };
  fs.writeFileSync(path.join(iosIconsetDir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));
  console.log('✓ Updated resources/ios/AppIcon.appiconset/Contents.json');

  // Also sync directly to local Capacitor iOS project if present
  const localIosIconset = path.join(rootDir, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  if (fs.existsSync(localIosIconset)) {
    fs.cpSync(iosIconsetDir, localIosIconset, { recursive: true });
    console.log('✓ Synced iconset to local Xcode project: ios/App/App/Assets.xcassets/AppIcon.appiconset');
  }

  console.log('🎉 Apple App Store icon assets generated successfully!');
}

generateAppleStoreAssets().catch((err) => {
  console.error('Error generating Apple App Store assets:', err);
  process.exit(1);
});
