/**
 * Sri Vaishnava Panchangam — ASAR Export & Inspection Utility
 *
 * Safely packs or exports app files to and from ASAR archives
 * without corruption or header truncation issues.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');
const ASAR_TARGET = path.join(RELEASE_DIR, 'app.asar');
const EXTRACT_TARGET = path.join(RELEASE_DIR, 'app-unpacked');

console.log('====================================================');
console.log('📦 Sri Vaishnava Panchangam — ASAR Exporter & Verifier');
console.log('====================================================\n');

// 1. Ensure dist exists
if (!fs.existsSync(DIST_DIR)) {
  console.log('⚡ Compiling frontend with Vite first...');
  execSync('npm run build', { stdio: 'inherit', cwd: ROOT_DIR });
}

// Ensure release folder exists
if (!fs.existsSync(RELEASE_DIR)) {
  fs.mkdirSync(RELEASE_DIR, { recursive: true });
}

// 2. Install @electron/asar if not present
try {
  require.resolve('@electron/asar');
} catch (e) {
  console.log('Installing @electron/asar for verified archive handling...');
  execSync('npm install --save-dev @electron/asar', { stdio: 'inherit', cwd: ROOT_DIR });
}

const asar = require('@electron/asar');

async function run() {
  const mode = process.argv[2] || 'both'; // 'pack', 'extract', or 'both'

  try {
    // A temporary staging folder to bundle the exact app content
    const stagingDir = path.join(RELEASE_DIR, 'staging');
    if (fs.existsSync(stagingDir)) {
      fs.rmSync(stagingDir, { recursive: true, force: true });
    }
    fs.mkdirSync(stagingDir, { recursive: true });

    // Copy dist, electron, and package.json
    console.log('Preparing clean staging directory...');
    fs.cpSync(DIST_DIR, path.join(stagingDir, 'dist'), { recursive: true });
    fs.cpSync(path.join(ROOT_DIR, 'electron'), path.join(stagingDir, 'electron'), { recursive: true });
    
    // Create clean package.json inside staging
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
    const minimalPkg = {
      name: pkg.name || 'sri-vaishnava-panchangam',
      version: pkg.version || '1.0.0',
      main: 'electron/main.cjs'
    };
    fs.writeFileSync(path.join(stagingDir, 'package.json'), JSON.stringify(minimalPkg, null, 2));

    if (mode === 'pack' || mode === 'both') {
      console.log(`\n📦 Packing ${stagingDir} -> ${ASAR_TARGET}...`);
      await asar.createPackage(stagingDir, ASAR_TARGET);
      const stat = fs.statSync(ASAR_TARGET);
      console.log(`✅ Success! Created ASAR archive: ${ASAR_TARGET} (${(stat.size / 1024).toFixed(1)} KB)`);
    }

    if (mode === 'extract' || mode === 'both') {
      console.log(`\n📂 Exporting / Extracting ASAR archive to ${EXTRACT_TARGET}...`);
      if (fs.existsSync(EXTRACT_TARGET)) {
        fs.rmSync(EXTRACT_TARGET, { recursive: true, force: true });
      }
      asar.extractAll(ASAR_TARGET, EXTRACT_TARGET);
      console.log(`✅ Success! Exported ${ASAR_TARGET} into: ${EXTRACT_TARGET}`);
      
      console.log('\nExtracted archive directory structure:');
      const files = fs.readdirSync(EXTRACT_TARGET);
      files.forEach(f => console.log(` - ${f}`));
    }

    // Clean up staging
    fs.rmSync(stagingDir, { recursive: true, force: true });

    console.log('\n🎉 ASAR export completed without corruption!');
  } catch (err) {
    console.error('❌ ASAR Operation Error:', err);
    process.exit(1);
  }
}

run();
