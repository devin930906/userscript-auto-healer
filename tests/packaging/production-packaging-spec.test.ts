import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const SCRIPT_PATH = join(ROOT, 'scripts', 'windows-package-production.ps1');
const WORKFLOW_PATH = join(ROOT, '.github', 'workflows', 'release.yml');
const ISS_PATH = join(ROOT, 'packaging', 'windows', 'installer.iss');

test('TASK-021/GATE-008/011: production packaging script exists and is readable', () => {
  assert.equal(existsSync(SCRIPT_PATH), true, 'scripts/windows-package-production.ps1 must exist');
  const rawBytes = readFileSync(SCRIPT_PATH);
  assert.equal(rawBytes[0], 0xef, 'Byte 0 must be UTF-8 BOM 0xEF');
  assert.equal(rawBytes[1], 0xbb, 'Byte 1 must be UTF-8 BOM 0xBB');
  assert.equal(rawBytes[2], 0xbf, 'Byte 2 must be UTF-8 BOM 0xBF');
  assert.equal(rawBytes[3], 0x23, 'Byte 3 must be # (0x23), preventing duplicate BOM or corrupt leading token');
  const content = readFileSync(SCRIPT_PATH, 'utf8');
  assert.ok(content.length > 500, 'production packaging script must contain comprehensive logic');
});

test('TASK-021/GATE-008/011: production packaging script specifies production naming and installer template', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');

  // Prefix must carry the verified Windows architecture and must not use a candidate suffix.
  assert.match(
    content,
    /\$prefix\s*=\s*"Userscript-Auto-Healer-v\$version-\$architecture"/,
    'Production deliverables prefix must include the verified architecture'
  );

  // Must reference packaging/windows/installer.iss
  assert.match(
    content,
    /packaging\\windows\\installer\.iss/,
    'Production packaging must use packaging/windows/installer.iss specification'
  );

  // Must produce official deliverables: Setup.exe, Portable.zip, SHA256SUMS.txt
  assert.match(content, /\$setupName\s*=\s*"\$prefix-Setup"/, 'Must define Setup name with prefix');
  assert.match(content, /\$prefix-Portable\.zip/i, 'Must output Portable.zip');
  assert.match(content, /SHA256SUMS\.txt/, 'Must output SHA256SUMS.txt');
});

test('TASK-021/GATE-008/009: production packaging enforces complete file hash parity and NTFS read-only test', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');

  // Full SHA-256 parity for every file
  assert.match(
    content,
    /Get-FileHash -LiteralPath \$original\.FullName -Algorithm SHA256/,
    'Must compute SHA-256 for all individual files'
  );

  // NTFS ACL read-only verification
  assert.match(
    content,
    /icacls\.exe\s+\$expanded\s+\/deny/,
    'Must test ZIP extraction under NTFS read-only deny ACL'
  );

  // Independent checksum verification invocation
  assert.match(
    content,
    /Assert-CandidateChecksums/,
    'Must call Assert-CandidateChecksums for manifest integrity validation'
  );
});

test('TASK-021/GATE-011: release workflow defines official tag trigger and production pipeline', () => {
  assert.equal(existsSync(WORKFLOW_PATH), true, '.github/workflows/release.yml must exist');
  const content = readFileSync(WORKFLOW_PATH, 'utf8');

  // Triggered on v* tags and workflow_dispatch
  assert.match(content, /tags:\s*\r?\n\s*-\s*'v\*'/, 'Workflow must trigger on tags: [v*]');
  assert.match(content, /workflow_dispatch:/, 'Workflow must support workflow_dispatch trigger');

  // Windows 2025 runner
  assert.match(content, /runs-on:\s*windows-2025/, 'Workflow must run on windows-2025');

  // Execution steps: typecheck, test, packaging, release
  assert.match(content, /npm run typecheck/, 'Must verify TypeScript contracts');
  assert.match(content, /npm test/, 'Must run registered test suite');
  assert.match(content, /windows-package-production\.ps1/, 'Must execute production packaging script');
});

test('TASK-021/GATE-008: production app metadata isolates identity from candidate namespace', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');

  // Production package.json in packaged app
  assert.match(
    content,
    /name\s*=\s*'userscript-auto-healer'/,
    'Packaged app name must be userscript-auto-healer'
  );
  assert.match(
    content,
    /productName\s*=\s*'Userscript Auto Healer'/,
    'Packaged app productName must be Userscript Auto Healer'
  );

  // Fail-Closed invariant
  assert.match(
    content,
    /automaticRepairAvailable\s*-ne\s*\$false/,
    'Must verify automaticRepairAvailable is false'
  );
});


test('TASK-021/GATE-001..011: production release pipeline strictly enforces all mandatory pre-release gate checks before artifact distribution', () => {
  const content = readFileSync(WORKFLOW_PATH, 'utf8');

  // Must include git tag verification or workflow_dispatch control
  assert.match(
    content,
    /startsWith\(github\.ref,\s*'refs\/tags\/v'\)|inputs\.publish_release\s*==\s*true/,
    'Release pipeline must gate official artifact distribution on explicit v* tag or dispatch'
  );

  // Must verify SHA256 manifest generation
  assert.match(
    content,
    /SHA256SUMS\.txt/,
    'Release workflow must verify and publish SHA256SUMS.txt'
  );

  // Must produce both Installer EXE and Portable ZIP from identical source
  assert.match(
    content,
    /setup_exe_name/,
    'Release workflow must specify Setup installer EXE output'
  );
  assert.match(
    content,
    /portable_zip_name/,
    'Release workflow must specify Portable ZIP output'
  );

  // Must run regression test suite before packaging
  assert.match(
    content,
    /npm test/,
    'Release workflow must run full registered test suite before packaging'
  );
});

test('TASK-021/GATE-011: existing release attachments must never be overwritten', () => {
  const content = readFileSync(WORKFLOW_PATH, 'utf8');
  assert.doesNotMatch(content, /--clobber\b/, 'Official release assets must not be overwritten');
});


test('TASK-019/020: release smoke uses only a verified run-owned Electron profile', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');
  assert.match(content, /\$userDataRoot\s*=\s*Join-Path \$temp 'smoke-user-data'/);
  assert.match(content, /--user-data-dir=/);
  assert.match(content, /--disk-cache-dir=/);
  assert.match(content, /Assert-IsolatedDataRoot \$r \$profile/);
  assert.doesNotMatch(content, /\$env:APPDATA/i);
});

test('TASK-019: release install smoke refuses existing registrations and uninstalls in finally', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');
  assert.match(content, /\$installRegistryPaths\s*=\s*@\(/);
  assert.match(content, /foreach \(\$path in \(\$installRegistryPaths[^]*?throw '已存在/);
  assert.match(content, /Start-Process -FilePath \$exe[^]*?\} finally \{[^]*?Start-Process -FilePath \$uninstall/);
});


test('TASK-019/GATE-008/011: production packaging rejects non-x64 runners and exports the verified architecture', () => {
  const content = readFileSync(SCRIPT_PATH, 'utf8');
  assert.match(content, /\$architecture\s*=\s*\(&\s*node\s+-p\s+'process\\.arch'\)\.Trim\(\)/);
  assert.match(content, /\$architecture\s*-ne\s*'x64'/);
  assert.match(content, /release_architecture=\$architecture/);
});

test('TASK-019/GATE-008: production installer is explicitly restricted to Windows x64', () => {
  const content = readFileSync(ISS_PATH, 'utf8');
  assert.match(content, /^ArchitecturesAllowed=x64$/m);
  assert.match(content, /^ArchitecturesInstallIn64BitMode=x64$/m);
  assert.match(content, /OutputBaseFilename\s+"Userscript-Auto-Healer-v"\s*\+\s*MyAppVersion\s*\+\s*"-x64-Setup"/);
});

test('TASK-019/GATE-011: workflow build artifact is architecture-labelled and never masquerades as Stable', () => {
  const content = readFileSync(WORKFLOW_PATH, 'utf8');
  assert.match(
    content,
    /name:\s*userscript-auto-healer-windows-\$\{\{\s*steps\.package\.outputs\.release_architecture\s*\}\}-v\$\{\{\s*steps\.package\.outputs\.release_version\s*\}\}-build/
  );
  assert.doesNotMatch(content, /userscript-auto-healer-windows-v\$\{\{\s*steps\.package\.outputs\.release_version\s*\}\}-STABLE/);
});
