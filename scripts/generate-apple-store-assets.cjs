/**
 * Sri Vaishnava Panchangam — Apple App Store Graphic Assets & Icon Generator
 *
 * Generates official App Store Connect assets according to Apple Human Interface Guidelines:
 * 1. App Store Icon (1024x1024 PNG, strictly NO ALPHA CHANNEL / 24-bit RGB, solid background)
 *    Ensures compliance with Apple Error ITMS-90717: "The icon must not contain an alpha channel or transparency."
 * 2. Full Xcode AppIcon.appiconset catalog for iOS (iPhone) and iPadOS (iPad)
 * 3. Safari Apple Touch Icons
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
const appStoreDir = path.join(rootDir, 'resources', 'appstore');

async function generateAppleStoreAssets() {
  console.log('🍎 [Apple App Store] Generating App Store and iOS/iPadOS/macOS icon assets...');

  if (!sourceIcon) {
    console.error('❌ Source icon not found in public/ThirumanKappu.png or build/icon.png');
    process.exit(1);
  }

  if (!fs.existsSync(appStoreDir)) {
    fs.mkdirSync(appStoreDir, { recursive: true });
  }

  const destMaster = path.join(appStoreDir, 'AppStore-Icon-1024.png');

  if (sharp) {
    // Generate 1024x1024 App Store Master Icon (STRICTLY NO ALPHA / 24-bit RGB)
    const appStore1024 = await sharp(sourceIcon)
      .resize(1024, 1024, { fit: 'cover' })
      .flatten({ background: '#010741' })
      .removeAlpha()
      .png({ progressive: false })
      .toBuffer();

    fs.writeFileSync(destMaster, appStore1024);
    console.log('✓ Created resources/appstore/AppStore-Icon-1024.png (1024x1024, 24-bit RGB no-alpha)');
  } else if (process.platform === 'darwin') {
    execSync(`sips -s format png -z 1024 1024 "${sourceIcon}" --out "${destMaster}"`, { stdio: 'ignore' });
    console.log('✓ Created resources/appstore/AppStore-Icon-1024.png via macOS sips');
  } else {
    console.warn('⚠️ sharp not installed on non-macOS host; keeping existing AppStore-Icon-1024.png');
  }

  // Delegate full Xcode AppIcon.appiconset + Safari touch icon generation cleanly
  execSync(`node "${path.join(__dirname, 'generate-ios-icons.cjs')}"`, { stdio: 'inherit' });

  // Ensure Xcode macOS/Catalyst menu bar includes File/Window -> Main Window (⌘N) reopen action
  execSync(`node "${path.join(__dirname, 'patch-ios-mac-menu.cjs')}"`, { stdio: 'inherit' });

  console.log('🎉 Apple App Store icon assets generated successfully!');
}

generateAppleStoreAssets().catch((err) => {
  console.error('Error generating Apple App Store assets:', err);
  process.exit(1);
});
