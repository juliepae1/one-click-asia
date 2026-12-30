const OCP={"version":"v1.1","cache":"ocp-v1.1"},ICONS={"calendar":"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/><path d=\"M7.5 13.5h1M11.5 13.5h1M15.5 13.5h1M7.5 17h1M11.5 17h1\"/>","train":"<rect x=\"5.5\" y=\"3\" width=\"13\" height=\"13.5\" rx=\"3\"/><path d=\"M5.5 10h13M9.5 5.5h5\"/><circle cx=\"9\" cy=\"13.3\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"13.3\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"m8.5 16.5-2.2 4M15.5 16.5l2.2 4M7.4 19h9.2\"/>","compass":"<circle cx=\"12\" cy=\"12\" r=\"8.8\"/><path d=\"m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z\"/>","passport":"<rect x=\"5.5\" y=\"3\" width=\"13\" height=\"18\" rx=\"2\"/><circle cx=\"12\" cy=\"10.5\" r=\"3.2\"/><path d=\"M8.8 10.5h6.4M12 7.3c-1 1-1.4 2-1.4 3.2s.4 2.2 1.4 3.2c1-1 1.4-2 1.4-3.2S13 8.3 12 7.3M9 17h6\"/>","wifi":"<path d=\"M3.5 9.5a12 12 0 0 1 17 0M6.5 12.8a7.6 7.6 0 0 1 11 0M9.5 16a3.3 3.3 0 0 1 5 0\"/><circle cx=\"12\" cy=\"19\" r=\".9\" fill=\"currentColor\"/>","wallet":"<path d=\"M19 9.5V7a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H17a2 2 0 0 0 2-2v-3.5\"/><path d=\"M20.5 9.5h-5a2.5 2.5 0 0 0 0 5h5z\"/>","shield":"<path d=\"M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z\"/><path d=\"m9 12 2.2 2.2L15.5 10\"/>","grid":"<rect x=\"4\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"13\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"4\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"13\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/>"};
const MapOpen=(()=>{


const MAPS = /^https:\/\/www\.google\.com\/maps(\/|\?|$)/;
const isAndroid = (ua = globalThis.navigator?.userAgent ?? '') => /Android/i.test(ua);
const isMapsUrl = (url) => MAPS.test(String(url));

function mapOpenUrl(url, ua) {
  if (!isMapsUrl(url) || !isAndroid(ua)) return url;
  const rest = String(url).slice('https://'.length); // www.google.com/maps/dir/?api=1&…
  return `intent://${rest}#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url=${encodeURIComponent(url)};end`;
}

return{mapOpenUrl}})();
const Share=(()=>{

const shareIcon = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

function shareTargets(cfg, env) {
  const msg = `${cfg.text}\n${cfg.url}`, e = encodeURIComponent(msg), ios = /iPhone|iPad|iPod/.test(env.ua) || (/Macintosh/.test(env.ua) && env.maxTouch > 1), phone = ios || /Android/.test(env.ua);
  return { msg, phone, sheet: !!env.canShare, whatsapp: `https://wa.me/?text=${e}`, sms: phone ? `sms:${ios ? '&' : '?'}body=${e}` : '' };
}

function qrMatrix(text, forceMask) {
  const b = [...new TextEncoder().encode(text)], CAP = [19, 34, 55, 80, 108], ECC = [7, 10, 15, 20, 26], i = CAP.findIndex((c) => b.length <= c - 2);
  if (i < 0) throw Error('QR에 넣기에는 주소가 길어요');
  const nd = CAP[i], ne = ECC[i], n = 21 + 4 * i, bits = []; const put = (v, l) => { for (let k = l - 1; k >= 0; k--) bits.push((v >> k) & 1); };
  put(4, 4); put(b.length, 8); b.forEach((x) => put(x, 8)); put(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const D = []; for (let k = 0; k < bits.length; k += 8) D.push(parseInt(bits.slice(k, k + 8).join(''), 2)); for (let p = 0xec; D.length < nd; p ^= 0xec ^ 0x11) D.push(p);
  const mul = (x, y) => { let r = 0; for (; y; y >>= 1, x = (x << 1) ^ (x & 128 ? 0x11d : 0)) if (y & 1) r ^= x; return r; };
  let g = [1]; for (let k = 0, a = 1; k < ne; k++, a = mul(a, 2)) { const h = [...g, 0]; g.forEach((c, j) => { h[j + 1] ^= mul(c, a); }); g = h; }
  const R = [...D, ...Array(ne).fill(0)]; for (let k = 0; k < nd; k++) { const f = R[k]; if (f) for (let j = 0; j <= ne; j++) R[k + j] ^= mul(g[j], f); }
  const code = [...D, ...R.slice(nd)].flatMap((x) => [7, 6, 5, 4, 3, 2, 1, 0].map((k) => (x >> k) & 1));
  const M = Array.from({ length: n }, () => Array(n).fill(null)), set = (y, x, v) => { if (y >= 0 && x >= 0 && y < n && x < n) M[y][x] = v ? 1 : 0; };
  for (const [y, x] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) set(y + r, x + c, r >= 0 && r < 7 && c >= 0 && c < 7 && (r % 6 === 0 || c % 6 === 0 || (r > 1 && r < 5 && c > 1 && c < 5)));
  if (i) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(n - 7 + r, n - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let k = 8; k < n - 8; k++) { set(6, k, k % 2 === 0); set(k, 6, k % 2 === 0); }
  const fmt = (m, Q) => { let v = (1 << 3) | m, r = v << 10; for (let k = 14; k > 9; k--) if ((r >> k) & 1) r ^= 0x537 << (k - 10); v = ((v << 10) | r) ^ 0x5412;
    for (let k = 0; k < 15; k++) { const t = (v >> k) & 1; Q[k < 6 ? k : k < 8 ? k + 1 : n - 15 + k][8] = t; Q[8][k < 8 ? n - 1 - k : k < 9 ? 7 : 14 - k] = t; } Q[n - 8][8] = 1; };
  fmt(0, M); const F = M.map((r) => r.map((v) => v !== null)); let p = 0;
  for (let x = n - 1, up = true; x > 0; x -= 2, up = !up) { if (x === 6) x--; for (let k = 0; k < n; k++) { const y = up ? n - 1 - k : k; for (const c of [x, x - 1]) if (!F[y][c]) M[y][c] = code[p++] || 0; } }
  const MK = [(y, x) => (y + x) % 2, (y) => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => (y * x) % 2 + (y * x) % 3, (y, x) => ((y * x) % 2 + (y * x) % 3) % 2, (y, x) => ((y + x) % 2 + (y * x) % 3) % 2];
  const make = (m) => { const Q = M.map((r, y) => r.map((v, x) => F[y][x] ? v : v ^ (MK[m](y, x) === 0 ? 1 : 0))); fmt(m, Q); return Q; };
  const cost = (Q) => { let s = 0; for (const L of [Q, Q[0].map((_, x) => Q.map((r) => r[x]))]) for (const r of L) { const t = r.join(''); for (const z of t.match(/0{5,}|1{5,}/g) || []) s += z.length - 2; for (const w of ['10111010000', '00001011101']) for (let k = t.indexOf(w); k >= 0; k = t.indexOf(w, k + 1)) s += 40; }
    for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (Q[y][x] === Q[y - 1][x] && Q[y][x] === Q[y][x - 1] && Q[y][x] === Q[y - 1][x - 1]) s += 3;
    return s + 10 * Math.floor(Math.abs(Q.flat().reduce((a, v) => a + v, 0) * 20 / (n * n) - 10)); };
  return forceMask != null ? make(forceMask) : MK.map((_, m) => make(m)).reduce((a, q) => cost(q) < cost(a) ? q : a);
}
function qrSvg(text) { // 둘레의 흰 칸 4개는 카메라가 읽는 데 꼭 필요하다
  const M = qrMatrix(text), n = M.length + 8, d = M.flatMap((r, y) => r.map((v, x) => v ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('');
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR 코드" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* 아래 방법으로 한 번 더 */ }
  const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* 안 되면 false */ } e.remove(); return ok;
}

function openShare(cfg, say) {
  if (!/^https:\/\/[^\s?#@]+$/.test(cfg.url)) throw Error('공유 주소는 https 공개 대표 주소만. ?, #, @ 뒤에는 개인 정보가 붙을 수 있다');
  if (document.querySelector('dialog.share')) return; // 이미 열려 있다
  let qr = ''; try { qr = `<div class="q">${qrSvg(cfg.url)}<p class="sub">옆 사람은 카메라로 이 QR을 비추면 열려요</p></div>`; } catch { /* 주소가 길면 QR만 빼고 나머지는 쓴다 */ }
  const T = shareTargets(cfg, { ua: navigator.userAgent, maxTouch: navigator.maxTouchPoints, canShare: typeof navigator.share === 'function' }), d = document.createElement('dialog'), kakao = T.phone && T.sheet;
  d.className = 'share'; d.setAttribute('aria-labelledby', 'share-h');
  d.innerHTML = `<div class="sh"><h2 id="share-h"></h2><button class="x" data-sh="close" aria-label="닫기">✕</button></div><p class="u"></p>
    <div class="btns"><button class="b kko" data-sh="kakao">카카오톡</button><a class="b g" data-sh="link" target="_blank" rel="noopener noreferrer">WhatsApp</a>${T.sms ? '<a class="b" data-sh="sms">문자</a>' : ''}<button class="b" data-sh="copy">링크 복사</button>${T.sheet && !T.phone ? '<button class="b" data-sh="sheet">다른 앱으로</button>' : ''}</div>
    <p class="sub">${kakao ? '카카오톡을 누르면 공유 창이 떠요. 거기서 카카오톡을 골라요.' : '카카오톡을 누르면 링크가 복사돼요. 대화창에 붙여 넣어요.'}${T.sms ? ' 문자가 안 열리면 링크 복사를 써요.' : ''}</p>${qr}<p class="sub n"></p><p class="st" role="status"></p>`;
  d.querySelector('h2').textContent = cfg.title; d.querySelector('.u').textContent = cfg.url; d.querySelector('.n').textContent = cfg.note || ''; d.querySelector('[data-sh=link]').href = T.whatsapp; if (T.sms) d.querySelector('[data-sh=sms]').href = T.sms;
  const tell = (m) => { d.querySelector('.st').textContent = m; }, copy = async (m) => tell(await copyText(cfg.url) ? m : '복사하지 못했어요. 위의 주소를 길게 눌러 복사해 주세요.');
  const sheet = () => navigator.share({ title: cfg.title, text: cfg.text, url: cfg.url }).catch((e) => { if (e?.name !== 'AbortError') return copy('공유 창이 열리지 않아 링크를 복사했어요. 대화창에 붙여 넣어요.'); });
  d.addEventListener('click', (e) => { if (e.target === d) return d.close(); const k = e.target.closest('[data-sh]')?.dataset.sh; if (k === 'close') d.close(); else if (k === 'copy') copy('링크를 복사했어요'); else if (k === 'sheet') sheet(); else if (k === 'kakao') kakao ? sheet() : copy('링크를 복사했어요. 카카오톡 대화창에 붙여 넣어요.'); });
  const off = () => d.close(); d.addEventListener('close', () => { removeEventListener('hashchange', off); d.remove(); }); addEventListener('hashchange', off);
  document.body.append(d); if (d.showModal) d.showModal(); else { d.remove(); removeEventListener('hashchange', off); copyText(cfg.url).then((k) => k ? say?.('링크를 복사했어요') : prompt('이 주소를 복사해 주세요', cfg.url)); } // 아주 옛 브라우저
}

return{shareIcon,openShare}})();
const Cover=(()=>{


function coverCheck(c) { // 자료가 틀리면 무엇이 틀렸는지 글로 준다. 맞으면 빈 글. 만들 때(build) 부른다
  const num = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite); const txt = (x) => typeof x === 'string' && x.trim(), geo = (a) => num(a, 2) && Math.abs(a[0]) <= 90 && Math.abs(a[1]) <= 180; if (!c || !num(c.box, 4)) return '지도 범위'; if (!txt(c.line)) return '한 줄 소개'; const [L, R, T, B] = c.box;
  if (!(R > L && R - L === T - B)) return '지도는 정사각형이어야 함'; if (!geo(c.home)) return '출발지'; if (!Array.isArray(c.stops) || !c.stops.length) return '나라가 없음';
  for (const s of c.stops) { if (!txt(s?.n) || !geo(s.ll)) return '나라 자료'; if (!['left', 'right', 'below', 'above'].includes(s.at)) return '이름 자리: ' + s.n; if (!(s.ll[1] > L && s.ll[1] < R && s.ll[0] < T && s.ll[0] > B)) return '지도 밖의 나라: ' + s.n + '. tests/tools/make_cover_map.mjs로 지도를 넓힌다'; } return '';
}

const filmHtml = (film, esc) => `<div class="ov"><img src="${esc(film.poster)}" alt=""><video muted playsinline preload="auto" aria-hidden="true"></video><button data-act="skip">건너뛰기</button></div>`;
const coverHtml = (cfg, o, esc) => `<section class="cover"><div class="ct"><h1><span>${esc(o.brand)}</span> <b>${esc(o.name)}</b></h1><p>${esc(cfg.line)}</p></div><div class="cm"><i style="background-image:url('${esc(o.img)}')"></i><svg role="img" aria-label="${esc('여행하는 길: ' + cfg.stops.map((s) => s.n).join(', '))}"></svg>${o.film ? filmHtml(o.film, esc) : ''}${o.replay ? '<button class="rp" data-act="film">▶ 영상 보기</button>' : ''}</div><div class="cg"><p class="cl">${esc(o.now)}</p>${o.links.map(([h, t]) => `<a href="#${esc(h)}">${esc(t)}</a>`).join('')}<small>위성사진: NASA Earth Observatory</small></div></section>`;
function coverFit(cfg, w, h) { // 모든 나라와 이름이 들어가는 가장 큰 크기. k는 지도 그림 한 변의 길이
  const [L, R, T, B] = cfg.box, D = R - L, la = cfg.stops.map((s) => s.ll[0]), lo = cfg.stops.map((s) => s.ll[1]), mid = (a) => (Math.min(...a) + Math.max(...a)) / 2, span = (a) => Math.max(...a) - Math.min(...a);
  let k = Math.min(w * D / (span(lo) + 11.5), h * D / (span(la) + 5.5)); if (w >= 600 && k > w * .94) k = w;
  const keep = (v, size) => k >= size ? Math.min(Math.max(v, 0), k - size) : (k - size) / 2;
  return { k, x: keep((mid(lo) - 2.5 - L) / D * k - w / 2, w), y: k >= h ? keep((T - mid(la)) / D * k - h / 2, h) : (T - mid(la)) / D * k - h / 2, at: ([a, o]) => [(o - L) / D * k, (T - a) / D * k] };
}
function coverDraw(root, cfg, esc) {
  const v = root.querySelector('.cm svg'), i = root.querySelector('.cm i'); if (!v || !cfg.stops?.length) return; const w = v.clientWidth, h = v.clientHeight; if (!w || !h) return;
  const F = coverFit(cfg, w, h), P = (ll) => { const [x, y] = F.at(ll); return [x - F.x, y - F.y]; }, q = cfg.stops.map((s) => P(s.ll)), home = P(cfg.home), f = Math.max(18, Math.min(24, w * .05)), n = (x) => x.toFixed(1);
  i.style.left = -F.x + 'px'; i.style.top = -F.y + 'px'; i.style.width = i.style.height = F.k + 'px'; i.classList.toggle('side', F.k < w - 1);
  const arc = ([a, b], [c, d], r) => `M${n(a)} ${n(b)}Q${n((a + c) / 2 + (d - b) * r)} ${n((b + d) / 2 - (c - a) * r)} ${n(c)} ${n(d)}`;
  const legs = q.slice(1).map((c, j) => [arc(q[j], c, Math.abs(c[1] - q[j][1]) > Math.abs(c[0] - q[j][0]) ? -.16 : j ? -.12 : .3), 0]);
  v.innerHTML = `<g class="r">${[[arc(home, q[0], w < 600 ? -.16 : -.05), 1], ...legs, [arc(q[q.length - 1], home, .16), 1]].map(([d, dot]) => `<path d="${d}"${dot ? ' class="dot"' : ''}/>`).join('')}</g>` + cfg.stops.map((s, j) => { const [x, y] = q[j], [dx, dy, a] = { left: [-13, 7, 'end'], right: [13, 7, 'start'], below: [0, f + 12, 'middle'], above: [26, -16, 'end'] }[s.at] ?? [0, f + 12, 'middle']; return `<circle cx="${n(x)}" cy="${n(y)}" r="7"/><text x="${n(a === 'end' ? Math.min(x + dx, w - 10) : x + dx)}" y="${n(y + dy)}" text-anchor="${a}" font-size="${f}">${esc(s.n)}</text>`; }).join('');
}



function coverPlay(root, url, keep, wait = 5000) {
  const m = root.querySelector('.cm'), o = m?.querySelector('.ov'), v = o?.querySelector('video'); if (!v) return () => {};
  let done = 0, src = '', late = 0; const stop = new AbortController(), on = { signal: stop.signal }, cut = () => end(true);
  const clean = () => { v.removeAttribute('src'); if (src) URL.revokeObjectURL(src); src = ''; o.remove(); };
  const end = (now) => {
    if (done) { if (now) clean(); return; } done = 1; clearTimeout(late); stop.abort(); v.pause();
    if (o.contains(document.activeElement)) root.focus({ preventScroll: true }); // 건너뛰기에 있던 초점만 옮긴다
    m.classList.toggle('cut', !!now); m.classList.remove('play'); o.inert = true; if (now) clean(); else setTimeout(clean, 1300);
  };
  m.classList.remove('cut'); m.classList.add('play'); late = setTimeout(cut, wait); v.muted = true;
  v.addEventListener('ended', () => end(), on); v.addEventListener('error', cut, on);
  v.addEventListener('playing', () => { clearTimeout(late); o.classList.add('on'); late = setTimeout(cut, (v.duration || 10) * 1000 + 4000); }, { ...on, once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cut(); }, on); matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', cut, on);

  fetch(url).then((r) => { if (!r.ok) throw Error('영상'); return r.blob(); }).then((b) => { keep?.(b); if (done) return; src = URL.createObjectURL(b); v.src = src; return v.play(); }).catch(cut); return end;
}

return{coverHtml,coverDraw,coverPlay,filmHtml}})();
const Core=(()=>{const enc=encodeURIComponent;return{mapSearch:(q)=>'https://www.google.com/maps/search/?api=1&query='+enc(q),mapDir:(q)=>'https://www.google.com/maps/dir/?api=1&destination='+enc(q),tel:(t)=>'tel:'+(String(t).trim().startsWith('+')?'+':'')+String(t).replace(/\D/g,''),parseAmt:(t)=>{const s=String(t).replace(/[,\s]/g,'');return /^\d+(\.\d+)?$/.test(s)&&+s>0&&+s<1e10?+s:null}}})();
// 모두의 ONE CLICK ASIA. 공개 관광 정보(guide.json)만 읽는다. 개인 일정, 이름, 예약은 이 앱에 없다
(async () => {
  'use strict';
  const G = await fetch('guide.json').then((r) => r.json()).catch(() => null), $ = (id) => document.getElementById(id);
  if (!G) { $('main').innerHTML = '<h1>ONE CLICK ASIA</h1><p>자료를 불러오지 못했어요. 인터넷을 확인하고 다시 열어 주세요.</p>'; return; }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ic = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ''}</svg>`;
  const link = (u, t, c = '') => `<a class="b ${c}" href="${esc(u)}" ${/^tel:/.test(u) ? '' : 'target="_blank" rel="noopener noreferrer"'}>${t}</a>`, go = (h, t, c = '') => `<a class="b ${c}" href="#${h}">${t}</a>`;
  const btns = (...a) => `<div class="btns">${a.flat(2).filter(Boolean).join('')}</div>`, dl = (r) => `<dl>${r.filter((x) => x[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  const li = (a, o) => `<${o}>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</${o}>`, flag = (c) => esc(G.countries[c][1]), cname = (c) => esc(G.countries[c][0]);
  const PS = { V: ['공식 확인', 'ok'], S: ['자료로 확인', ''], M: ['지도 자료만', 'wait'] }, CAT = { see: '볼 곳', eat: '먹을 곳', walk: '걷기', shop: '쇼핑' }, LANDS = ['IN', 'NP', 'LK', 'MY'];
  let tt; const toast = (m) => { const e = $('toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, 3200); };
  const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';

  // ── 가계부: 이 휴대폰에만 저장한다 ──
  const KEY = 'ocp.money.v1'; let L = [], broken = false;
  const okE = (e) => e && typeof e.id === 'string' && Number.isFinite(e.amt) && e.amt > 0 && Object.hasOwn(G.rate, e.cur) && typeof e.date === 'string' && typeof e.note === 'string';
  const load = () => { broken = false; try { const s = localStorage.getItem(KEY), a = s ? JSON.parse(s) : []; if (!Array.isArray(a) || !a.every(okE)) throw 0; L = a; } catch { L = []; broken = true; } };
  const save = (n) => { if (broken) { toast('기록을 읽지 못해 새 저장을 멈췄어요'); return false; } try { localStorage.setItem(KEY, JSON.stringify(n)); L = n; return true; } catch { toast('저장하지 못했어요. 따로 적어 두세요'); return false; } };
  load(); addEventListener('storage', (e) => { if (e.key === KEY) { load(); if (!document.activeElement?.closest('form')) draw(1); } });

  // ── 화면 ──
  let shown = false, endFilm = () => {}; const filmSrc = () => ({ poster: 'img/poster.jpg', url: 'img/opening.mp4' });
  const film = () => !shown && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && !/2g/.test(navigator.connection?.effectiveType ?? '') ? filmSrc() : null;
  const cover = () => Cover.coverHtml(G.cover, { brand: 'ONE CLICK', name: 'ASIA', img: 'img/cover.jpg', now: '어디로 떠나세요?', links: [['trip', '30일 여행길 보기'], ['explore', '네 나라 둘러보기']], film: film(), replay: true }, esc);
  const fit = () => { if (parse()[0] === 'cover') Cover.coverDraw($('main'), G.cover, esc); }; addEventListener('resize', fit);
  const row = (p) => `<div class="card spot"><span class="side"><span class="tag ${PS[p.st][1]}">${PS[p.st][0]}</span>${link(Core.mapSearch(p.q || p.en), '지도')}</span><a class="x" href="#place/${p.id}"><h3>${esc(p.ko)}<small lang="en">${esc(p.en)}</small></h3><span>${esc(p.why)}</span><br><span class="sub">머무는 시간: ${esc(p.stay)}</span></a></div>`;
  function explore(ck, cat) {
    ck = Object.hasOwn(G.cities, ck || '') ? ck : 'delhi'; const c = G.cities[ck], P = G.places.filter((p) => p.city === ck), has = Object.keys(CAT).filter((k) => P.some((p) => p.cat === k)); cat = has.includes(cat) ? cat : has[0];
    const near = Object.entries(G.cities).filter(([, x]) => x.c === c.c);
    return `<h1>${flag(c.c)} ${esc(c.ko)}</h1><div class="tabs" aria-label="나라">${LANDS.map((k) => `<a href="#explore/${Object.keys(G.cities).find((x) => G.cities[x].c === k)}" ${k === c.c ? 'aria-current="true"' : ''}>${flag(k)} ${cname(k)}</a>`).join('')}</div>${near.length > 1 ? `<div class="tabs" aria-label="도시">${near.map(([k, x]) => `<a href="#explore/${k}" ${k === ck ? 'aria-current="true"' : ''}>${esc(x.ko)}</a>`).join('')}</div>` : ''}
      <section class="card"><p>${esc(c.tip)}</p><p class="sub">교통: ${esc(c.ride)}</p></section><div class="tabs" aria-label="종류">${has.map((k) => `<a href="#explore/${ck}/${k}" ${k === cat ? 'aria-current="true"' : ''}>${CAT[k]}</a>`).join('')}</div><div class="grid">${P.filter((p) => p.cat === cat).map(row).join('')}</div>`;
  }
  function place(id) {
    const p = G.places.find((x) => x.id === id); if (!p) return explore(); const c = G.cities[p.city], q = p.q || p.en;
    return `<h1>${esc(p.ko)}</h1><p class="sub" lang="en">${esc(p.en)}</p><section class="card"><p><b>${esc(p.why)}</b></p>${p.story ? `<p>${esc(p.story)}</p>` : ''}${btns(link(Core.mapDir(q), '여기서 길찾기', 'p'), p.url ? link(p.url, '공식 사이트') : '', link(Core.mapSearch(q), '사진과 지도'))}</section>
      <section class="card"><span class="tag ${PS[p.st][1]}">${PS[p.st][0]}</span>${dl([['시간', p.hours], ['요금', p.fee], ['좋은 때', p.best], ['머무는 시간', p.stay], ['교통', c.ride], ['주의', p.note]])}<p class="sub" style="margin-top:12px">확인한 날 ${esc(p.checked)}. 시간과 요금은 바뀔 수 있어요.<br>자료: ${p.src.map((s) => G.sources[s]).map(([n, u]) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>` : esc(n)).join(', ')}</p></section>${btns(go(`explore/${p.city}/${p.cat}`, esc(c.ko) + ' ' + CAT[p.cat] + ' 더 보기'))}`;
  }
  // ── 30일 여행길: 몇째 날에 어느 도시인지만. 날짜와 숙소는 없다 ──
  const LK = ['IN', 'NP', 'LK', 'MY', 'KR'], cc = (d) => d.city ? G.cities[d.city].c : 'KR', cn = (d) => d.city === 'colombo' ? '콜롬보' : d.city ? G.cities[d.city].ko : '인천', two = (x) => { const h = Math.ceil(x.length / 2); return x.length > 3 ? esc(x.slice(0, h)) + '<br>' + esc(x.slice(h)) : esc(x); };
  const trip = () => `<h1>30일 여행길</h1><p>네 나라를 한 달 동안 도는 길이에요. 날을 누르면 그날 이야기가 열려요.</p><div class="cal">${G.route.map((d, i) => `<a class="k${LK.indexOf(cc(d))}" href="#day/${i + 1}" aria-label="${i + 1}일째 ${esc(d.title)}"><b>${i + 1}</b><span>${two(cn(d))}</span><i>${esc(d.tag)}</i></a>`).join('')}</div><div class="key">${LANDS.map((k) => `<span class="k${LK.indexOf(k)}">${flag(k)} ${cname(k)} ${G.route.filter((d) => cc(d) === k).length}일</span>`).join('')}</div>`;
  function day(x) {
    const n = +x; if (!Number.isInteger(n) || n < 1 || n > G.route.length) return trip(); const d = G.route[n - 1], P = d.picks.map((k) => G.places.find((p) => p.id === k));
    return `<h1>${n}일째 · ${esc(d.title)}</h1><section class="card"><p><b>${esc(d.line)}</b></p>${d.city ? `<p class="sub">${flag(cc(d))} ${cname(cc(d))} · ${esc(cn(d))}</p>` : ''}</section>${P.length ? `<h2>가 볼 만한 곳</h2><div class="grid">${P.map(row).join('')}</div>` : ''}${btns(n > 1 ? go('day/' + (n - 1), '이전 날') : '', go('trip', '30일 보기'), n < G.route.length ? go('day/' + (n + 1), '다음 날', 'p') : '', d.city ? go('explore/' + d.city, esc(cn(d)) + ' 더 보기') : '')}`;
  }
  const transport = () => `<h1>교통</h1><section class="card"><h3>차를 부르는 앱</h3><p class="sub">타기 전에 앱에서 요금을 먼저 보세요.</p>${G.apps.map(([n, u, t]) => `<p style="margin-top:12px"><b>${esc(n)}</b><br><span class="sub">${esc(t)}</span></p>${btns(link(u, esc(n) + ' 열기'))}`).join('')}</section>${LANDS.map((k) => `<section class="card"><h3>${flag(k)} ${cname(k)}</h3>${dl(Object.values(G.cities).filter((c) => c.c === k).map((c) => [c.ko, c.ride]))}</section>`).join('')}<p class="sub">자료 확인 ${esc(G.checked)}</p>`;
  const entry = () => `<h1>입국과 비자</h1><section class="card warn"><p>비자와 입국 규칙은 <b>여권을 만든 나라에 따라 다르고 자주 바뀌어요.</b> 떠나기 전에 꼭 공식 사이트에서 확인하세요.</p></section><div class="grid">${G.entry.map(([c, n, u]) => `<section class="card"><h3>${flag(c)} ${cname(c)}</h3>${btns(link(u, esc(n), 'p'))}</section>`).join('')}</div><section class="card"><h3>챙길 것</h3>${li(G.packing, 'ul')}</section>`;
  const net = () => { const E = G.esim; return `<h1>인터넷 eSIM</h1><p>${esc(E.note)}</p><div class="grid">${E.rows.map(([c, u]) => `<section class="card"><h3>${flag(c)} ${cname(c)}</h3>${btns(link(u, 'Trip.com 상품 보기'))}</section>`).join('')}</div>${[['사기 전에 볼 것', E.rules, 'ul'], ['eSIM 바꾸는 법 (갤럭시)', E.steps, 'ol'], ['오프라인 지도 받기', E.maps, 'ol'], ['인터넷이 안 될 때', E.nonet, 'ul']].map(([t, a, o]) => `<section class="card"><h3>${t}</h3>${li(a, o)}</section>`).join('')}<p class="sub">자료 확인 ${esc(G.checked)}</p>`; };
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
  function money() {
    const by = {}; let sum = 0; for (const e of L) { by[e.cur] = (by[e.cur] || 0) + e.amt; sum += e.amt * G.rate[e.cur]; }
    return `<h1>가계부</h1>${broken ? '<section class="card bad"><b>저장된 기록을 읽지 못했어요. 지우지 않고 그대로 두었고, 새 저장은 멈췄어요.</b></section>' : ''}<section class="card"><p class="sub">지금까지 쓴 돈</p><div class="sum">약 ${won(sum)}</div>${dl(Object.entries(by).map(([k, v]) => [k, v.toLocaleString('ko-KR')]))}<p class="sub">${esc(G.rateDate)} 어림 환율이에요. 이 휴대폰에만 저장돼요.</p></section>
      <section class="card"><h3>지출 적기</h3><form><div class="two"><label class="f">금액<input name="amt" inputmode="decimal" autocomplete="off" required placeholder="0"></label><label class="f">돈<select name="cur">${Object.keys(G.rate).map((k) => `<option>${k}</option>`).join('')}</select></label></div><label class="f">날짜<input type="date" name="date" required value="${today()}"></label><label class="f">무엇에 썼나<input name="note" maxlength="100"></label><button class="b p">저장</button></form></section>
      <h2>적은 지출 ${L.length}개</h2>${[...L].reverse().map((e) => `<section class="card"><p class="sub">${esc(e.date)}</p><h3>${e.amt.toLocaleString('ko-KR')} ${esc(e.cur)} · 약 ${won(e.amt * G.rate[e.cur])}</h3><p>${esc(e.note)}</p>${btns(`<button class="b r" data-del="${esc(e.id)}">지우기</button>`)}</section>`).join('') || '<p>아직 적은 지출이 없어요.</p>'}`;
  }
  function sos(ck) {
    ck = Object.hasOwn(G.sos, ck || '') ? ck : 'IN'; const s = G.sos[ck], cap = { IN: 'New Delhi', NP: 'Kathmandu', LK: 'Colombo', MY: 'Kuala Lumpur' }[ck];
    return `<h1>긴급 도움 SOS</h1><div class="tabs">${Object.keys(G.sos).map((k) => `<a href="#sos/${k}" ${k === ck ? 'aria-current="true"' : ''}>${flag(k)} ${cname(k)}</a>`).join('')}</div><section class="card bad"><h3>${flag(ck)} ${cname(ck)} 긴급전화</h3>${btns(s.num.map(([t, n]) => link(Core.tel(n), `${esc(t)}<br>${esc(n)}`, 'call')))}<p class="sub" style="margin-top:10px">자료: ${s.numsrc[1] ? `<a href="${esc(s.numsrc[1])}" target="_blank" rel="noopener noreferrer">${esc(s.numsrc[0])}</a>` : esc(s.numsrc[0])}, ${esc(G.checked)} 확인</p></section>
      ${s.kr || s.us ? `<section class="card"><h3>대사관</h3>${[['🇰🇷 한국 여권', s.kr, 'Embassy of the Republic of Korea'], ['🇺🇸 미국 여권', s.us, 'Embassy of the United States']].filter((x) => x[1]).map(([w, e, m]) => `<p style="margin-top:10px"><b>${w} · ${esc(e[0])}</b><br><span class="sub">${esc(e[2])}</span></p>${btns(link(Core.tel(e[1]), '전화 ' + esc(e[1]), 'p'), link(e[3], '공식 사이트'), link(Core.mapDir(cap + ' ' + m), '길찾기'))}`).join('')}</section>` : ''}
      <section class="card"><h3>24시간 상담</h3>${btns(G.world.map(([n, t]) => link(Core.tel(t), `${esc(n)}<br>${esc(t)}`)))}</section>${s.hosp.length ? `<section class="card"><h3>병원</h3>${s.hosp.map(([w, n, t]) => `<p style="margin-top:10px"><b>${esc(w)}</b> · <span lang="en">${esc(n)}</span></p>${btns(t ? link(Core.tel(t), '전화') : '', link(Core.mapDir(n), '길찾기', 'p'))}`).join('')}</section>` : ''}
      <section class="card"><h3>영어로 이렇게 말해요</h3><p lang="en"><b>I need a doctor.</b> 의사가 필요해요<br><b>Please call an ambulance.</b> 구급차를 불러 주세요<br><b>I lost my passport.</b> 여권을 잃어버렸어요</p></section>`;
  }
  const MENU = [['trip', 'calendar', '30 DAYS', '30일 여행길'], ['explore', 'compass', 'EXPLORE', '볼 곳, 먹을 곳'], ['transport', 'train', 'TRANSPORT', '교통'], ['entry', 'passport', 'ENTRY', '입국과 비자'], ['net', 'wifi', 'INTERNET', 'eSIM'], ['money', 'wallet', 'MONEY', '가계부'], ['sos', 'shield', 'SOS', '긴급 도움']];
  const more = () => `<h1>전체 메뉴</h1><nav class="menu" aria-label="전체 메뉴">${MENU.map(([h, i, a, b]) => `<a href="#${h}">${ic(i)}<span>${a}<small>${b}</small></span></a>`).join('')}</nav><section class="card" style="margin-top:16px"><p>한 번 열면 인터넷이 없어도 관광 정보, 긴급전화, 가계부를 볼 수 있어요.</p><p class="sub">버전 ${esc(OCP.version)} · 지도 자료: OpenStreetMap</p></section>`;
  const V = { cover, trip, day, explore, place, transport, entry, net, money, sos, more }, BAR = [['trip', 'calendar', '30일'], ['explore', 'compass', '둘러보기'], ['transport', 'train', '교통'], ['money', 'wallet', '가계부'], ['more', 'grid', '메뉴']];
  const parse = () => { let h; try { h = decodeURIComponent(location.hash.slice(1)).split('/'); } catch { h = ['cover']; } return Object.hasOwn(V, h[0]) ? h : ['cover']; };
  function draw(keep) {
    const [v, a, b] = parse(), top2 = `<button class="shr" data-act="share" aria-label="공유하기">${Share.shareIcon}</button><a class="sos" href="#sos">SOS</a>`; document.body.classList.toggle('cv', v === 'cover');
    $('top').innerHTML = v === 'cover' ? `<span class="logo" role="img" aria-label="HELLO VOYAGER"></span>${top2}` : `<button class="back" data-act="back" aria-label="뒤로">‹</button><a href="#cover" class="t">ONE CLICK ASIA<small>HELLO VOYAGER</small></a>${top2}`;
    $('bar').innerHTML = BAR.map(([h, i, t]) => `<a href="#${h}" ${h === v || (h === 'explore' && v === 'place') || (h === 'trip' && v === 'day') ? 'aria-current="page"' : ''}>${ic(i)}${t}</a>`).join('');
    endFilm(true); endFilm = () => {}; $('main').innerHTML = V[v](a, b); if (v === 'cover') { fit(); if ($('main').querySelector('.ov')) play(); }
    for (const x of $('main').querySelectorAll('a[href^="https://www.google.com/maps"]')) { const u = MapOpen.mapOpenUrl(x.href); if (u !== x.href) { x.href = u; x.removeAttribute('target'); } }
    if (!keep) { scrollTo(0, 0); $('main').focus({ preventScroll: true }); }
  }
  const keepFilm = async (b) => { try { await navigator.serviceWorker.ready; if (!await caches.has(OCP.cache)) return; const c = await caches.open(OCP.cache); if (!await c.match('img/opening.mp4')) await c.put('img/opening.mp4', new Response(b, { headers: { 'content-type': 'video/mp4' } })); } catch { /* 저장 못 해도 된다 */ } };
  function play(wait) { shown = true; endFilm = Cover.coverPlay($('main'), filmSrc().url, keepFilm, wait); }
  const ACT = { back: () => history.length > 1 ? history.back() : (location.hash = 'cover'), skip: () => endFilm(), share: () => Share.openShare({ url: location.origin + location.pathname, title: 'ONE CLICK ASIA 공유', text: 'ONE CLICK ASIA', note: '비밀번호 없이 누구나 볼 수 있어요.' }, toast),
    film: () => { const b = document.querySelector('.cm .rp'); if (b && !document.querySelector('.ov')) { b.insertAdjacentHTML('beforebegin', Cover.filmHtml(filmSrc(), esc)); play(20000); } } };
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-act]'), d = e.target.closest('[data-del]'); if (a && Object.hasOwn(ACT, a.dataset.act)) ACT[a.dataset.act](); if (d && confirm('이 지출을 지울까요?') && save(L.filter((x) => x.id !== d.dataset.del))) draw(1); });
  document.addEventListener('submit', (e) => { if (!e.target.closest('#main')) return; e.preventDefault(); const f = e.target.elements, amt = Core.parseAmt(f.amt.value); if (!amt) { toast('금액을 숫자로 적어 주세요'); return; } if (save([...L, { id: crypto.randomUUID(), amt, cur: f.cur.value, date: f.date.value, note: f.note.value.trim() }])) { toast('저장했어요'); draw(1); } });
  addEventListener('hashchange', () => draw()); draw(); navigator.serviceWorker?.register('sw.js').catch(() => {});
})();
