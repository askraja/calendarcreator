/**
 * Sri Vaishnava Panchangam — iOS & iPadOS Asset & AppIcon Generator
 *
 * Automatically generates Apple AppIcon assets for iOS (iPhone) and iPadOS (iPad),
 * including Xcode Universal AppIcon catalogs and Safari WebClip touch icons.
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const sourceIcon = path.join(rootDir, 'public', 'ThirumanKappu.png');

// iOS / iPadOS Icon Specification Matrix
const APPLE_ICON_SIZES = [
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

async function generateAppleIcons() {
  console.log('🍎 [Apple iOS & iPadOS] Generating icon assets from ThirumanKappu.png...');

  if (!fs.existsSync(sourceIcon)) {
    console.error('❌ Source icon not found at:', sourceIcon);
    return;
  }

  // 1. Generate PWA Safari Apple Touch Icons in public/
  const appleTouchIcon180 = path.join(rootDir, 'public', 'apple-touch-icon.png');
  await sharp(sourceIcon)
    .resize(180, 180, { fit: 'cover' })
    .png()
    .toFile(appleTouchIcon180);
  console.log('✓ Created public/apple-touch-icon.png (180x180 for iOS/iPadOS Safari WebClip)');

  // 2. Generate Xcode AppIcon.appiconset directory
  const targetIconsetDirs = [
    path.join(rootDir, 'resources', 'ios', 'AppIcon.appiconset'),
  ];

  // If local Capacitor iOS project exists
  const localIosIconset = path.join(rootDir, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  if (fs.existsSync(localIosIconset)) {
    targetIconsetDirs.push(localIosIconset);
    console.log('✓ Found local Xcode iOS project at:', localIosIconset);
  }

  for (const dir of targetIconsetDirs) {
    fs.mkdirSync(dir, { recursive: true });

    // Generate each size
    for (const spec of APPLE_ICON_SIZES) {
      await sharp(sourceIcon)
        .resize(spec.size, spec.size, { fit: 'cover' })
        .png()
        .toFile(path.join(dir, spec.name));
    }

    // Xcode modern Contents.json (compatible with iOS 14+ / iPadOS / Xcode 14, 15, 16)
    const contentsJson = {
      images: [
        {
          filename: 'AppIcon-1024.png',
          idiom: 'universal',
          platform: 'ios',
          size: '1024x1024',
        },
        ...APPLE_ICON_SIZES.filter(s => s.size !== 1024).map(s => ({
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

    fs.writeFileSync(path.join(dir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));
    console.log(`✓ Generated Apple AppIcon.appiconset in: ${dir}`);
  }

  console.log('🎉 iOS and iPadOS icon generation complete!');
}

generateAppleIcons().catch((err) => {
  console.error('Error generating iOS/iPadOS icons:', err);
  process.exit(1);
});
