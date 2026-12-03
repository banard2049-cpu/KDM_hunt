#!/usr/bin/env node
// Restore the standard asset archive in a checkout before building.
const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const { execFileSync } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { ROOT, ARCHIVE, RELEASE_TAG, PACKAGE_DIR, missingAssets } = require('./asset-package.cjs');

const REPO = 'banard2049-cpu/KDM_hunt';
const headers = { 'User-Agent': 'KDM-Hunt-CI' };

function get(url, requestHeaders = headers) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: requestHeaders }, resolve).on('error', reject);
  });
}

async function getAssetUrl(releaseTag) {
  const apiHeaders = { ...headers, Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) apiHeaders.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;

  const response = await get(
    'https://api.github.com/repos/' + REPO + '/releases/tags/' + encodeURIComponent(releaseTag), apiHeaders,
  );
  let body = '';
  for await (const chunk of response.setEncoding('utf8')) body += chunk;
  if (response.statusCode !== 200) {
    throw Error('Cannot read GitHub Release ' + releaseTag + ' (HTTP ' + response.statusCode + ').');
  }
  const asset = JSON.parse(body).assets?.find(entry => entry.name === ARCHIVE);
  if (!asset) throw Error(ARCHIVE + ' is missing from GitHub Release ' + releaseTag + '.');
  return asset.browser_download_url;
}

async function download(url, destination) {
  for (let redirects = 0; redirects < 10; redirects++) {
    const response = await get(url);
    if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location) {
      response.resume();
      url = new URL(response.headers.location, url);
      continue;
    }
    if (response.statusCode !== 200) {
      response.resume();
      throw Error('Asset download failed (HTTP ' + response.statusCode + ').');
    }
    await pipeline(response, fs.createWriteStream(destination));
    return;
  }
  throw Error('Too many redirects while downloading assets.');
}

function extract(archive) {
  execFileSync('tar', ['-xzf', archive, '-C', ROOT], { stdio: 'inherit' });
}

async function main() {
  if (!missingAssets().length) {
    console.log('Standard assets are already available.');
    return;
  }

  const { ASSETS_URL: customUrl, ASSETS_RELEASE_TAG: customTag } = process.env;
  const localArchive = [PACKAGE_DIR, ROOT].map(dir => path.join(dir, ARCHIVE)).find(file => fs.existsSync(file));
  if (!customUrl && !customTag && localArchive) {
    console.log('Extracting ' + localArchive + '.');
    extract(localArchive);
    const missing = missingAssets();
    if (!missing.length) return;
    console.log('The local archive does not provide all required assets. Trying GitHub Release.');
  }

  const releaseTag = customTag || RELEASE_TAG;
  const url = customUrl || await getAssetUrl(releaseTag);
  console.log('Downloading ' + ARCHIVE + (customUrl ? ' from ASSETS_URL.' : ' from ' + releaseTag + '.'));
  const temporaryDir = fs.mkdtempSync(path.join(ROOT, '.asset-download-'));
  const temporaryArchive = path.join(temporaryDir, ARCHIVE);
  try {
    await download(url, temporaryArchive);
    extract(temporaryArchive);
    const missing = missingAssets();
    if (missing.length) throw Error('Missing assets after extraction:\n' + missing.join('\n'));
    console.log('Standard assets downloaded and verified.');
  } finally {
    fs.rmSync(temporaryArchive, { force: true });
    fs.rmdirSync(temporaryDir);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
