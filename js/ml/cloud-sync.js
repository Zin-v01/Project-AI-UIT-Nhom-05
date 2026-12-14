/* =========================================================================
 * ML STUDY – LOCAL-FIRST STORE AND SUPABASE FREE-TIER CLOUD SYNC
 * - Mặc định lưu tức thì vào localStorage (0ms, offline 100%).
 * - Khi người dùng cấu hình Supabase URL + Anon Key (tại nút ☁ Đồng bộ hoặc
 *   window.ML_SUPABASE_CONFIG), tự động đồng bộ Tiến độ, Bookmarks, Ghi chú
 *   và Quiz lên PostgreSQL miễn phí qua Supabase REST + GoTrue Auth!
 * ========================================================================= */
(function () {
  const KEYS = {
    DONE: 'ml_study_done_v2',
    BOOKMARKS: 'ml_study_bookmarks_v1',
    NOTES: 'ml_study_notes_v1',
    LAST_READ: 'ml_study_last_read_v1',
    RECENT_SEARCH: 'ml_study_recent_search_v1',
    QUIZ_SCORES: 'ml_study_quiz_scores_v1',
    SB_CFG: 'ml_study_supabase_cfg_v1',
    SB_SESSION: 'ml_study_supabase_session_v1'
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  /* ---------- BOOKMARKS ---------- */
  function getBookmarks() { return new Set(readJson(KEYS.BOOKMARKS, [])); }
  function toggleBookmark(lessonId) {
    const s = getBookmarks();
    const added = !s.has(lessonId);
    if (added) s.add(lessonId); else s.delete(lessonId);
    writeJson(KEYS.BOOKMARKS, [...s]);
    syncBookmarkRemote(lessonId, added);
    return added;
  }

  /* ---------- PERSONAL NOTES ---------- */
  function getNotesMap() { return readJson(KEYS.NOTES, {}); }
  function getNote(lessonId) { return getNotesMap()[lessonId] || ''; }
  function saveNote(lessonId, content) {
    const map = getNotesMap();
    const clean = String(content || '');
    if (clean.trim()) map[lessonId] = clean;
    else delete map[lessonId];
    writeJson(KEYS.NOTES, map);
    syncNoteRemote(lessonId, clean);
  }

  /* ---------- LAST READ RESUME ---------- */
  function getLastRead() { return readJson(KEYS.LAST_READ, null); }
  function saveLastRead(lessonId, scrollY = 0, readPct = 0) {
    writeJson(KEYS.LAST_READ, { lessonId, scrollY: Math.round(scrollY), readPct: Math.round(readPct), ts: Date.now() });
  }

  /* ---------- RECENT SEARCHES ---------- */
  function getRecentSearches() { return readJson(KEYS.RECENT_SEARCH, []); }
  function addRecentSearch(q) {
    const clean = String(q || '').trim();
    if (clean.length < 2) return;
    const list = getRecentSearches().filter(x => x.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    writeJson(KEYS.RECENT_SEARCH, list.slice(0, 8));
  }
  function removeRecentSearch(q) {
    const clean = String(q || '').trim().toLowerCase();
    const list = getRecentSearches().filter(x => x.toLowerCase() !== clean);
    writeJson(KEYS.RECENT_SEARCH, list);
    return list;
  }
  function clearRecentSearches() {
    writeJson(KEYS.RECENT_SEARCH, []);
    return [];
  }

  /* ---------- QUIZ SCORES ---------- */
  function getQuizScores() { return readJson(KEYS.QUIZ_SCORES, {}); }
  function saveQuizScore(quizId, score, total) {
    const map = getQuizScores();
    map[quizId] = { score, total, ts: Date.now() };
    writeJson(KEYS.QUIZ_SCORES, map);
  }

  /* ---------- EXPORT / IMPORT BACKUP JSON (100% OFFLINE PORTABLE) ---------- */
  function exportBackupJson() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      done: readJson(KEYS.DONE, []),
      bookmarks: readJson(KEYS.BOOKMARKS, []),
      notes: readJson(KEYS.NOTES, {}),
      quizScores: readJson(KEYS.QUIZ_SCORES, {})
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ml-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function importBackupJson(jsonText) {
    const d = JSON.parse(jsonText);
    if (Array.isArray(d.done)) writeJson(KEYS.DONE, [...new Set([...readJson(KEYS.DONE, []), ...d.done])]);
    if (Array.isArray(d.bookmarks)) writeJson(KEYS.BOOKMARKS, [...new Set([...readJson(KEYS.BOOKMARKS, []), ...d.bookmarks])]);
    if (d.notes && typeof d.notes === 'object') writeJson(KEYS.NOTES, { ...readJson(KEYS.NOTES, {}), ...d.notes });
    if (d.quizScores && typeof d.quizScores === 'object') writeJson(KEYS.QUIZ_SCORES, { ...readJson(KEYS.QUIZ_SCORES, {}), ...d.quizScores });
    return true;
  }

  /* ---------- SUPABASE REST + AUTH CONNECTOR (OPTIONAL FREE BACKEND) ---------- */
  function getConfig() {
    if (window.ML_SUPABASE_CONFIG && window.ML_SUPABASE_CONFIG.url && window.ML_SUPABASE_CONFIG.anonKey) {
      return window.ML_SUPABASE_CONFIG;
    }
    return readJson(KEYS.SB_CFG, { url: '', anonKey: '' });
  }
  function saveConfig(url, anonKey) {
    writeJson(KEYS.SB_CFG, { url: String(url || '').replace(/\/+$/, ''), anonKey: String(anonKey || '').trim() });
  }
  function getSession() { return readJson(KEYS.SB_SESSION, null); }
  function clearSession() { writeJson(KEYS.SB_SESSION, null); }

  async function sbFetch(path, opts = {}) {
    const cfg = getConfig();
    const sess = getSession();
    if (!cfg.url || !cfg.anonKey || !sess || !sess.access_token) return null;
    const headers = {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${sess.access_token}`,
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    };
    const res = await fetch(`${cfg.url}${path}`, { ...opts, headers });
    if (!res.ok) return null;
    try { return await res.json(); } catch { return true; }
  }

  async function sendMagicLink(email) {
    const cfg = getConfig();
    if (!cfg.url || !cfg.anonKey) throw new Error('Missing Supabase URL or Anon Key');
    const res = await fetch(`${cfg.url}/auth/v1/otp`, {
      method: 'POST',
      headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, create_user: true })
    });
    if (!res.ok) throw new Error('Supabase Auth rejected request');
    return true;
  }

  async function syncProgressRemote(lessonId, completed) {
    const sess = getSession();
    if (!sess || !sess.user) return;
    await sbFetch('/rest/v1/user_progress', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: sess.user.id, lesson_id: lessonId, completed: Boolean(completed), updated_at: new Date().toISOString() })
    }).catch(() => {});
  }

  async function syncBookmarkRemote(lessonId, added) {
    const sess = getSession();
    if (!sess || !sess.user) return;
    if (added) {
      await sbFetch('/rest/v1/user_bookmarks', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ user_id: sess.user.id, lesson_id: lessonId })
      }).catch(() => {});
    } else {
      await sbFetch(`/rest/v1/user_bookmarks?user_id=eq.${sess.user.id}&lesson_id=eq.${encodeURIComponent(lessonId)}`, { method: 'DELETE' }).catch(() => {});
    }
  }

  async function syncNoteRemote(lessonId, content) {
    const sess = getSession();
    if (!sess || !sess.user) return;
    await sbFetch('/rest/v1/user_notes', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: sess.user.id, lesson_id: lessonId, content_md: content, updated_at: new Date().toISOString() })
    }).catch(() => {});
  }

  async function pullAllFromCloud() {
    const sess = getSession();
    if (!sess || !sess.user) return false;
    const [prog, bms, notes] = await Promise.all([
      sbFetch(`/rest/v1/user_progress?user_id=eq.${sess.user.id}&select=lesson_id,completed`),
      sbFetch(`/rest/v1/user_bookmarks?user_id=eq.${sess.user.id}&select=lesson_id`),
      sbFetch(`/rest/v1/user_notes?user_id=eq.${sess.user.id}&select=lesson_id,content_md`)
    ]);
    if (Array.isArray(prog)) {
      const done = new Set(readJson(KEYS.DONE, []));
      prog.forEach(r => { if (r.completed) done.add(r.lesson_id); });
      writeJson(KEYS.DONE, [...done]);
    }
    if (Array.isArray(bms)) {
      const set = new Set([...readJson(KEYS.BOOKMARKS, []), ...bms.map(r => r.lesson_id)]);
      writeJson(KEYS.BOOKMARKS, [...set]);
    }
    if (Array.isArray(notes)) {
      const map = readJson(KEYS.NOTES, {});
      notes.forEach(r => { if (r.content_md) map[r.lesson_id] = r.content_md; });
      writeJson(KEYS.NOTES, map);
    }
    return true;
  }

  // Hỗ trợ nhận access_token khi quay về từ Supabase Magic Link / OAuth redirect
  (function parseAuthHash() {
    if (location.hash && location.hash.includes('access_token=')) {
      const p = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
      const token = p.get('access_token');
      if (token) {
        const cfg = getConfig();
        if (cfg.url && cfg.anonKey) {
          fetch(`${cfg.url}/auth/v1/user`, { headers: { apikey: cfg.anonKey, Authorization: `Bearer ${token}` } })
            .then(r => r.ok ? r.json() : null)
            .then(user => {
              if (user) {
                writeJson(KEYS.SB_SESSION, { access_token: token, user });
                pullAllFromCloud();
              }
            }).catch(() => {});
        }
        history.replaceState(null, '', '#/');
      }
    }
  })();

  window.MLStore = {
    getBookmarks, toggleBookmark,
    getNotesMap, getNote, saveNote,
    getLastRead, saveLastRead,
    getRecentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches,
    getQuizScores, saveQuizScore,
    exportBackupJson, importBackupJson,
    getConfig, saveConfig, getSession, clearSession,
    sendMagicLink, syncProgressRemote, pullAllFromCloud
  };
})();
