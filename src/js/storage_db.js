// Phase 2 (v8.0): IndexedDB Persistent Storage Mirror + Storage Persist + GitHub Gist Cloud Sync

const DB_NAME = 'altiumlab_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const GIST_CFG_KEY = 'altiumlab_gist_sync_v8';
const GIST_FILENAME = 'altiumlab-progress.json';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbSet(key, value) {
  try {
    const db = await openDb();
    if (!db) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function idbGet(key) {
  try {
    const db = await openDb();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function idbDelete(key) {
  try {
    const db = await openDb();
    if (!db) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function requestPersistentStorage() {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      const already = await navigator.storage.persisted?.();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // ignore unsupported browsers
  }
  return false;
}

export function loadGistConfig() {
  try {
    const raw = localStorage.getItem(GIST_CFG_KEY);
    if (!raw) return { token: '', gistId: '' };
    const parsed = JSON.parse(raw);
    return { token: parsed.token || '', gistId: parsed.gistId || '' };
  } catch {
    return { token: '', gistId: '' };
  }
}

export function saveGistConfig(cfg) {
  try {
    localStorage.setItem(GIST_CFG_KEY, JSON.stringify({
      token: (cfg.token || '').trim(),
      gistId: (cfg.gistId || '').trim()
    }));
  } catch {
    // ignore quota errors
  }
}

export async function pushProgressToGist(token, gistId, jsonPayload) {
  const cleanToken = (token || '').trim();
  if (!cleanToken) return { ok: false, error: 'Vui lòng nhập GitHub Personal Access Token (quyền gist).' };

  const headers = {
    'Authorization': `Bearer ${cleanToken}`,
    'Accept': 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  const body = JSON.stringify({
    description: 'AltiumLab Academy — Cloud Progress Backup (v8.0)',
    public: false,
    files: { [GIST_FILENAME]: { content: jsonPayload } }
  });

  const cleanId = (gistId || '').trim();
  const url = cleanId
    ? `https://api.github.com/gists/${encodeURIComponent(cleanId)}`
    : 'https://api.github.com/gists';

  try {
    const resp = await fetch(url, { method: cleanId ? 'PATCH' : 'POST', headers, body });
    if (!resp.ok) {
      return { ok: false, error: `GitHub API lỗi (${resp.status}). Kiểm tra lại Token hoặc Gist ID.` };
    }
    const data = await resp.json();
    saveGistConfig({ token: cleanToken, gistId: data.id });
    return { ok: true, gistId: data.id, url: data.html_url };
  } catch {
    return { ok: false, error: 'Không thể kết nối GitHub (đang ngoại tuyến hoặc bị chặn mạng).' };
  }
}

export async function pullProgressFromGist(token, gistId) {
  const cleanToken = (token || '').trim();
  const cleanId = (gistId || '').trim();
  if (!cleanId) return { ok: false, error: 'Vui lòng nhập Gist ID cần tải về.' };

  const headers = { 'Accept': 'application/vnd.github+json' };
  if (cleanToken) headers['Authorization'] = `Bearer ${cleanToken}`;

  try {
    const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(cleanId)}`, { headers });
    if (!resp.ok) {
      return { ok: false, error: `Không tìm thấy Gist (${resp.status}). Kiểm tra lại Gist ID hoặc Token.` };
    }
    const data = await resp.json();
    const file = data.files?.[GIST_FILENAME] || Object.values(data.files || {})[0];
    if (!file || !file.content) {
      return { ok: false, error: 'Gist không chứa tệp tiến độ AltiumLab hợp lệ.' };
    }
    saveGistConfig({ token: cleanToken, gistId: cleanId });
    return { ok: true, content: file.content };
  } catch {
    return { ok: false, error: 'Không thể kết nối GitHub (đang ngoại tuyến).' };
  }
}
