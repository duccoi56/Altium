// Phase 2 (v8.0): IndexedDB Persistent Storage Mirror + Storage Persist + GitHub Gist Cloud Sync

const DB_NAME = 'altiumlab_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const GIST_CFG_KEY = 'altiumlab_gist_sync_v8';
const GIST_TOKEN_SESSION_KEY = 'altiumlab_gist_token_session';
const GIST_FILENAME = 'altiumlab-progress.json';

let cachedDbPromise = null;

function openDb() {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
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
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => { cachedDbPromise = null; };
        db.onversionchange = () => { db.close(); cachedDbPromise = null; };
        resolve(db);
      };
      req.onerror = () => { cachedDbPromise = null; reject(req.error); };
    } catch (err) {
      cachedDbPromise = null;
      reject(err);
    }
  });
  return cachedDbPromise;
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
      tx.onabort = () => resolve(false);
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
      tx.onabort = () => resolve(null);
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
      tx.onabort = () => resolve(false);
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
  let gistId = '';
  let token = '';
  try {
    const raw = localStorage.getItem(GIST_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      gistId = parsed.gistId || '';
      // Migrate & scrub any legacy plaintext token from localStorage into sessionStorage
      if (parsed.token) {
        token = parsed.token;
        try { sessionStorage.setItem(GIST_TOKEN_SESSION_KEY, token); } catch { /* ignore */ }
        localStorage.setItem(GIST_CFG_KEY, JSON.stringify({ gistId }));
      }
    }
  } catch { /* ignore */ }
  try {
    const sessToken = sessionStorage.getItem(GIST_TOKEN_SESSION_KEY);
    if (sessToken) token = sessToken;
  } catch { /* ignore */ }
  return { token, gistId };
}

export function saveGistConfig(cfg) {
  const cleanToken = (cfg.token || '').trim();
  const cleanId = (cfg.gistId || '').trim();
  try {
    // Persist only non-sensitive Gist ID in localStorage
    localStorage.setItem(GIST_CFG_KEY, JSON.stringify({ gistId: cleanId }));
  } catch { /* ignore */ }
  try {
    // Keep GitHub PAT only in sessionStorage (cleared automatically when tab/browser closes)
    if (cleanToken) sessionStorage.setItem(GIST_TOKEN_SESSION_KEY, cleanToken);
    else sessionStorage.removeItem(GIST_TOKEN_SESSION_KEY);
  } catch { /* ignore */ }
}

export function clearGistToken() {
  try { sessionStorage.removeItem(GIST_TOKEN_SESSION_KEY); } catch { /* ignore */ }
  try {
    const raw = localStorage.getItem(GIST_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      localStorage.setItem(GIST_CFG_KEY, JSON.stringify({ gistId: parsed.gistId || '' }));
    }
  } catch { /* ignore */ }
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
    description: 'AltiumLab Academy — Cloud Progress Backup (v16.2)',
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
    if (!file || (!file.content && !file.raw_url)) {
      return { ok: false, error: 'Gist không chứa tệp tiến độ AltiumLab hợp lệ.' };
    }
    let content = file.content;
    if (file.truncated && file.raw_url) {
      const rawResp = await fetch(file.raw_url);
      if (!rawResp.ok) return { ok: false, error: 'Không thể tải đầy đủ nội dung Gist lớn hơn 1MB.' };
      content = await rawResp.text();
    }
    saveGistConfig({ token: cleanToken, gistId: cleanId });
    return { ok: true, content };
  } catch {
    return { ok: false, error: 'Không thể kết nối GitHub (đang ngoại tuyến).' };
  }
}
