/**
 * Sri Vaishnava Panchangam — Xcode Mac Catalyst / iOS AppDelegate Patcher
 *
 * Automatically ensures `ios/App/App/AppDelegate.swift` includes macOS menu bar
 * commands ("File -> Open Main Window" and "Window -> Main Window (⌘N)")
 * so closing the single application window allows users to re-open it from
 * the macOS menu bar (resolving Apple App Store Connect Guideline 4.0 rejection).
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const appDelegatePath = path.join(rootDir, 'ios', 'App', 'App', 'AppDelegate.swift');

const BEGIN_MARKER = '// BEGIN_PANCHANGAM_MAC_WINDOW_MENU';
const END_MARKER = '// END_PANCHANGAM_MAC_WINDOW_MENU';

const SWIFT_SNIPPET = `    ${BEGIN_MARKER}
    override func buildMenu(with builder: UIMenuBuilder) {
        super.buildMenu(with: builder)
        guard builder.system == .main else { return }

        let openWindowKeyCommand = UIKeyCommand(
            title: "Main Window",
            action: #selector(openMainWindow),
            input: "n",
            modifierFlags: .command
        )
        let windowReopenMenu = UIMenu(
            title: "",
            options: .displayInline,
            children: [openWindowKeyCommand]
        )
        builder.insertChild(windowReopenMenu, atStartOfMenu: .window)

        let fileOpenCommand = UICommand(
            title: "Open Main Window",
            action: #selector(openMainWindow)
        )
        let fileReopenMenu = UIMenu(
            title: "",
            options: .displayInline,
            children: [fileOpenCommand]
        )
        builder.insertChild(fileReopenMenu, atStartOfMenu: .file)
    }

    override func canPerformAction(_ action: Selector, withSender sender: Any?) -> Bool {
        if action == #selector(openMainWindow) {
            return true
        }
        return super.canPerformAction(action, withSender: sender)
    }

    @objc func openMainWindow() {
        if let window = self.window {
            window.makeKeyAndVisible()
        }
        if let existingScene = UIApplication.shared.connectedScenes.first as? UIWindowScene {
            existingScene.windows.first?.makeKeyAndVisible()
            UIApplication.shared.requestSceneSessionActivation(
                existingScene.session,
                userActivity: nil,
                options: nil,
                errorHandler: nil
            )
        } else {
            UIApplication.shared.requestSceneSessionActivation(
                nil,
                userActivity: nil,
                options: nil,
                errorHandler: nil
            )
        }
    }
    ${END_MARKER}`;

function findClassClosingBraceIndex(source) {
  const classMatch = /class\s+AppDelegate\b[^{]*\{/.exec(source);
  if (!classMatch) {
    return source.lastIndexOf('}');
  }

  let depth = 0;
  let inLineComment = false;
  let inBlockComment = false;
  let inString = false;

  for (let i = classMatch.index + classMatch[0].length - 1; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') inString = false;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }

  return source.lastIndexOf('}');
}

function patchAppDelegate(targetPath = appDelegatePath) {
  if (!fs.existsSync(targetPath)) {
    console.log('ℹ️  [macOS Xcode Menu] ios/App/App/AppDelegate.swift not present yet (will patch automatically on ios:sync / ios:open).');
    return false;
  }

  let content = fs.readFileSync(targetPath, 'utf8');

  // Replace existing managed block if already present
  const beginIdx = content.indexOf(BEGIN_MARKER);
  const endIdx = content.indexOf(END_MARKER);
  if (beginIdx !== -1 && endIdx !== -1 && endIdx > beginIdx) {
    const lineStart = content.lastIndexOf('\n', beginIdx);
    const replaceStart = lineStart === -1 ? beginIdx : lineStart + 1;
    const replaceEnd = endIdx + END_MARKER.length;
    const updated = content.slice(0, replaceStart) + SWIFT_SNIPPET + content.slice(replaceEnd);
    fs.writeFileSync(targetPath, updated, 'utf8');
    console.log('✓ Updated macOS Main Window menu commands in ios/App/App/AppDelegate.swift');
    return true;
  }

  // Skip if user already manually added custom buildMenu(with:) / openMainWindow
  if (content.includes('func buildMenu(') || content.includes('func openMainWindow(')) {
    console.log('✓ Custom macOS menu handlers already present in ios/App/App/AppDelegate.swift');
    return true;
  }

  const closeBraceIdx = findClassClosingBraceIndex(content);
  if (closeBraceIdx === -1) {
    console.warn('⚠️ Could not locate closing brace of AppDelegate class.');
    return false;
  }

  const before = content.slice(0, closeBraceIdx).replace(/\s*$/, '');
  const after = content.slice(closeBraceIdx);
  const patched = `${before}\n\n${SWIFT_SNIPPET}\n${after}`;
  fs.writeFileSync(targetPath, patched, 'utf8');
  console.log('✓ Patched ios/App/App/AppDelegate.swift with macOS Window -> Main Window (⌘N) & File -> Open Main Window');
  return true;
}

if (require.main === module) {
  patchAppDelegate();
}

module.exports = { patchAppDelegate, SWIFT_SNIPPET };
