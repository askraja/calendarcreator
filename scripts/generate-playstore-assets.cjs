/**
 * Sri Vaishnava Panchangam — Google Play Store Graphic Assets Generator
 *
 * Generates official Google Play Store listing graphics according to Google Play specs:
 * 1. App Icon: 512x512 PNG, 32-bit, solid background (no alpha transparency)
 * 2. Feature Graphic: 1024x500 PNG/JPEG landscape promotional banner
 */

let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('Play Store assets skipped (sharp not installed).');
  process.exit(0);
}
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const sourceIcon = path.join(rootDir, 'public', 'ThirumanKappu.png');
const outDir = path.join(rootDir, 'resources', 'playstore');

async function generatePlayStoreAssets() {
  console.log('📱 [Google Play Store] Generating store listing graphics...');

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // 1. Google Play App Icon (512x512, solid background #010741, no alpha)
  const iconSize = 512;
  const logoSize = 420; // 82% scale centered inside safe area
  const resizedLogo = await sharp(sourceIcon)
    .resize(logoSize, logoSize, { fit: 'contain', background: { r: 1, g: 7, b: 65, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: iconSize,
      height: iconSize,
      channels: 4,
      background: { r: 1, g: 7, b: 65, alpha: 1 }, // Solid #010741
    },
  })
    .composite([
      {
        input: resizedLogo,
        top: Math.round((iconSize - logoSize) / 2),
        left: Math.round((iconSize - logoSize) / 2),
      },
    ])
    .flatten({ background: '#010741' })
    .removeAlpha()
    .png()
    .toFile(path.join(outDir, 'playstore-icon-512.png'));

  console.log('✓ Created resources/playstore/playstore-icon-512.png (512x512 Solid 24-bit PNG)');

  // 2. Google Play Feature Graphic (1024x500)
  // Clean, high-impact spiritual presentation banner
  const fgWidth = 1024;
  const fgHeight = 500;

  // Thiruman symbol on the left/center: 360x360
  const bannerSymbolSize = 360;
  const symbolBuffer = await sharp(sourceIcon)
    .resize(bannerSymbolSize, bannerSymbolSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  // Create SVG banner overlay with elegant typography
  const textSvg = `
    <svg width="${fgWidth}" height="${fgHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020935" />
          <stop offset="40%" stop-color="#05124D" />
          <stop offset="100%" stop-color="#14061E" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FCD34D" />
          <stop offset="50%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#D97706" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Rich Spiritual Background -->
      <rect width="100%" height="100%" fill="url(#bgGrad)" />

      <!-- Decorative subtle borders -->
      <rect x="18" y="18" width="988" height="464" rx="8" fill="none" stroke="#D97757" stroke-width="1.5" stroke-opacity="0.35" />
      <rect x="24" y="24" width="976" height="452" rx="6" fill="none" stroke="#F59E0B" stroke-width="0.8" stroke-opacity="0.2" />

      <!-- Text Group (Right side) -->
      <g transform="translate(420, 110)">
        <!-- Pill Badge -->
        <rect x="0" y="0" width="280" height="28" rx="6" fill="#D97757" fill-opacity="0.2" stroke="#D97757" stroke-width="1" stroke-opacity="0.5" />
        <text x="140" y="19" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#FDBA74" text-anchor="middle" letter-spacing="1.5">
          SRI VAISHNAVA SAMPRADAYA
        </text>

        <!-- Main Title -->
        <text x="0" y="75" font-family="Georgia, serif, sans-serif" font-size="38" font-weight="bold" fill="#FFFFFF" letter-spacing="0.5">
          Shri Vaishnava
        </text>
        <text x="0" y="125" font-family="Georgia, serif, sans-serif" font-size="44" font-weight="bold" fill="url(#goldGrad)" letter-spacing="1">
          Panchangam
        </text>

        <!-- Subtitle & Script preview -->
        <text x="0" y="170" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="#E2E8F0">
          ஸ்ரீ வைணவ பஞ்சாங்கம் • श्रीवैष्णव-पञ्चाङ्गम्
        </text>

        <!-- Feature bullets -->
        <g transform="translate(0, 205)">
          <text x="0" y="0" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#CBD5E1">
            ✦ Sauramana &amp; Chandramana Dvi-Paddhati
          </text>
          <text x="0" y="26" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#CBD5E1">
            ✦ All Tarpanam Dates • Shraardham Calculator
          </text>
          <text x="0" y="52" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#CBD5E1">
            ✦ Alwars &amp; Acharyas Tirunakshatrams • 100% Offline
          </text>
        </g>
      </g>
    </svg>
  `;

  const bannerSvgBuffer = Buffer.from(textSvg);

  await sharp(bannerSvgBuffer)
    .composite([
      {
        input: symbolBuffer,
        top: Math.round((fgHeight - bannerSymbolSize) / 2),
        left: 45,
      },
    ])
    .png()
    .toFile(path.join(outDir, 'playstore-feature-graphic-1024x500.png'));

  console.log('✓ Created resources/playstore/playstore-feature-graphic-1024x500.png (1024x500 PNG)');
  console.log('🎉 Google Play Store graphic assets generated successfully!');
}

generatePlayStoreAssets().catch((err) => {
  console.error('Error generating Play Store assets:', err);
  process.exit(1);
});
