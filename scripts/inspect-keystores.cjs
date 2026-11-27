const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const { resolveGeminiPanchPaths } = require('./resolve-gemini-panch.cjs');

const EXPECTED_SHA1 = "57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7".toUpperCase().trim();
const WRONG_DEBUG_SHA1 = "FD:E8:A4:2C:DF:15:04:66:2E:C4:FB:32:B5:4C:2B:33:FF:68:63:6A".toUpperCase().trim();

const { rootDir, homeDir, geminiPanchDir, doNotDeleteDir } = resolveGeminiPanchPaths();

function isWorkingKeytool(binPath) {
  try {
    const res = spawnSync(binPath, ['-help'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    if (res.error) return false;
    const combined = `${res.stdout || ''}\n${res.stderr || ''}`;
    if (combined.includes('Unable to locate a Java Runtime')) return false;
    return res.status === 0 || combined.includes('Key and Certificate Management Tool') || combined.includes('-list');
  } catch (e) {
    return false;
  }
}

function resolveKeytoolBinary() {
  const candidates = [];
  if (process.env.JAVA_HOME) {
    candidates.push(path.join(process.env.JAVA_HOME, 'bin', 'keytool'));
  }
  candidates.push('keytool');

  const jdkHomes = [
    '/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home',
    '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
    '/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home',
    '/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home',
    '/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
    '/usr/local/opt/openjdk/libexec/openjdk.jdk/Contents/Home',
    '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
    path.join(homeDir, 'Applications', 'Android Studio.app', 'Contents', 'jbr', 'Contents', 'Home')
  ];

  // Also scan /Library/Java/JavaVirtualMachines on macOS
  const jvmBase = '/Library/Java/JavaVirtualMachines';
  if (fs.existsSync(jvmBase)) {
    try {
      for (const entry of fs.readdirSync(jvmBase)) {
        jdkHomes.push(path.join(jvmBase, entry, 'Contents', 'Home'));
      }
    } catch (e) {}
  }

  for (const h of jdkHomes) {
    const kt = path.join(h, 'bin', 'keytool');
    if (fs.existsSync(kt)) candidates.push(kt);
  }

  for (const bin of candidates) {
    if (isWorkingKeytool(bin)) {
      return bin;
    }
  }
  return null;
}

const KEYTOOL_BIN = resolveKeytoolBinary();

// Primary keystore inside <GeminiPanch>/DoNotDelete
const PREFERRED_KEYSTORE_NAMES = ["panchkeyv3.jks", "panchangamkey.jks", "pachangamkey.jks"];
const PRIMARY_KEYSTORE =
  PREFERRED_KEYSTORE_NAMES.map(name => path.join(doNotDeleteDir, name)).find(p => fs.existsSync(p)) ||
  path.join(doNotDeleteDir, "panchkeyv3.jks");

// Parse CLI flags
const args = process.argv.slice(2);
let customKeystore = null;
let allowMismatch = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--force' || args[i] === '--allow-mismatch') {
    allowMismatch = true;
  } else if (!args[i].startsWith('-') && !customKeystore) {
    customKeystore = path.resolve(args[i]);
  }
}

const candidateDirs = [
  doNotDeleteDir,
  geminiPanchDir,
  rootDir,
  path.join(rootDir, 'android'),
  path.resolve(homeDir, '.android')
];

const passwords = [
  ...(process.env.KEYSTORE_PASS ? [process.env.KEYSTORE_PASS] : []),
  "nimqu3-nygvur-seXgot",
  "android",
  "panchangam",
  "pachangam",
  ""
];

console.log("========================================================================");
console.log("   🔍 Android Keystore Diagnostic & Matching Tool");
console.log("   GeminiPanch Base Dir:     " + geminiPanchDir);
console.log("   DoNotDelete Directory:    " + doNotDeleteDir);
console.log("   Primary Keystore Target:  " + PRIMARY_KEYSTORE);
console.log("   Google Play Expected SHA1: " + EXPECTED_SHA1);
console.log("   Keytool Binary:           " + (KEYTOOL_BIN || "NOT FOUND (Java JDK missing)"));
console.log("========================================================================\n");

if (!KEYTOOL_BIN) {
  console.error("❌ CRITICAL: No working Java 'keytool' runtime was found on this machine.");
  console.error("   On macOS, /usr/bin/keytool is a stub that fails until a JDK (17 or 21) is installed.");
  console.error("   Install OpenJDK 17 via Homebrew:");
  console.error("     brew install openjdk@17");
  console.error("     sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk");
  process.exit(1);
}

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
  let lastError = "";
  let fileSize = -1;
  try {
    fileSize = fs.statSync(filePath).size;
  } catch (e) {}

  for (const pass of passwords) {
    const res = spawnSync(
      KEYTOOL_BIN,
      ['-J-Duser.language=en', '-list', '-v', '-keystore', filePath, '-storepass', pass],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );

    if (res.status === 0 && res.stdout) {
      const output = res.stdout;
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
    } else if (!lastError) {
      const errText = ((res.stderr || '') + '\n' + (res.stdout || '')).trim();
      const firstLine = errText.split('\n').find(l => l.trim().length > 0) || (res.error ? res.error.message : '');
      lastError = firstLine;
    }
  }
  if (!inspected) {
    const detail = fileSize === 0
      ? "File is 0 bytes (empty or not yet downloaded from cloud sync)"
      : (lastError || "Password invalid or cannot read");
    report.push({
      file: filePath,
      alias: "N/A",
      sha1: "N/A",
      sha256: "N/A",
      pass: "Unknown",
      status: `⚠️ ${detail}`
    });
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
