/**
 * Sri Vaishnava Panchangam — iOS & iPadOS Asset, AppIcon & Splash Generator
 *
 * Generates:
 * 1. Official Xcode 14–16+ / Capacitor 8 Single Size Universal `AppIcon.appiconset`
 *    (`AppIcon-512@2x.png` 1024x1024 opaque 24-bit RGB, zero alpha channel)
 * 2. Official Xcode `Splash.imageset` (`splash-2732x2732*.png` with ThirumanKappu artwork)
 * 3. Safari WebClip touch icons (`public/apple-touch-icon*.png`)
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

async function writeSplashPng(srcPath, destPath, canvasSize = 2732) {
  if (sharp) {
    const iconSize = Math.round(canvasSize * 0.30);
    const logoBuf = await sharp(srcPath)
      .resize(iconSize, iconSize, { fit: 'contain' })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: canvasSize,
        height: canvasSize,
        channels: 4,
        background: { r: 1, g: 7, b: 65, alpha: 1 },
      },
    })
      .composite([
        {
          input: logoBuf,
          top: Math.round((canvasSize - iconSize) / 2),
          left: Math.round((canvasSize - iconSize) / 2),
        },
      ])
      .flatten({ background: '#010741' })
      .removeAlpha()
      .png({ progressive: false })
      .toFile(destPath);
    return;
  }

  if (process.platform === 'darwin') {
    execSync(`sips -s format png -z ${canvasSize} ${canvasSize} "${srcPath}" --out "${destPath}"`, { stdio: 'ignore' });
    return;
  }

  throw new Error('Neither sharp nor macOS sips is available to render splash image.');
}

async function generateAppleIcons() {
  console.log('🍎 [Apple iOS & iPadOS] Generating Xcode AppIcon & Splash assets...');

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

  // 2. Determine target Assets.xcassets directories
  const targetAssetsRoots = [
    path.join(rootDir, 'resources', 'ios'),
  ];

  const localIosAppDir = path.join(rootDir, 'ios', 'App', 'App');
  const localIosAssets = path.join(localIosAppDir, 'Assets.xcassets');
  if (fs.existsSync(localIosAppDir)) {
    fs.mkdirSync(localIosAssets, { recursive: true });
    targetAssetsRoots.push(localIosAssets);
  }

  // Xcode 14–16+ / Capacitor 8 Single Size Universal AppIcon Contents.json
  const appIconContentsJson = {
    images: [
      {
        filename: 'AppIcon-512@2x.png',
        idiom: 'universal',
        platform: 'ios',
        size: '1024x1024',
      },
    ],
    info: {
      author: 'xcode',
      version: 1,
    },
  };

  // Xcode Splash.imageset Contents.json
  const splashContentsJson = {
    images: [
      {
        idiom: 'universal',
        filename: 'splash-2732x2732-2.png',
        scale: '1x',
      },
      {
        idiom: 'universal',
        filename: 'splash-2732x2732-1.png',
        scale: '2x',
      },
      {
        idiom: 'universal',
        filename: 'splash-2732x2732.png',
        scale: '3x',
      },
    ],
    info: {
      version: 1,
      author: 'xcode',
    },
  };

  for (const assetsRoot of targetAssetsRoots) {
    // Ensure root Contents.json exists inside Assets.xcassets
    if (assetsRoot.endsWith('Assets.xcassets')) {
      fs.writeFileSync(
        path.join(assetsRoot, 'Contents.json'),
        JSON.stringify({ info: { version: 1, author: 'xcode' } }, null, 2)
      );
    }

    // Write clean AppIcon.appiconset
    const iconsetDir = path.join(assetsRoot, 'AppIcon.appiconset');
    fs.rmSync(iconsetDir, { recursive: true, force: true });
    fs.mkdirSync(iconsetDir, { recursive: true });

    await writeOpaqueApplePng(sourceIcon, path.join(iconsetDir, 'AppIcon-512@2x.png'), 1024);
    fs.writeFileSync(path.join(iconsetDir, 'Contents.json'), JSON.stringify(appIconContentsJson, null, 2));
    console.log(`✓ Generated Xcode Single-Size Universal AppIcon.appiconset (1024x1024 RGB) in: ${iconsetDir}`);

    // Write clean Splash.imageset
    const splashDir = path.join(assetsRoot, 'Splash.imageset');
    fs.rmSync(splashDir, { recursive: true, force: true });
    fs.mkdirSync(splashDir, { recursive: true });

    const splashMain = path.join(splashDir, 'splash-2732x2732.png');
    await writeSplashPng(sourceIcon, splashMain, 2732);
    fs.copyFileSync(splashMain, path.join(splashDir, 'splash-2732x2732-1.png'));
    fs.copyFileSync(splashMain, path.join(splashDir, 'splash-2732x2732-2.png'));
    fs.writeFileSync(path.join(splashDir, 'Contents.json'), JSON.stringify(splashContentsJson, null, 2));
    console.log(`✓ Generated Xcode Splash.imageset in: ${splashDir}`);
  }

  console.log('🎉 iOS and iPadOS Xcode asset generation complete!');
}

generateAppleIcons().catch((err) => {
  console.error('Error generating iOS/iPadOS icons:', err);
  process.exit(1);
});
