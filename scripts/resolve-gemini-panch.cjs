const fs = require('fs');
const path = require('path');

/**
 * Resolves the portable GeminiPanch base directory and standard subdirectories
 * across any machine, regardless of username or parent folder path.
 *
 * Expected layout:
 *   <any-path>/GeminiPanch/
 *     ├── DoNotDelete/
 *     │   ├── panchkeyv3.jks (or *.jks / *.keystore)
 *     │   ├── embedded.provisionprofile (optional)
 *     │   └── buildoutput/
 *     └── sri-vaishnava-panchangam/
 */
function resolveGeminiPanchPaths(customRootDir) {
  const rootDir = path.resolve(customRootDir || path.resolve(__dirname, '..'));
  const homeDir = process.env.HOME || process.env.USERPROFILE || '';
  const origPwd = process.env.ORIG_PWD ? path.resolve(process.env.ORIG_PWD) : process.cwd();

  let geminiPanchDir = '';

  // 1. Explicit environment variable override
  if (process.env.GEMINI_PANCH_DIR && process.env.GEMINI_PANCH_DIR.trim()) {
    geminiPanchDir = path.resolve(process.env.GEMINI_PANCH_DIR.trim());
  }

  // 2. Walk upward from rootDir looking for a directory named "GeminiPanch"
  if (!geminiPanchDir) {
    let cur = rootDir;
    while (cur && cur !== path.dirname(cur)) {
      if (path.basename(cur).toLowerCase() === 'geminipanch') {
        geminiPanchDir = cur;
        break;
      }
      cur = path.dirname(cur);
    }
  }

  // 3. Check if parent of rootDir contains DoNotDelete/
  const rootParent = path.dirname(rootDir);
  if (!geminiPanchDir && fs.existsSync(path.join(rootParent, 'DoNotDelete'))) {
    geminiPanchDir = rootParent;
  }

  // 4. Check if rootDir itself contains DoNotDelete/
  if (!geminiPanchDir && fs.existsSync(path.join(rootDir, 'DoNotDelete'))) {
    geminiPanchDir = rootDir;
  }

  // 5. Check caller's working directory
  if (
    !geminiPanchDir &&
    (fs.existsSync(path.join(origPwd, 'DoNotDelete')) ||
      path.basename(origPwd).toLowerCase() === 'geminipanch')
  ) {
    geminiPanchDir = origPwd;
  }

  // 6. Check common portable locations under $HOME
  if (!geminiPanchDir && homeDir) {
    const candidates = [
      path.join(homeDir, 'GeminiPanch'),
      path.join(homeDir, 'repos', 'GeminiPanch'),
      path.join(homeDir, 'Documents', 'GeminiPanch'),
      path.join(homeDir, 'Desktop', 'GeminiPanch'),
      path.join(homeDir, 'Development', 'GeminiPanch'),
      path.join(homeDir, 'Projects', 'GeminiPanch')
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        geminiPanchDir = candidate;
        break;
      }
    }
  }

  // 7. Final fallback: parent of sri-vaishnava-panchangam, or rootDir itself
  if (!geminiPanchDir) {
    geminiPanchDir = path.basename(rootDir) === 'sri-vaishnava-panchangam' ? rootParent : rootDir;
  }

  const doNotDeleteDir = process.env.DO_NOT_DELETE_DIR
    ? path.resolve(process.env.DO_NOT_DELETE_DIR)
    : path.join(geminiPanchDir, 'DoNotDelete');

  const buildOutputDir = process.env.BUILD_OUTPUT_DIR
    ? path.resolve(process.env.BUILD_OUTPUT_DIR)
    : path.join(doNotDeleteDir, 'buildoutput');

  return {
    rootDir,
    homeDir,
    geminiPanchDir,
    doNotDeleteDir,
    buildOutputDir
  };
}

module.exports = { resolveGeminiPanchPaths };
