const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EXPECTED_SHA1 = "57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7".toUpperCase().trim();
const WRONG_DEBUG_SHA1 = "FD:E8:A4:2C:DF:15:04:66:2E:C4:FB:32:B5:4C:2B:33:FF:68:63:6A".toUpperCase().trim();

// Specific keystore requested by user
const PRIMARY_KEYSTORE = "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/panchkeyv3.jks";

// Parse CLI flags
const args = process.argv.slice(2);
let customKeystore = null;
let allowMismatch = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--force' || args[i] === '--allow-mismatch') {
    allowMismatch = true;
  } else if (!args[i].startsWith('-') && !customKeystore) {
    customKeystore = args[i];
  }
}

const candidateDirs = [
  "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete",
  "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch",
  path.resolve(__dirname, '..'),
  path.resolve(__dirname, '../android'),
  path.resolve(process.env.HOME || '', '.android')
];

const passwords = [
  "nimqu3-nygvur-seXgot",
  "android",
  "panchangam",
  "pachangam",
  ""
];

console.log("========================================================================");
console.log("   🔍 Android Keystore Diagnostic & Matching Tool");
console.log("   Primary Keystore Target: " + PRIMARY_KEYSTORE);
console.log("   Google Play Expected SHA1: " + EXPECTED_SHA1);
console.log("========================================================================\n");

function findKeystoreFiles() {
  const found = [];
  const seen = new Set();

  function addFile(f) {
    if (f && fs.existsSync(f) && !seen.has(f)) {
      seen.add(f);
      found.push(f);
    }
  }

  // 1. Explicit CLI argument (if provided)
  if (customKeystore) {
    addFile(customKeystore);
  }

  // 2. Primary designated keystore
  addFile(PRIMARY_KEYSTORE);

  // 3. Scan candidate directories
  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      for (const f of files) {
        if (f.endsWith('.jks') || f.endsWith('.keystore')) {
          addFile(path.join(dir, f));
        }
      }
    } catch (e) {}
  }

  return found;
}

const files = findKeystoreFiles();
console.log(`Found ${files.length} candidate keystore file(s):\n`);
for (const f of files) {
  const isPrimary = (f === PRIMARY_KEYSTORE || f === customKeystore) ? " ⭐ (PRIMARY)" : "";
  console.log(`  📁 ${f}${isPrimary}`);
}
console.log("");

let matchedKeystore = null;
let matchedAlias = null;
let matchedPass = null;
let primaryFallback = null;

const report = [];

for (const filePath of files) {
  let inspected = false;
  for (const pass of passwords) {
    try {
      const cmd = `keytool -list -v -keystore "${filePath}" -storepass "${pass}"`;
      const output = execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      inspected = true;

      // Parse aliases and certificate fingerprints
      const entries = output.split(/Alias name:\s+/i);
      for (let i = 1; i < entries.length; i++) {
        const entry = entries[i];
        const alias = entry.split('\n')[0].trim();
        const sha1Match = entry.match(/SHA1:\s*([0-9A-Fa-f:]+)/i);
        const sha256Match = entry.match(/SHA256:\s*([0-9A-Fa-f:]+)/i);
        const sha1 = sha1Match ? sha1Match[1].toUpperCase().trim() : "UNKNOWN";
        const sha256 = sha256Match ? sha256Match[1].toUpperCase().trim() : "UNKNOWN";

        let status = "OTHER";
        if (sha1 === EXPECTED_SHA1) {
          status = "✅ MATCH (Google Play Required Key)";
          if (!matchedKeystore) {
            matchedKeystore = filePath;
            matchedAlias = alias;
            matchedPass = pass;
          }
        } else if (sha1 === WRONG_DEBUG_SHA1) {
          status = "❌ WRONG KEY (Android Debug Keystore)";
        } else {
          status = "ℹ️ Release Key (SHA1: " + sha1 + ")";
        }

        // Keep track of primary keystore info even if fingerprint doesn't match Google Play yet
        if ((filePath === PRIMARY_KEYSTORE || filePath === customKeystore) && !primaryFallback && sha1 !== WRONG_DEBUG_SHA1) {
          primaryFallback = {
            keystorePath: filePath,
            alias: alias,
            password: pass,
            sha1: sha1,
            sha256: sha256
          };
        }

        report.push({ file: filePath, alias, sha1, sha256, pass, status });
      }
      break;
    } catch (err) {
      // password failed or invalid keystore format
    }
  }
  if (!inspected) {
    report.push({ file: filePath, alias: "N/A", sha1: "N/A", sha256: "N/A", pass: "Unknown", status: "⚠️ Password invalid or cannot read" });
  }
}

console.log("------------------------------------------------------------------------");
console.log("KEYSTORE ANALYSIS RESULTS:");
console.log("------------------------------------------------------------------------");
for (const r of report) {
  console.log(`\n• File:   ${r.file}`);
  console.log(`  Alias:  ${r.alias}`);
  console.log(`  SHA1:   ${r.sha1}`);
  if (r.sha256 !== "N/A") {
    console.log(`  SHA256: ${r.sha256}`);
  }
  console.log(`  Status: ${r.status}`);
}
console.log("\n------------------------------------------------------------------------");

const rootDir = path.resolve(__dirname, '..');
const appDir = path.join(rootDir, 'android/app');

function finalizeConfig(chosenKeystore, chosenAlias, chosenPass, chosenSha1) {
  if (fs.existsSync(appDir)) {
    const destKey = path.join(appDir, 'release-key.jks');
    fs.copyFileSync(chosenKeystore, destKey);
    console.log(`  ✓ Copied release keystore to: android/app/release-key.jks`);
  }

  const config = {
    keystorePath: chosenKeystore,
    alias: chosenAlias,
    password: chosenPass,
    sha1: chosenSha1,
    expectedSha1: EXPECTED_SHA1
  };
  fs.writeFileSync(path.join(rootDir, 'android-keystore-config.json'), JSON.stringify(config, null, 2), 'utf8');
}

if (customKeystore && primaryFallback && primaryFallback.keystorePath === customKeystore && primaryFallback.sha1 !== EXPECTED_SHA1) {
  console.log("\n⚠️ Using explicitly requested keystore: " + primaryFallback.keystorePath);
  console.log(`  Key Alias:     ${primaryFallback.alias}`);
  console.log(`  Actual SHA1:   ${primaryFallback.sha1}`);
  console.log(`  Expected SHA1: ${EXPECTED_SHA1}`);
  finalizeConfig(primaryFallback.keystorePath, primaryFallback.alias, primaryFallback.password, primaryFallback.sha1);
  process.exit(0);
} else if (matchedKeystore && matchedAlias) {
  console.log("\n🎉 SUCCESS: Found exact keystore matching Google Play's required key!");
  console.log(`  Keystore File: ${matchedKeystore}`);
  console.log(`  Key Alias:     ${matchedAlias}`);
  console.log(`  SHA1:          ${EXPECTED_SHA1}`);

  finalizeConfig(matchedKeystore, matchedAlias, matchedPass, EXPECTED_SHA1);
  process.exit(0);
} else if (primaryFallback && (allowMismatch || primaryFallback.keystorePath === PRIMARY_KEYSTORE)) {
  console.log("\n⚠️ Using designated primary keystore: " + primaryFallback.keystorePath);
  console.log(`  Key Alias:     ${primaryFallback.alias}`);
  console.log(`  Actual SHA1:   ${primaryFallback.sha1}`);
  console.log(`  Expected SHA1: ${EXPECTED_SHA1}`);

  if (primaryFallback.sha1 !== EXPECTED_SHA1 && !allowMismatch) {
    console.log("\n💡 NOTE: If you recently registered or updated this key in Google Play Console,");
    console.log("   or if this is your new release key, the script will proceed with this key.");
  }

  finalizeConfig(primaryFallback.keystorePath, primaryFallback.alias, primaryFallback.password, primaryFallback.sha1);
  process.exit(0);
} else {
  console.error("\n❌ CRITICAL: Could not find or read a valid release keystore.");
  console.error(`   Looked for: ${PRIMARY_KEYSTORE}`);
  console.error(`   Expected Google Play SHA1: ${EXPECTED_SHA1}`);
  process.exit(1);
}
