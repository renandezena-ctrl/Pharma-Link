/* Browser services for the PHARMA LINK tools: private on-device storage and file downloads. No account, no external AI. */
(() => {
  const K = 'pharmalink:';
  const read = (c) => { try { return JSON.parse(localStorage.getItem(K + c) || '{}'); } catch { return {}; } };
  const subs = {};
  const emit = (c) => (subs[c] || []).forEach((f) => f(snap(c)));
  const snap = (c) => ({ docs: Object.entries(read(c)).map(([id, d]) => ({ id, data: () => d })) });
  const write = (c, all) => { localStorage.setItem(K + c, JSON.stringify(all)); emit(c); };
  const db = {
    doc(path) {
      const [c, id] = path.split('/');
      return {
        async set(d) { const all = read(c); all[id] = d; write(c, all); },
        async delete() { const all = read(c); delete all[id]; write(c, all); },
      };
    },
    collection(c) {
      return { onSnapshot(ok) { (subs[c] ||= []).push(ok); queueMicrotask(() => ok(snap(c))); } };
    },
  };
  addEventListener('storage', (e) => { if (e.key?.startsWith(K)) emit(e.key.slice(K.length)); });
  let usable = true;
  try { localStorage.setItem(K + 'test', '1'); localStorage.removeItem(K + 'test'); } catch { usable = false; }
  const downloads = {
    async save({ filename, data }) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: filename.endsWith('.html') ? 'text/html' : 'text/csv' }));
      a.download = filename; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
    },
  };
  window.PharmaLink = { use: async (n) => (n === 'db' ? (usable ? db : null) : n === 'downloads' ? downloads : null) };
})();
