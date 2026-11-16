const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pkgPath = path.join(rootDir, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

const args = process.argv.slice(2);
let mode = '--get';
let targetVersion = null;
let buildNumber = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--get') {
    mode = '--get';
  } else if (args[i] === '--set' && args[i + 1]) {
    mode = '--set';
    targetVersion = args[++i];
  } else if (args[i] === '--bump' && args[i + 1]) {
    mode = '--bump';
    targetVersion = args[++i]; // 'patch', 'minor', or 'major'
  } else if (args[i] === '--build' && args[i + 1]) {
    buildNumber = args[++i];
  }
}

let [major, minor, patch] = (pkg.version || '1.0.0').split('.').map(n => parseInt(n, 10) || 0);

if (mode === '--bump') {
  if (targetVersion === 'major') {
    major++;
    minor = 0;
    patch = 0;
  } else if (targetVersion === 'minor') {
    minor++;
    patch = 0;
  } else {
    // default patch bump
    patch++;
  }
  pkg.version = `${major}.${minor}.${patch}`;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
} else if (mode === '--set') {
  // Clean version string
  const clean = targetVersion.replace(/^v/, '').trim();
  pkg.version = clean;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
}

// Store build metadata
const metaFile = path.join(rootDir, 'mac-version.json');
let meta = { version: pkg.version, buildNumber: 1 };
if (fs.existsSync(metaFile)) {
  try {
    meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  } catch (e) {}
}

meta.version = pkg.version;
if (buildNumber) {
  meta.buildNumber = parseInt(buildNumber, 10) || 1;
} else if (mode === '--bump' || mode === '--set') {
  meta.buildNumber = (meta.buildNumber || 0) + 1;
}
fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  version: pkg.version,
  buildNumber: meta.buildNumber
}));
