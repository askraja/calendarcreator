/**
 * Sri Vaishnava Panchangam — Apple App Store Graphic Assets & Icon Generator
 *
 * Generates official App Store Connect assets according to Apple Human Interface Guidelines:
 * 1. App Store Icon (1024x1024 PNG, strictly NO ALPHA CHANNEL / 24-bit RGB, solid background)
 *    Ensures compliance with Apple Error ITMS-90717: "The icon must not contain an alpha channel or transparency."
 * 2. Full Xcode AppIcon.appiconset catalog for iOS (iPhone) and iPadOS (iPad)
 * 3. Mac App Store 1024x1024 RGB icon
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const sourceIcon = path.join(rootDir, 'public', 'ThirumanKappu.png');
const appStoreDir = path.join(rootDir, 'resources', 'appstore');

async function generateAppleStoreAssets() {
  console.log('🍎 [Apple App Store] Generating App Store and iOS/iPadOS/macOS icon assets...');

  if (!fs.existsSync(sourceIcon)) {
    console.error('❌ Source icon not found at:', sourceIcon);
    return;
  }

  if (!fs.existsSync(appStoreDir)) {
    fs.mkdirSync(appStoreDir, { recursive: true });
  }

  // Generate 1024x1024 App Store Master Icon (STRICTLY NO ALPHA / 24-bit RGB)
  const appStore1024 = await sharp(sourceIcon)
    .resize(1024, 1024, { fit: 'cover' })
    .flatten({ background: '#010741' })
    .removeAlpha()
    .png({ progressive: false })
    .toBuffer();

  fs.writeFileSync(path.join(appStoreDir, 'AppStore-Icon-1024.png'), appStore1024);
  console.log('✓ Created resources/appstore/AppStore-Icon-1024.png (1024x1024, 24-bit RGB no-alpha)');

  // Delegate full Xcode AppIcon.appiconset + Safari touch icon generation cleanly
  execSync(`node "${path.join(__dirname, 'generate-ios-icons.cjs')}"`, { stdio: 'inherit' });

  console.log('🎉 Apple App Store icon assets generated successfully!');
}

generateAppleStoreAssets().catch((err) => {
  console.error('Error generating Apple App Store assets:', err);
  process.exit(1);
});
