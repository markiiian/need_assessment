// Статичні файли віддає Cloudflare (assets), цей воркер обслуговує лише /api/cases.
// Кейси зберігаються у KV (binding CASES). Ключ: <користувач>:<id кейсу>.
// Користувач береться з Cloudflare Access (e-mail), а без нього всі кейси спільні ("anon").
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/cases')) return new Response('Not found', { status: 404 });
    const user = (req.headers.get('Cf-Access-Authenticated-User-Email') || 'anon').toLowerCase();
    const prefix = user + ':';
    const id = decodeURIComponent(url.pathname.slice('/api/cases/'.length));
    const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (url.pathname === '/api/cases' && req.method === 'GET') {
      const l = await env.CASES.list({ prefix });
      const out = (await Promise.all(l.keys.map(async k => ({ id: k.name.slice(prefix.length), json: (await env.CASES.get(k.name)) })))).filter(x => x.json);
      return json(out);
    }
    if (!id || id.length > 80) return json({ error: 'bad id' }, 400);
    if (req.method === 'PUT') {
      const body = await req.json();
      if (typeof body.json !== 'string' || body.json.length > 500000) return json({ error: 'bad body' }, 400);
      await env.CASES.put(prefix + id, body.json);
      return json({ ok: true });
    }
    if (req.method === 'DELETE') { await env.CASES.delete(prefix + id); return json({ ok: true }); }
    return json({ error: 'method' }, 405);
  }
};
