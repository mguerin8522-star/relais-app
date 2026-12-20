import * as SecureStore from 'expo-secure-store';

// Chaque note est stockée à part dans le trousseau iOS / Keystore Android (chiffré par le système).
// Une clé par élément garde chaque valeur sous la limite de taille de SecureStore.
export type Entry = { note: string; done: boolean };
export type Dossier = { items: Record<string, Entry>; trust: string; lock: boolean };

export const MAX_NOTE = 1000;
const OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const key = (id: string) => `relais_item_${id}`;

export async function loadDossier(ids: string[]): Promise<Dossier> {
  const items: Record<string, Entry> = {};
  await Promise.all(ids.map(async (id) => {
    const raw = await SecureStore.getItemAsync(key(id), OPTS);
    if (raw) {
      try { items[id] = JSON.parse(raw); } catch { /* entrée illisible : ignorée */ }
    }
  }));
  const trust = (await SecureStore.getItemAsync('relais_trust', OPTS)) ?? '';
  const lock = (await SecureStore.getItemAsync('relais_lock', OPTS)) === '1';
  return { items, trust, lock };
}

export const saveEntry = (id: string, e: Entry) =>
  SecureStore.setItemAsync(key(id), JSON.stringify({ note: e.note.slice(0, MAX_NOTE), done: e.done }), OPTS);
export const saveTrust = (name: string) => SecureStore.setItemAsync('relais_trust', name, OPTS);
export const saveLock = (on: boolean) => SecureStore.setItemAsync('relais_lock', on ? '1' : '0', OPTS);
