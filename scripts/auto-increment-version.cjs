const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const versionFilePath = path.join(rootDir, 'android-version.properties');
const gradleFilePath = path.join(rootDir, 'android/app/build.gradle');

// 1. Read existing version or initialize at VersionCode: 3, VersionName: 2.0
let currentCode = 3;

if (fs.existsSync(versionFilePath)) {
  const content = fs.readFileSync(versionFilePath, 'utf8');
  const codeMatch = content.match(/VERSION_CODE=(\d+)/);
  if (codeMatch) {
    currentCode = parseInt(codeMatch[1], 10);
  }
}

// Increment version code by 1 each time
const nextCode = currentCode + 1;
const nextName = `2.${nextCode - 3}`;

fs.writeFileSync(versionFilePath, `VERSION_CODE=${nextCode}\nVERSION_NAME=${nextName}\n`, 'utf8');
console.log(`[Version Auto-Increment] 🚀 Bumped to VersionCode: ${nextCode}, VersionName: ${nextName}`);

// 2. Patch android/app/build.gradle if it exists
if (fs.existsSync(gradleFilePath)) {
  let gradleContent = fs.readFileSync(gradleFilePath, 'utf8');

  // Completely replace or ensure clean versionCode and versionName assignments
  // Remove any previous complex project.hasProperty expressions
  gradleContent = gradleContent.replace(/versionCode\s+[^\n]+/g, `versionCode ${nextCode}`);
  gradleContent = gradleContent.replace(/versionName\s+[^\n]+/g, `versionName "${nextName}"`);

  fs.writeFileSync(gradleFilePath, gradleContent, 'utf8');
  console.log(`[Version Auto-Increment] ✅ Rewrote android/app/build.gradle with:`);
  console.log(`   versionCode ${nextCode}`);
  console.log(`   versionName "${nextName}"`);
} else {
  console.log(`[Version Auto-Increment] ⚠️ android/app/build.gradle not found at ${gradleFilePath}`);
}
