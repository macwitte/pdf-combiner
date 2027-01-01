const { randomUUID } = require('node:crypto');
const { mkdir, readFile, rename, rm, stat, writeFile } = require('node:fs/promises');
const path = require('node:path');

async function openDialogDirectories(profile) {
  const file = path.join(profile, 'dialog-directories.json');
  let stored;
  try {
    stored = JSON.parse(await readFile(file, 'utf8'));
  } catch {
    stored = {};
  }

  const directories = {};
  for (const key of ['import', 'save']) {
    const value = stored?.[key];
    if (typeof value === 'string' && path.isAbsolute(value)) directories[key] = value;
  }

  let writing = Promise.resolve();
  return {
    async get(key) {
      const directory = directories[key];
      if (!directory) return undefined;
      try {
        return (await stat(directory)).isDirectory() ? directory : undefined;
      } catch {
        return undefined;
      }
    },
    remember(key, directory) {
      directories[key] = directory;
      const data = JSON.stringify(directories) + '\n';
      const write = writing.then(async () => {
        const temporary = file + '.' + randomUUID() + '.tmp';
        await mkdir(profile, { recursive: true });
        try {
          await writeFile(temporary, data, { flag: 'wx' });
          await rename(temporary, file);
        } finally {
          await rm(temporary, { force: true }).catch(() => {});
        }
      });
      writing = write.catch(() => {});
      return write;
    }
  };
}

module.exports = { openDialogDirectories };
