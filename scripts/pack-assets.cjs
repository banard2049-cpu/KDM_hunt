#!/usr/bin/env node
// Build the standard asset archive from the same image list the web bundle uses.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { ROOT, ARCHIVE, PACKAGE_DIR, BUILD_IMAGES, missingAssets } = require('./asset-package.cjs');

fs.mkdirSync(PACKAGE_DIR, { recursive: true });
const temporaryDir = fs.mkdtempSync(path.join(PACKAGE_DIR, '.asset-pack-'));
const temporaryArchive = path.join(temporaryDir, ARCHIVE);
const manifest = path.join(temporaryDir, 'files.txt');
try {
  const output = fs.openSync(manifest, 'w');
  try {
    execFileSync('python', ['scripts/clean-assets.py', '--list-standard'], {
      cwd: ROOT,
      stdio: ['inherit', output, 'inherit'],
    });
  } finally {
    fs.closeSync(output);
  }
  const missing = missingAssets();
  if (missing.length) throw Error('Missing assets:\n' + missing.join('\n'));
  const standardImages = fs.readFileSync(manifest, 'utf8').trim().split(/\r?\n/);
  const files = [...standardImages, ...BUILD_IMAGES].sort();
  fs.writeFileSync(manifest, files.join('\n') + '\n');
  // Relative, forward-slash paths keep tar from reading a Windows drive letter
  // as a remote host name.
  const relative = file => path.relative(ROOT, file).split(path.sep).join('/');
  execFileSync('tar', ['-czf', relative(temporaryArchive), '-T', relative(manifest)], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  const outputArchive = path.join(PACKAGE_DIR, ARCHIVE);
  fs.renameSync(temporaryArchive, outputArchive);
  console.log('Created ' + outputArchive + ' with ' + files.length + ' standard assets.');
} finally {
  fs.rmSync(temporaryArchive, { force: true });
  fs.rmSync(manifest, { force: true });
  fs.rmdirSync(temporaryDir);
}
