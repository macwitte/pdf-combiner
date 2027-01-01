const { randomUUID } = require('node:crypto');
const { copyFile, realpath, rename, rm, stat } = require('node:fs/promises');
const { constants } = require('node:fs');
const path = require('node:path');
const { translate: t } = require('./locales.js');

async function statIfPresent(filePath) {
  try {
    return await stat(filePath, { bigint: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function comparable(filePath) {
  const resolved = path.resolve(filePath);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

async function assertNotSource(destination, sourcePaths, locale) {
  const output = await statIfPresent(destination);
  const canonicalOutput = output
    ? await realpath(destination)
    : path.join(await realpath(path.dirname(destination)), path.basename(destination));

  for (const source of sourcePaths) {
    if (comparable(source) === comparable(destination) ||
        comparable(source) === comparable(canonicalOutput)) {
      throw new Error(t(locale, 'errorTargetSource'));
    }
    if (!output) continue;
    const info = await statIfPresent(source);
    if (info && output.ino !== 0n && info.ino === output.ino && info.dev === output.dev) {
      throw new Error(t(locale, 'errorTargetLink'));
    }
  }
}

async function savePreview(previewPath, destination, sourcePaths, locale = 'de') {
  await assertNotSource(destination, sourcePaths, locale);
  const staging = path.join(path.dirname(destination), `.pdf-kombinieren-${randomUUID()}.tmp`);
  try {
    await copyFile(previewPath, staging, constants.COPYFILE_EXCL);
    await assertNotSource(destination, sourcePaths);
    await rename(staging, destination);
  } catch (error) {
    if (error.code) throw new Error(t(locale, 'errorSave'));
    throw error;
  } finally {
    await rm(staging, { force: true }).catch(() => {});
  }
}

module.exports = { savePreview };
