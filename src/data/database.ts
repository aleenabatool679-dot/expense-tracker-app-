import { AppSettings, DEFAULT_SETTINGS, MonthlyBudget, Transaction } from './models';

/**
 * Offline database layer mirroring Android Room (Entities + DAO).
 * Uses IndexedDB as the primary offline store with an automatic
 * localStorage fallback so saved records stay intact across sessions
 * even inside restricted browser previews.
 */

const DB_NAME = 'pocketledger_db';
const DB_VERSION = 1;
const STORE_TRANSACTIONS = 'transactions';
const STORE_BUDGETS = 'budgets';
const STORE_SETTINGS = 'settings';

const LS_TRANSACTIONS_KEY = 'pocketledger_transactions_v1';
const LS_BUDGETS_KEY = 'pocketledger_budgets_v1';
const LS_SETTINGS_KEY = 'pocketledger_settings_v1';

let dbPromise: Promise<IDBDatabase> | null = null;
let idbUnavailable = false;

function openDatabase(): Promise<IDBDatabase> {
  if (idbUnavailable || typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_TRANSACTIONS)) {
            const txStore = db.createObjectStore(STORE_TRANSACTIONS, { keyPath: 'id' });
            txStore.createIndex('date', 'date', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_BUDGETS)) {
            db.createObjectStore(STORE_BUDGETS, { keyPath: 'monthKey' });
          }
          if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
            db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
          idbUnavailable = true;
          reject(request.error ?? new Error('Failed to open IndexedDB'));
        };
      } catch (err) {
        idbUnavailable = true;
        reject(err);
      }
    });
  }

  return dbPromise;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or unavailable
  }
}

function sortTransactions(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

export const ExpenseDatabase = {
  async getAllTransactions(): Promise<Transaction[]> {
    try {
      const db = await openDatabase();
      return await new Promise<Transaction[]>((resolve, reject) => {
        const tx = db.transaction(STORE_TRANSACTIONS, 'readonly');
        const store = tx.objectStore(STORE_TRANSACTIONS);
        const req = store.getAll();
        req.onsuccess = () => resolve(sortTransactions((req.result as Transaction[]) ?? []));
        req.onerror = () => reject(req.error);
      });
    } catch {
      const local = readLocalJson<Transaction[]>(LS_TRANSACTIONS_KEY, []);
      return sortTransactions(local);
    }
  },

  async upsertTransaction(transaction: Transaction): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_TRANSACTIONS, 'readwrite');
        const store = tx.objectStore(STORE_TRANSACTIONS);
        store.put(transaction);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const current = readLocalJson<Transaction[]>(LS_TRANSACTIONS_KEY, []);
      const idx = current.findIndex((item) => item.id === transaction.id);
      if (idx >= 0) {
        current[idx] = transaction;
      } else {
        current.push(transaction);
      }
      writeLocalJson(LS_TRANSACTIONS_KEY, current);
    }
  },

  async deleteTransaction(id: string): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_TRANSACTIONS, 'readwrite');
        const store = tx.objectStore(STORE_TRANSACTIONS);
        store.delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const current = readLocalJson<Transaction[]>(LS_TRANSACTIONS_KEY, []);
      writeLocalJson(
        LS_TRANSACTIONS_KEY,
        current.filter((item) => item.id !== id),
      );
    }
  },

  async getAllBudgets(): Promise<Record<string, number>> {
    try {
      const db = await openDatabase();
      return await new Promise<Record<string, number>>((resolve, reject) => {
        const tx = db.transaction(STORE_BUDGETS, 'readonly');
        const store = tx.objectStore(STORE_BUDGETS);
        const req = store.getAll();
        req.onsuccess = () => {
          const map: Record<string, number> = {};
          for (const item of (req.result as MonthlyBudget[]) ?? []) {
            if (item && item.monthKey && item.limit > 0) {
              map[item.monthKey] = item.limit;
            }
          }
          resolve(map);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return readLocalJson<Record<string, number>>(LS_BUDGETS_KEY, {});
    }
  },

  async saveMonthlyBudget(monthKey: string, limit: number): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_BUDGETS, 'readwrite');
        const store = tx.objectStore(STORE_BUDGETS);
        if (limit <= 0) {
          store.delete(monthKey);
        } else {
          const record: MonthlyBudget = { monthKey, limit };
          store.put(record);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      const current = readLocalJson<Record<string, number>>(LS_BUDGETS_KEY, {});
      if (limit <= 0) {
        delete current[monthKey];
      } else {
        current[monthKey] = limit;
      }
      writeLocalJson(LS_BUDGETS_KEY, current);
    }
  },

  async getSettings(): Promise<AppSettings> {
    try {
      const db = await openDatabase();
      return await new Promise<AppSettings>((resolve, reject) => {
        const tx = db.transaction(STORE_SETTINGS, 'readonly');
        const store = tx.objectStore(STORE_SETTINGS);
        const req = store.get('app_settings');
        req.onsuccess = () => {
          const value = req.result?.value as AppSettings | undefined;
          resolve(value ? { ...DEFAULT_SETTINGS, ...value } : { ...DEFAULT_SETTINGS });
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const local = readLocalJson<Partial<AppSettings>>(LS_SETTINGS_KEY, {});
      return { ...DEFAULT_SETTINGS, ...local };
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_SETTINGS, 'readwrite');
        const store = tx.objectStore(STORE_SETTINGS);
        store.put({ key: 'app_settings', value: settings });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      writeLocalJson(LS_SETTINGS_KEY, settings);
    }
  },
};
