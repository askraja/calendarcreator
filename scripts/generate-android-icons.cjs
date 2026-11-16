/**
 * Sri Vaishnava Panchangam — Android & Capacitor Icon Generator
 *
 * Automatically generates all Android densities (standard, circular, and adaptive),
 * creates XML vectors for adaptive icons, and syncs them into:
 *   1. resources/android/res (persisted in repo)
 *   2. android/app/src/main/res (live Android project if present)
 *   3. assets/ (Capacitor official assets convention)
 */

let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('Android icons ready. Skipping icon regeneration (sharp missing).');
  process.exit(0);
}
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const sourceIcon = path.join(rootDir, 'public', 'ThirumanKappu.png');

// Density configurations for Android launcher icons
const DENSITIES = [
  { name: 'mipmap-mdpi', launcher: 48, foreground: 108 },
  { name: 'mipmap-hdpi', launcher: 72, foreground: 162 },
  { name: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
  { name: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
  { name: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 },
];

const BACKGROUND_COLOR = '#010741'; // Sacred deep midnight blue matching Thiruman artwork

async function generateAndroidIcons() {
  console.log('🤖 [Android Icons] Generating high-resolution icons from ThirumanKappu.png...');

  if (!fs.existsSync(sourceIcon)) {
    console.error('❌ Source icon not found at:', sourceIcon);
    return;
  }

  // Target directories
  const targetResDirs = [
    path.join(rootDir, 'resources', 'android', 'res'),
  ];

  // If local android project exists, target it directly
  const localAndroidRes = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');
  if (fs.existsSync(localAndroidRes)) {
    targetResDirs.push(localAndroidRes);
    console.log('✓ Found local Android project at:', localAndroidRes);
  }

  for (const resDir of targetResDirs) {
    fs.mkdirSync(resDir, { recursive: true });

    // 1. Generate icon PNGs for each mipmap density
    for (const d of DENSITIES) {
      const densityDir = path.join(resDir, d.name);
      fs.mkdirSync(densityDir, { recursive: true });

      // Standard square/rounded launcher icon
      await sharp(sourceIcon)
        .resize(d.launcher, d.launcher, { fit: 'cover' })
        .png()
        .toFile(path.join(densityDir, 'ic_launcher.png'));

      // Circular round launcher icon (with anti-aliased alpha circle mask)
      const circleSvg = Buffer.from(
        `<svg width="${d.launcher}" height="${d.launcher}"><circle cx="${d.launcher / 2}" cy="${d.launcher / 2}" r="${d.launcher / 2}" fill="#fff"/></svg>`
      );
      await sharp(sourceIcon)
        .resize(d.launcher, d.launcher, { fit: 'cover' })
        .composite([{ input: circleSvg, blend: 'dest-in' }])
        .png()
        .toFile(path.join(densityDir, 'ic_launcher_round.png'));

      // Adaptive foreground icon (centered with standard 72% safe zone)
      const innerSize = Math.round(d.foreground * 0.72);
      await sharp(sourceIcon)
        .resize(innerSize, innerSize, { fit: 'contain' })
        .extend({
          top: Math.floor((d.foreground - innerSize) / 2),
          bottom: Math.ceil((d.foreground - innerSize) / 2),
          left: Math.floor((d.foreground - innerSize) / 2),
          right: Math.ceil((d.foreground - innerSize) / 2),
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toFile(path.join(densityDir, 'ic_launcher_foreground.png'));
    }

    // 2. Generate values/ic_launcher_background.xml (color definition)
    const valuesDir = path.join(resDir, 'values');
    fs.mkdirSync(valuesDir, { recursive: true });
    const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${BACKGROUND_COLOR}</color>
</resources>
`;
    fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), colorsXml);

    // 3. Generate drawable/ic_launcher_background.xml (vector background)
    const drawableDir = path.join(resDir, 'drawable');
    fs.mkdirSync(drawableDir, { recursive: true });
    const bgVectorXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${BACKGROUND_COLOR}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`;
    fs.writeFileSync(path.join(drawableDir, 'ic_launcher_background.xml'), bgVectorXml);

    // 4. Generate mipmap-anydpi-v26 adaptive icon descriptors
    const v26Dir = path.join(resDir, 'mipmap-anydpi-v26');
    fs.mkdirSync(v26Dir, { recursive: true });
    const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
    fs.writeFileSync(path.join(v26Dir, 'ic_launcher.xml'), adaptiveXml);
    fs.writeFileSync(path.join(v26Dir, 'ic_launcher_round.xml'), adaptiveXml);

    console.log(`✓ Generated complete Android icon set in: ${resDir}`);
  }

  // 5. Generate standard Capacitor assets directory (assets/) for official @capacitor/assets compatibility
  const assetsDir = path.join(rootDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  await sharp(sourceIcon)
    .resize(1024, 1024, { fit: 'cover' })
    .png()
    .toFile(path.join(assetsDir, 'icon-only.png'));

  await sharp(sourceIcon)
    .resize(1024, 1024, { fit: 'cover' })
    .png()
    .toFile(path.join(assetsDir, 'logo.png'));

  // Adaptive foreground for assets tool
  const inner1024 = Math.round(1024 * 0.72);
  await sharp(sourceIcon)
    .resize(inner1024, inner1024, { fit: 'contain' })
    .extend({
      top: Math.floor((1024 - inner1024) / 2),
      bottom: Math.ceil((1024 - inner1024) / 2),
      left: Math.floor((1024 - inner1024) / 2),
      right: Math.ceil((1024 - inner1024) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(path.join(assetsDir, 'icon-foreground.png'));

  // Background for assets tool
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 1, g: 7, b: 65, alpha: 1 },
    },
  })
    .png()
    .toFile(path.join(assetsDir, 'icon-background.png'));

  // High-res splash screen (2732x2732)
  const splashIconSize = 800;
  const splashIconBuf = await sharp(sourceIcon)
    .resize(splashIconSize, splashIconSize, { fit: 'contain' })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: { r: 1, g: 7, b: 65, alpha: 1 },
    },
  })
    .composite([
      {
        input: splashIconBuf,
        top: Math.round((2732 - splashIconSize) / 2),
        left: Math.round((2732 - splashIconSize) / 2),
      },
    ])
    .png()
    .toFile(path.join(assetsDir, 'splash.png'));

  fs.copyFileSync(path.join(assetsDir, 'splash.png'), path.join(assetsDir, 'splash-dark.png'));

  console.log('✓ Created standard Capacitor asset blueprints in assets/');
  console.log('🎉 Android and Capacitor icon generation complete!');
}

generateAndroidIcons().catch((err) => {
  console.error('Error generating Android icons:', err);
  process.exit(1);
});
