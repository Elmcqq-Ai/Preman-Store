import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import logger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generic dynamic loader that scans a directory for ES module files and
 * imports their default export. Avoids repeating registration boilerplate
 * for commands, events, and interaction components.
 *
 * @template T
 * @param {string} relativeDir - directory (relative to src/) to scan
 * @param {(mod: T, file: string) => void} register - callback to register each module
 * @returns {Promise<void>}
 */
export async function loadModules(relativeDir, register) {
  const dir = path.resolve(__dirname, '..', relativeDir);
  let files;
  try {
    files = await readdir(dir, { withFileTypes: true });
  } catch (err) {
    logger.warn(`Loader: directory not found, skipping: ${relativeDir}`, { error: err.message });
    return;
  }

  const modules = files.filter((f) => f.isFile() && f.name.endsWith('.js'));
  for (const file of modules) {
    const filePath = path.join(dir, file.name);
    try {
      const imported = await import(`file://${filePath}`);
      // Support both `export default` and named exports (e.g. { data, execute }).
      const mod = imported.default ?? imported;
      if (!mod || Object.keys(mod).length === 0) {
        logger.warn(`Loader: empty module in ${filePath}`);
        continue;
      }
      register(mod, file.name);
      logger.debug(`Loaded module: ${relativeDir}/${file.name}`);
    } catch (err) {
      logger.error(`Loader: failed to load ${filePath}`, { error: err.message, stack: err.stack });
    }
  }
}
