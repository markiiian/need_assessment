// API спільного списку кейсів. Входу немає: прототип лише для вигаданих даних.
const KEEP = 10, MAX = 60000;
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

export default {
  async fetch(request, env) {
    const m = new URL(request.url).pathname.match(/^\/api\/cases(?:\/(c[a-z0-9]{4,30}))?$/);
    if (!m) return json({ error: 'not found' }, 404);
    const id = m[1], db = env.DB;
    await db.prepare('CREATE TABLE IF NOT EXISTS cases (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL)').run();

    if (request.method === 'GET' && !id) {
      const { results } = await db.prepare('SELECT data, updated FROM cases ORDER BY updated DESC LIMIT ?').bind(KEEP).all();
      return json(results.map(r => ({ ...JSON.parse(r.data), updated: r.updated })));
    }
    // зміни приймаємо лише зі сторінки самого сайту
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);

    if (request.method === 'PUT' && id) {
      const text = await request.text();
      if (text.length > MAX) return json({ error: 'too large' }, 413);
      let c;
      try { c = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
      if (!isObj(c) || c.id !== id || !isObj(c.init) || !isObj(c.ans) || ![1, 2, 3, 4].includes(c.step)) return json({ error: 'bad case' }, 400);
      const now = Date.now();
      await db.batch([
        db.prepare('INSERT INTO cases (id, data, updated) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET data = ?2, updated = ?3')
          .bind(id, JSON.stringify({ id, init: c.init, ans: c.ans, step: c.step }), now),
        db.prepare('DELETE FROM cases WHERE id NOT IN (SELECT id FROM cases ORDER BY updated DESC LIMIT ?)').bind(KEEP),
      ]);
      return json({ updated: now });
    }
    if (request.method === 'DELETE' && id) {
      await db.prepare('DELETE FROM cases WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
    return json({ error: 'method not allowed' }, 405);
  },
};
