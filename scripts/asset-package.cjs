const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const ARCHIVE = 'kdm-hunt-assets.tar.gz';
const RELEASE_TAG = 'assets-v4';
const PACKAGE_DIR = path.join(ROOT, 'dist', RELEASE_TAG);
const DIRECTORIES = ['board', 'cards', 'hunt-backs', 'hunt-sheets', 'loot', 'showdown', 'survivors']
  .map(name => `assets/${name}`);
const LAUNCHER_ICONS = ['hdpi', 'mdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'].flatMap(density =>
  ['ic_launcher.png', 'ic_launcher_foreground.png', 'ic_launcher_round.png'].map(name =>
    `tools/android/launcher-icons/mipmap-${density}/${name}`));
const BUILD_IMAGES = ['tools/assets/showdown-board-standard.jpg', ...LAUNCHER_ICONS];

function requiredFiles() {
  const photos = ['loot.json', 'showdown.json'].flatMap(name => {
    const json = fs.readFileSync(path.join(ROOT, 'data', name), 'utf8');
    return json.match(/assets\/loot\/nukealope\/[\w-]+\.jpg/g) || [];
  });
  return [...new Set([
    ...BUILD_IMAGES,
    'assets/board/showdown-board-final.jpg',
    'assets/loot/kings-man-core.jpg',
    'assets/survivors/rules/age.jpg',
    'assets/survivors/rules/philosophy.jpg',
    'assets/survivors/icons/fightingArts.png',
    'assets/survivors/philosophiesBook-ambitionism-1.webp',
    ...photos,
  ])];
}

function missingAssets() {
  return [
    ...DIRECTORIES.filter(dir => !fs.statSync(path.join(ROOT, dir), { throwIfNoEntry: false })?.isDirectory()),
    ...requiredFiles().filter(file => !fs.statSync(path.join(ROOT, file), { throwIfNoEntry: false })?.isFile()),
  ];
}

module.exports = { ROOT, ARCHIVE, RELEASE_TAG, PACKAGE_DIR, BUILD_IMAGES, missingAssets };
