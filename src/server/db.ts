import fs from 'fs';
import path from 'path';
import { createInitialStore, type StoreSchema } from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

let storeCache: StoreSchema | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getStore(): StoreSchema {
  if (storeCache) {
    return storeCache;
  }
  ensureDataDir();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreSchema>;
      const defaults = createInitialStore();
      storeCache = {
        ...defaults,
        ...parsed,
        settings: {
          ...defaults.settings,
          ...(parsed.settings || {}),
          socialLinks: {
            ...defaults.settings.socialLinks,
            ...(parsed.settings?.socialLinks || {}),
          },
        },
      };
      return storeCache;
    } catch {
      const defaults = createInitialStore();
      saveStore(defaults);
      return defaults;
    }
  }
  const defaults = createInitialStore();
  saveStore(defaults);
  return defaults;
}

export function saveStore(nextStore: StoreSchema): void {
  ensureDataDir();
  storeCache = nextStore;
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(nextStore, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function updateStore(updater: (current: StoreSchema) => StoreSchema): StoreSchema {
  const current = getStore();
  const next = updater(current);
  saveStore(next);
  return next;
}
