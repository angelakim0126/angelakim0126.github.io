/* Music dock. Plays a YouTube or YouTube Music link in YouTube's own player.
   It sits outside #view, so it keeps playing when George changes tabs or starts a match.
   YouTube needs its player to stay visible, so there is a Stop button but no hide button. */
{
const $ = s => document.querySelector(s), dock = $('#music'), btn = $('#musicBtn');
const KEY = 'mcprep-music'; let list = [], now = null, form = false;
try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} };

function read(text) {
  let u; try { u = new URL(/^https?:/.test(text.trim()) ? text.trim() : 'https://' + text.trim()); } catch (e) { return { err: 'That is not a link. In YouTube Music, press Share, then Copy link.' }; }
  if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)) return { err: 'That link is not from YouTube or YouTube Music.' };
  const ok = s => /^[\w-]{2,80}$/.test(s || '') ? s : '';
  const p = u.pathname.split('/').filter(Boolean);
  const v = ok(u.searchParams.get('v') || (u.hostname.endsWith('youtu.be') ? p[0] : ['live', 'shorts', 'embed'].includes(p[0]) ? p[1] : ''));
  const l = ok(u.searchParams.get('list') || (p[0] === 'browse' && /^VL/.test(p[1] || '') ? p[1].slice(2) : ''));
  if (/^(LM|LL|WL)$/.test(l) && !v) return { err: 'Liked songs and Watch later are private, so they can\'t play here. Use a playlist set to Public or Unlisted.' };
  if (!v && !l) return { err: 'That link has no song or playlist in it. Open one, press Share, then Copy link.' };
  return { v, l: /^(LM|LL|WL)$/.test(l) ? '' : l };
}
const src = t => `https://www.youtube.com/embed/${t.v || 'videoseries'}?autoplay=1&playsinline=1&rel=0${t.l ? '&list=' + t.l : '&loop=1&playlist=' + t.v}`;
const outside = t => t.l ? `https://music.youtube.com/playlist?list=${t.l}` : `https://music.youtube.com/watch?v=${t.v}`;

function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
function play(t) {
  now = t; form = false;
  const f = el('iframe', { src: src(t), title: 'YouTube player', allow: 'autoplay; encrypted-media; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin' });
  $('#mPlayer').replaceChildren(f); draw();
}
function stop() { now = null; form = false; $('#mPlayer').replaceChildren(); draw(); }
function draw() {
  const show = form || !!now; dock.hidden = !show; document.body.classList.toggle('music', show); document.body.classList.toggle('playing', !!now);
  btn.textContent = now ? 'Change music' : 'Play music'; btn.setAttribute('aria-expanded', form);
  $('#mPlayer').hidden = !now; $('#mForm').hidden = !form;
  $('#mNow').textContent = now ? now.n : 'Pick some music';
  $('#mStop').textContent = now ? 'Stop' : 'Close';
  const out = $('#mOut'); out.hidden = !now; if (now) out.href = outside(now);
  $('#mList').replaceChildren(...list.map((t, i) => {
    const a = el('button', { className: 'chip', textContent: t.n }); a.setAttribute('aria-pressed', now === t); a.onclick = () => play(t);
    const x = el('button', { className: 'lnk', textContent: 'Remove' }); x.setAttribute('aria-label', 'Remove ' + t.n); x.onclick = () => { list.splice(i, 1); save(); draw(); };
    return el('div', { className: 'mrow' }, a, x);
  }));
}
btn.onclick = () => { form = !form; $('#mErr').textContent = ''; draw(); if (form && !list.length) $('#mLink').focus(); };
$('#mStop').onclick = stop;
$('#mForm').onsubmit = e => {
  e.preventDefault(); const r = read($('#mLink').value); $('#mErr').textContent = r.err || ''; if (r.err) return;
  const t = { v: r.v, l: r.l, n: $('#mName').value.trim().slice(0, 40) || (r.l ? 'Playlist ' : 'Song ') + (list.length + 1) };
  list.unshift(t); list = list.slice(0, 8); save(); $('#mLink').value = $('#mName').value = ''; play(t);
};
// Clicking inside the player takes the keyboard away from the page, and then the buzzer keys would be dead.
const giveBack = () => { const f = $('#mPlayer iframe'); if (f && document.activeElement === f && document.body.classList.contains('arena')) { f.blur(); window.focus(); } };
addEventListener('blur', () => setTimeout(giveBack, 150));
new MutationObserver(giveBack).observe(document.body, { attributes: true, attributeFilter: ['class'] });
draw();
}
