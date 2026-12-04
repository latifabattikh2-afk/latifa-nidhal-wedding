const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const clean = (s, n) => String(s || '').normalize('NFKC').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const eq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const DEADLINE = Date.parse('2027-01-01T00:00:00+01:00'); // end of 31 Dec 2026, Tunisia time
const MAX_AUDIO = 4e6;

async function sign(env, t) {
  const k = await crypto.subtle.importKey('raw', enc.encode('ln:' + env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t)));
}
async function isAdmin(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /(?:^|; )ln_admin=([^;]+)/.exec(req.headers.get('cookie') || '');
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || +exp < Date.now()) return false;
  return eq(sig, await sign(env, exp));
}
async function audio(req, env, id, admin) {
  const v = await env.DB.prepare('SELECT r2_key,mime,status FROM ln_voice WHERE id=?').bind(id).first();
  if (!v || (!admin && v.status !== 'approved')) return new Response('Not found', { status: 404 });
  const o = await env.BUCKET.get(v.r2_key, { range: req.headers });
  if (!o) return new Response('Not found', { status: 404 });
  const h = new Headers({ 'content-type': v.mime, 'accept-ranges': 'bytes', 'cache-control': admin ? 'private, no-store' : 'public, max-age=300' });
  let status = 200;
  if (o.range && req.headers.get('range')) {
    const s = o.range.offset ?? 0, l = o.range.length ?? (o.size - s);
    h.set('content-range', `bytes ${s}-${s + l - 1}/${o.size}`); h.set('content-length', l); status = 206;
  } else h.set('content-length', o.size);
  return new Response(o.body, { status, headers: h });
}
async function delVoiceFor(env, where, val) {
  const rows = (await env.DB.prepare(`SELECT id,r2_key FROM ln_voice WHERE ${where}=?`).bind(val).all()).results;
  for (const r of rows) await env.BUCKET.delete(r.r2_key);
  await env.DB.prepare(`DELETE FROM ln_voice WHERE ${where}=?`).bind(val).run();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, m = req.method;
    if (!p.startsWith('/api/')) {
      if (['/worker.js','/wrangler.jsonc','/schema.sql','/readme.md'].includes(p.toLowerCase())) return new Response('Not found', { status: 404 });
      const res = await env.ASSETS.fetch(req);
      if (res.status !== 200) return res;
      const h = new Headers(res.headers), lp = p.toLowerCase();
      if (lp === '/admin.html') { h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex, nofollow') }
      else if (/\.(jpe?g|png|webp|svg|mp3)$/.test(lp)) { h.set('cache-control', 'public, max-age=86400'); h.set('access-control-allow-origin', '*') }
      else if (lp === '/' || lp.endsWith('.html')) h.set('cache-control', 'public, max-age=300');
      else if (/\.(js|css)$/.test(lp)) h.set('cache-control', 'public, max-age=300');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    try {
      // ---------- public ----------
      if (p === '/api/rsvp' && m === 'POST') {
        if (Date.now() >= DEADLINE) return J({ error: 'closed' }, 410);
        const b = await req.json().catch(() => ({}));
        const name = clean(b.name, 80), key = name.toLowerCase();
        const att = b.attending === 'no' ? 'no' : b.attending === 'yes' ? 'yes' : '';
        if (name.length < 2 || !att) return J({ error: 'invalid' }, 400);
        const msg = clean(b.message, 400);
        const token = hex(crypto.getRandomValues(new Uint8Array(24)));
        try {
          await env.DB.prepare('INSERT INTO ln_rsvp(name,name_key,attending,message,token) VALUES(?,?,?,?,?)').bind(name, key, att, msg, token).run();
        } catch (e) { if (/UNIQUE/i.test(String(e.message))) return J({ error: 'duplicate' }, 409); throw e; }
        if (msg) await env.DB.prepare('INSERT INTO ln_wish(name,message) VALUES(?,?)').bind(name, msg).run();
        return J({ ok: true, token, name });
      }
      if (p === '/api/wish' && m === 'POST') {
        const b = await req.json().catch(() => ({}));
        const name = clean(b.name, 80), msg = clean(b.message, 400);
        if (name.length < 2 || msg.length < 2) return J({ error: 'invalid' }, 400);
        await env.DB.prepare('INSERT INTO ln_wish(name,message) VALUES(?,?)').bind(name, msg).run();
        return J({ ok: true });
      }
      if (p === '/api/wishes' && m === 'GET')
        return J((await env.DB.prepare("SELECT name,message,created_at FROM ln_wish WHERE status='approved' ORDER BY id DESC LIMIT 100").all()).results);
      if (p === '/api/voices' && m === 'GET')
        return J((await env.DB.prepare("SELECT v.id,r.name FROM ln_voice v JOIN ln_rsvp r ON r.id=v.rsvp_id WHERE v.status='approved' ORDER BY v.id DESC LIMIT 100").all()).results);
      if (p === '/api/voice' && m === 'POST') {
        const g = await env.DB.prepare('SELECT id FROM ln_rsvp WHERE token=?').bind(req.headers.get('x-token') || '-').first();
        if (!g) return J({ error: 'rsvp_required' }, 403);
        const type = (req.headers.get('content-type') || '').split(';')[0].toLowerCase();
        if (!/^audio\/[a-z0-9.+-]+$/.test(type)) return J({ error: 'type' }, 415);
        const buf = await req.arrayBuffer();
        if (!buf.byteLength || buf.byteLength > MAX_AUDIO) return J({ error: 'size' }, 413);
        await delVoiceFor(env, 'rsvp_id', g.id);
        const key = `voices/${g.id}-${hex(crypto.getRandomValues(new Uint8Array(8)))}`;
        await env.BUCKET.put(key, buf, { httpMetadata: { contentType: type } });
        await env.DB.prepare('INSERT INTO ln_voice(rsvp_id,r2_key,mime) VALUES(?,?,?)').bind(g.id, key, type).run();
        return J({ ok: true });
      }
      let a = /^\/api\/voice\/(\d+)\/audio$/.exec(p);
      if (a && m === 'GET') return audio(req, env, +a[1], false);

      // ---------- admin ----------
      if (p === '/api/admin/login' && m === 'POST') {
        const b = await req.json().catch(() => ({}));
        await new Promise(r => setTimeout(r, 600));
        if (!env.ADMIN_PASSWORD || !eq(await sign(env, 'pw:' + String(b.password || '')), await sign(env, 'pw:' + env.ADMIN_PASSWORD))) return J({ error: 'denied' }, 401);
        const exp = Date.now() + 12 * 3600e3;
        return J({ ok: true }, 200, { 'set-cookie': `ln_admin=${exp}.${await sign(env, String(exp))}; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict` });
      }
      if (p === '/api/admin/logout' && m === 'POST') return J({ ok: true }, 200, { 'set-cookie': 'ln_admin=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' });
      if (p.startsWith('/api/admin/')) {
        if (!(await isAdmin(req, env))) return J({ error: 'auth' }, 401);
        if (p === '/api/admin/data' && m === 'GET') {
          const q = s => env.DB.prepare(s).all().then(r => r.results);
          return J({
            rsvps: await q('SELECT id,name,attending,message,created_at FROM ln_rsvp ORDER BY id DESC'),
            wishes: await q('SELECT id,name,message,status,created_at FROM ln_wish ORDER BY id DESC'),
            voices: await q('SELECT v.id,r.name,v.status,v.created_at FROM ln_voice v JOIN ln_rsvp r ON r.id=v.rsvp_id ORDER BY v.id DESC')
          });
        }
        a = /^\/api\/admin\/voice\/(\d+)\/audio$/.exec(p);
        if (a && m === 'GET') return audio(req, env, +a[1], true);
        a = /^\/api\/admin\/(wish|voice|rsvp)\/(\d+)$/.exec(p);
        if (a) {
          const [, kind, id] = a, tbl = 'ln_' + kind;
          if (m === 'POST') {
            const b = await req.json().catch(() => ({}));
            if (kind === 'rsvp' || !['approved', 'rejected', 'pending'].includes(b.status)) return J({ error: 'invalid' }, 400);
            await env.DB.prepare(`UPDATE ${tbl} SET status=? WHERE id=?`).bind(b.status, +id).run();
            return J({ ok: true });
          }
          if (m === 'DELETE') {
            if (kind === 'voice') await delVoiceFor(env, 'id', +id);
            else if (kind === 'rsvp') { await delVoiceFor(env, 'rsvp_id', +id); await env.DB.prepare('DELETE FROM ln_rsvp WHERE id=?').bind(+id).run(); }
            else await env.DB.prepare('DELETE FROM ln_wish WHERE id=?').bind(+id).run();
            return J({ ok: true });
          }
        }
      }
      return J({ error: 'not_found' }, 404);
    } catch (e) {
      return J({ error: 'server' }, 500);
    }
  }
};
