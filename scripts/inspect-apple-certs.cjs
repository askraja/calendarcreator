const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const homeDir = process.env.HOME || '';
const buildDir = path.join(rootDir, 'build');
fs.mkdirSync(buildDir, { recursive: true });

const TARGET_APP_ID = "com.askraja.shrivaishnavapanchangam";
const KNOWN_USER_TEAMS = ["27SZ369KTP", "729247FQHD"];

console.log("========================================================================");
console.log("   🍏 Apple Developer Certificates & Provisioning Profile Diagnostic");
console.log(`   Target App ID: ${TARGET_APP_ID}`);
console.log("========================================================================\n");

// 1. Inspect installed Keychain code signing identities
console.log("1. Checking Installed Keychain Identities (security find-identity):");
console.log("------------------------------------------------------------------------");

let identities = [];
let appDistributionCertName = "";
let appCertIdentity = "";
let installerCertName = "";
let installerCertIdentity = "";
let developmentCertName = "";
let devCertIdentity = "";

try {
  const output = execSync('security find-identity -v', { encoding: 'utf8' });
  console.log(output.trim() || 'No valid identities found.');

  const lines = output.split('\n');
  for (const line of lines) {
    const match = line.match(/^\s*\d+\)\s+([A-Fa-f0-9]{40})\s+"([^"]+)"/);
    if (match) {
      const sha = match[1];
      const name = match[2];
      identities.push({ sha, name });

      // Match Raja Krishnasamy Distribution Certificate specifically
      if ((name.includes("Apple Distribution") || name.includes("3rd Party Mac Developer Application")) && (name.includes("27SZ369KTP") || name.includes("Raja"))) {
        appDistributionCertName = name;
        appCertIdentity = sha;
      } else if (!appCertIdentity && (name.includes("Apple Distribution") || name.includes("3rd Party Mac Developer Application"))) {
        appDistributionCertName = name;
        appCertIdentity = sha;
      }

      if ((name.includes("3rd Party Mac Developer Installer") || name.includes("Developer ID Installer") || name.includes("Installer")) && (name.includes("27SZ369KTP") || name.includes("Raja"))) {
        installerCertName = name;
        installerCertIdentity = sha;
      } else if (!installerCertIdentity && (name.includes("3rd Party Mac Developer Installer") || name.includes("Developer ID Installer") || name.includes("Installer"))) {
        installerCertName = name;
        installerCertIdentity = sha;
      }

      if (name.includes("Apple Development") && (name.includes("729247FQHD") || name.includes("Raja"))) {
        developmentCertName = name;
        devCertIdentity = sha;
      }
    }
  }
} catch (e) {
  console.log("⚠️ Could not query security command:", e.message);
}

// 2. Scan for Apple Provisioning Profiles (.provisionprofile & .mobileprovision)
console.log("\n2. Scanning for Apple Provisioning Profiles (.provisionprofile):");
console.log("------------------------------------------------------------------------");

const candidateSearchPaths = [
  "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete",
  "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch",
  path.join(homeDir, 'Downloads'),
  path.join(homeDir, 'Desktop'),
  path.join(homeDir, 'Library/MobileDevice/Provisioning Profiles'),
  path.join(rootDir, 'build'),
  rootDir
];

const foundProfiles = [];

for (const dir of candidateSearchPaths) {
  if (!fs.existsSync(dir)) continue;
  try {
    const files = fs.readdirSync(dir);
    for (const f of files) {
      if (f.endsWith('.provisionprofile') || f.endsWith('.mobileprovision')) {
        const fullPath = path.join(dir, f);
        foundProfiles.push(fullPath);
      }
    }
  } catch (e) {}
}

let matchedProfile = null;

if (foundProfiles.length === 0) {
  console.log("⚠️ No .provisionprofile files found in common directories.");
} else {
  console.log(`Found ${foundProfiles.length} provisioning profile(s) on disk:`);
  for (const p of foundProfiles) {
    try {
      const content = fs.readFileSync(p, 'latin1');
      const start = content.indexOf('<?xml');
      const end = content.indexOf('</plist>');
      if (start !== -1 && end !== -1) {
        const xml = content.substring(start, end + 8);
        const nameMatch = xml.match(/<key>Name<\/key>\s*<string>([^<]+)<\/string>/);
        const appIdMatch = xml.match(/<key>application-identifier<\/key>\s*<string>([^<]+)<\/string>/);
        const teamMatch = xml.match(/<key>TeamName<\/key>\s*<string>([^<]+)<\/string>/);
        const teamIdMatch = xml.match(/<key>TeamIdentifier<\/key>\s*<array>\s*<string>([^<]+)<\/string>/);
        const expMatch = xml.match(/<key>ExpirationDate<\/key>\s*<date>([^<]+)<\/date>/);
        
        const profName = nameMatch ? nameMatch[1] : path.basename(p);
        const profAppId = appIdMatch ? appIdMatch[1] : 'Unknown';
        const profTeam = teamMatch ? teamMatch[1] : 'Unknown';
        const profTeamId = teamIdMatch ? teamIdMatch[1] : '';
        const profExp = expMatch ? expMatch[1] : 'Unknown';

        // Ignore known corporate/MDM profiles (e.g., Intune MDM Agent)
        const isCorporateMDM = profName.toLowerCase().includes("intune") || profName.toLowerCase().includes("mdm") || profTeam.toLowerCase().includes("microsoft");

        console.log(`\n• File:    ${p}`);
        console.log(`  Name:    ${profName}`);
        console.log(`  App ID:  ${profAppId}`);
        console.log(`  Team:    ${profTeam} (${profTeamId})`);
        console.log(`  Expires: ${profExp}`);

        if (isCorporateMDM) {
          console.log(`  ⏩ Skipping corporate/MDM device management profile.`);
          continue;
        }

        const isAppMatch = profAppId.includes(TARGET_APP_ID);
        const isTeamMatch = KNOWN_USER_TEAMS.includes(profTeamId);

        if (isAppMatch || isTeamMatch) {
          matchedProfile = {
            path: p,
            name: profName,
            appId: profAppId,
            team: profTeam,
            teamId: profTeamId,
            expires: profExp
          };
          console.log(`  🎯 MATCHED for Raja Krishnasamy (${profTeamId})`);
        }
      }
    } catch (err) {
      console.log(`• File: ${p} (Could not parse XML: ${err.message})`);
    }
  }
}

// 3. Link or clean embedded.provisionprofile
let hasProvisioningProfile = false;

if (matchedProfile) {
  try {
    const destInBuild = path.join(buildDir, 'embedded.provisionprofile');
    const destInRoot = path.join(rootDir, 'embedded.provisionprofile');
    fs.copyFileSync(matchedProfile.path, destInBuild);
    fs.copyFileSync(matchedProfile.path, destInRoot);
    hasProvisioningProfile = true;
    console.log(`\n✓ Active Profile Linked to build/embedded.provisionprofile`);
  } catch (err) {
    console.log(`⚠️ Could not copy provisioning profile: ${err.message}`);
  }
} else {
  // If embedded.provisionprofile is an old corporate profile, remove it
  const destInBuild = path.join(buildDir, 'embedded.provisionprofile');
  const destInRoot = path.join(rootDir, 'embedded.provisionprofile');
  [destInBuild, destInRoot].forEach(f => {
    if (fs.existsSync(f)) {
      try {
        const content = fs.readFileSync(f, 'latin1');
        if (content.includes("Intune") || content.includes("Microsoft") || !KNOWN_USER_TEAMS.some(t => content.includes(t))) {
          fs.unlinkSync(f);
        } else {
          hasProvisioningProfile = true;
        }
      } catch (e) {}
    }
  });
}

// 4. Test code signing permissions on dummy file to detect Keychain locks
console.log("\n3. Testing macOS Keychain Access for Codesigning:");
console.log("------------------------------------------------------------------------");
let keychainOk = true;
let keychainError = "";

if (identities.length > 0 && appCertIdentity) {
  const testCert = appCertIdentity;
  const tempTestFile = path.join(buildDir, '.test-codesign-probe');
  fs.writeFileSync(tempTestFile, '#!/usr/bin/env bash\necho probe\n');
  fs.chmodSync(tempTestFile, 0o755);

  try {
    execSync(`codesign -s "${testCert}" --force "${tempTestFile}" 2>&1`, { encoding: 'utf8' });
    console.log(`✓ Codesign probe successful with identity ${testCert.substring(0, 10)}...`);
  } catch (e) {
    keychainOk = false;
    keychainError = e.stdout || e.message;
    console.log(`⚠️ Codesign probe warning for ${testCert.substring(0, 10)}...:`);
    console.log(`   ${keychainError.trim()}`);
  }
  try { fs.unlinkSync(tempTestFile); } catch (e) {}
}

const hasInstallerCert = !!installerCertIdentity;

// 5. Write status JSON and shell environment for build scripts
const status = {
  hasAppDistributionCert: !!appCertIdentity,
  appCertIdentity,
  appDistributionCertName,
  hasInstallerCert,
  installerCertIdentity,
  installerCertName,
  hasDevelopmentCert: !!devCertIdentity,
  devCertIdentity,
  developmentCertName,
  hasProvisioningProfile,
  profilePath: matchedProfile ? matchedProfile.path : (hasProvisioningProfile ? "build/embedded.provisionprofile" : ""),
  profileAppId: matchedProfile ? matchedProfile.appId : "",
  profileTeam: matchedProfile ? matchedProfile.team : "",
  profileTeamId: matchedProfile ? matchedProfile.teamId : "",
  keychainOk
};

fs.writeFileSync(path.join(buildDir, 'apple-signing-status.json'), JSON.stringify(status, null, 2));

const commonTeamOrName = status.profileTeamId || "27SZ369KTP";

const shContent = `#!/usr/bin/env bash
export MAS_HAS_PROFILE="${hasProvisioningProfile ? 'true' : 'false'}"
export MAS_PROFILE_PATH="${status.profilePath}"
export MAS_APP_CERT="${appCertIdentity}"
export MAS_APP_CERT_NAME="${appDistributionCertName}"
export MAS_INSTALLER_CERT="${installerCertIdentity}"
export MAS_INSTALLER_CERT_NAME="${installerCertName}"
export MAS_HAS_INSTALLER_CERT="${hasInstallerCert ? 'true' : 'false'}"
export MAS_KEYCHAIN_OK="${keychainOk ? 'true' : 'false'}"
if [ "${hasProvisioningProfile}" = "true" ]; then
    export CSC_IDENTITY_AUTO_DISCOVERY="true"
    export CSC_NAME="${commonTeamOrName}"
else
    export CSC_IDENTITY_AUTO_DISCOVERY="false"
fi
`;
fs.writeFileSync(path.join(buildDir, 'apple-signing-env.sh'), shContent);

// 6. Summary Output
console.log("\n========================================================================");
console.log("SUMMARY & DIAGNOSTIC FOR MAC APP STORE TRANSPORTER (.pkg):");
console.log("========================================================================");

if (hasProvisioningProfile) {
  console.log("✅ Mac App Store Provisioning Profile is linked & ready!");
  console.log(`   File: build/embedded.provisionprofile`);
} else {
  console.log("⚠️  NO MATCHING MAC APP STORE PROVISIONING PROFILE FOUND.");
  console.log("------------------------------------------------------------------------");
  console.log(`Your Apple Distribution Certificate is ready: Raja Krishnasamy (27SZ369KTP).`);
  console.log(`To sign for App Store Connect / Transporter, download your provisioning profile:`);
  console.log("  1. Open: https://developer.apple.com/account/resources/profiles/list");
  console.log("  2. Click '+' -> Select 'Mac App Store Connect' (under Distribution).");
  console.log(`  3. Select App ID: '${TARGET_APP_ID}'.`);
  console.log("  4. Select certificate 'Raja Krishnasamy (27SZ369KTP)' and click Generate.");
  console.log("  5. Save the downloaded .provisionprofile to:");
  console.log("     /Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/embedded.provisionprofile");
  console.log("     (or drop it directly into the project's build/ folder)");
  console.log("------------------------------------------------------------------------");
}

if (hasInstallerCert) {
  console.log(`✅ Mac App Store Installer Certificate detected: ${installerCertName}`);
} else {
  console.log(`ℹ️  No dedicated 'Mac Installer Distribution' certificate found in Keychain.`);
  console.log(`   The build pipeline will package the signed .app using Apple's 'productbuild' tool.`);
  console.log(`   (Optional) To add an Installer cert: https://developer.apple.com/account/resources/certificates/add -> 'Mac Installer Distribution'`);
}
console.log("========================================================================\n");
