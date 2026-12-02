/* Grafik SVG ringan tanpa pustaka luar */
(function () {
  const Ch = {};
  const css = v => 'var(' + v + ')';

  // ---------- Tracking: sentuh/geser (HP) atau arahkan kursor (komputer) untuk melihat tanggal & nilai ----------
  const trkAttr = o => ` data-trk="${U.esc(JSON.stringify(o))}"`;
  Ch.trkAttr = trkAttr;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (n, a, parent) => { const e = document.createElementNS(NS, n); Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); if (parent) parent.appendChild(e); return e; };
  const fv = (v, u) => u === 'n' ? U.fmtNum(Math.round(v)) : u === 'g' ? (Math.round(v * 100) / 100).toLocaleString('id-ID') + ' g' : (UI.hide() ? 'Rp •••' : U.rp(Math.round(v)));
  /** Kotak keterangan: baris pertama tebal. x = posisi garis; mode 'sisi' (garis) atau 'tengah' (batang). */
  function kotak(g, W, x, lines, tengah) {
    const t = lines.map((tx, i) => { const e = mk('text', { class: 'trk-t' + (i ? '' : ' b'), x: 0, y: 0 }, g); e.textContent = tx; return e; });
    const w = Math.max(...t.map(e => e.getComputedTextLength())) + 14, h = lines.length * 13 + 8;
    let bx = tengah ? x - w / 2 : (x > W / 2 ? x - w - 8 : x + 8); bx = Math.max(2, Math.min(W - w - 2, bx));
    const bg = mk('rect', { class: 'trk-bg', x: bx, y: 2, width: w, height: h, rx: 7 }); g.insertBefore(bg, t[0]);
    t.forEach((e, i) => { e.setAttribute('x', bx + 7); e.setAttribute('y', 2 + 13 * (i + 1) - 1); });
  }
  let aktif = null;
  const bersih = () => { if (aktif) { const g = aktif.querySelector('.trk'); if (g) g.remove(); aktif = null; } };
  function tampil(svg, ev) {
    let T = svg._trk; if (!T) { try { T = svg._trk = JSON.parse(svg.getAttribute('data-trk')); } catch (e) { return; } }
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    if (aktif && aktif !== svg) bersih();
    const old = svg.querySelector('.trk'); if (old) old.remove();
    aktif = svg; const g = mk('g', { class: 'trk', 'pointer-events': 'none' }, svg), vx = (ev.clientX - r.left) / r.width * T.W;
    if (T.k === 'l') {
      const n = T.p.length, ww = T.W - T.pl - T.pr, i = U.clamp(Math.round((vx - T.pl) / ww * (n - 1)), 0, n - 1);
      const x = T.pl + i / Math.max(1, n - 1) * ww, Y = v => T.pt + (1 - (v - T.min) / (T.max - T.min || 1)) * (T.H - T.pt - T.pb);
      mk('line', { class: 'trk-l', x1: x, x2: x, y1: T.pt - 6, y2: T.H - T.pb }, g);
      const v = T.p[i][1], c = T.c ? T.c[i] : null, nm = T.nm || [];
      if (c != null) mk('circle', { class: 'trk-dot2', cx: x, cy: Y(c), r: 4 }, g);
      mk('circle', { class: 'trk-dot', cx: x, cy: Y(v), r: 4.5 }, g);
      const L = [U.tgl(T.p[i][0]), (nm[0] ? nm[0] + ' ' : '') + fv(v, T.u)];
      if (T.dh && i > 0) { const dv = v - T.p[i - 1][1]; L.push(T.dh + ' ' + (dv === 0 ? '—' : (dv > 0 ? '▲ ' : '▼ ') + fv(Math.abs(dv), T.u))); }
      if (c != null) { L.push((nm[1] ? nm[1] + ' ' : '') + fv(c, T.u)); if (T.dl) L.push(T.dl + ' ' + (v - c < 0 ? '−' : '') + fv(Math.abs(v - c), T.u)); }
      kotak(g, T.W, x, L);
    } else if (T.k === 'b') {
      const n = T.lb.length, gw = (T.W - T.pl - T.pr) / n, i = U.clamp(Math.floor((vx - T.pl) / gw), 0, n - 1), x = T.pl + gw * i + gw / 2;
      mk('rect', { class: 'trk-hl', x: T.pl + gw * i, y: 0, width: gw, height: T.H, rx: 8 }, g);
      const L = [String(T.lb[i])];
      T.v.forEach((s, k) => { const nm = (T.nm || [])[k]; if (nm || T.v.length === 1) L.push((nm ? nm + ' ' : '') + (s[i] < 0 ? '−' : '') + fv(Math.abs(s[i]), T.u)); });
      kotak(g, T.W, x, L, true);
    } else if (T.k === 'd') {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, tot = T.p.reduce((a, p) => a + p[1], 0) || 1;
      let f = Math.atan2(ev.clientX - cx, -(ev.clientY - cy)) / (2 * Math.PI); if (f < 0) f += 1;
      let acc = 0, i = T.p.length - 1; for (let k = 0; k < T.p.length; k++) { acc += T.p[k][1] / tot; if (f <= acc) { i = k; break; } }
      const C = 2 * Math.PI * ((T.R + T.r) / 2), before = T.p.slice(0, i).reduce((a, p) => a + p[1], 0) / tot * C, len = T.p[i][1] / tot * C;
      mk('circle', { cx: 75, cy: 75, r: (T.R + T.r) / 2, fill: 'none', stroke: T.p[i][2], 'stroke-width': T.R - T.r + 8, 'stroke-dasharray': len + ' ' + (C - len), 'stroke-dashoffset': -before, transform: 'rotate(-90 75 75)' }, g);
      mk('circle', { class: 'trk-c', cx: 75, cy: 75, r: T.r - 3 }, g);
      [[String(T.p[i][0]).slice(0, 18), 66, 'd-sub'], [fv(T.p[i][1], 'rp').replace('Rp ', 'Rp\u00a0'), 82, 'd-sub trk-v'], [(T.p[i][1] / tot * 100).toFixed(1).replace('.', ',') + '%', 98, 'd-sub']].forEach(a => { const e = mk('text', { x: 75, y: a[1], 'text-anchor': 'middle', class: a[2] }, g); e.textContent = a[0]; });
    }
  }
  const sasaran = e => e.target && e.target.closest ? e.target.closest('svg[data-trk]') : null;
  document.addEventListener('pointerdown', e => { const s = sasaran(e); if (s) tampil(s, e); else bersih(); });
  document.addEventListener('pointermove', e => { const s = sasaran(e); if (s) tampil(s, e); else if (aktif && e.pointerType === 'mouse') bersih(); });

  /** Batang berkelompok: data [{label, a, b}], legend [labelA, labelB] */
  Ch.bars = (data, opt) => {
    opt = opt || {};
    const W = 340, H = opt.h || 180, pad = { l: 8, r: 8, t: 14, b: 26 };
    const max = Math.max(1, ...data.map(d => Math.max(d.a || 0, d.b || 0)));
    const gw = (W - pad.l - pad.r) / data.length, bw = Math.min(16, gw / 3);
    const y = v => H - pad.b - (v / max) * (H - pad.t - pad.b);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${U.esc(opt.aria || 'Grafik batang')}"${opt.act ? '' : trkAttr({ k: 'b', W, H, pl: pad.l, pr: pad.r, lb: data.map(d => d.label), v: [data.map(d => d.a || 0), data.map(d => d.b || 0)], nm: opt.names || ['A', 'B'], u: opt.unit || 'rp' })}>`;
    [0.25, 0.5, 0.75, 1].forEach(f => { const yy = y(max * f); s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}" class="grid"/>`; });
    data.forEach((d, i) => {
      const x = pad.l + gw * i + gw / 2, sel = opt.selected === i;
      if (sel) s += `<rect x="${x - gw / 2 + 2}" y="${pad.t - 8}" width="${gw - 4}" height="${H - pad.t - pad.b + 8}" rx="10" class="sel-bg"/>`;
      s += `<rect x="${x - bw - 1}" y="${y(d.a || 0)}" width="${bw}" height="${H - pad.b - y(d.a || 0)}" rx="4" class="bar-a"/>`;
      s += `<rect x="${x + 1}" y="${y(d.b || 0)}" width="${bw}" height="${H - pad.b - y(d.b || 0)}" rx="4" class="bar-b"/>`;
      s += `<text x="${x}" y="${H - 8}" text-anchor="middle" class="axis${sel ? ' strong' : ''}">${U.esc(d.label)}</text>`;
      s += `<rect x="${x - gw / 2}" y="0" width="${gw}" height="${H}" fill="transparent" data-act="${opt.act || ''}" data-i="${i}" style="cursor:pointer"/>`;
    });
    return s + '</svg>';
  };

  /** Garis proyeksi saldo: pts [{d, bal}] */
  Ch.line = (pts, opt) => {
    opt = opt || {};
    const W = 340, H = opt.h || 150, pad = { l: 6, r: 6, t: 16, b: 22 };
    if (!pts.length) return '';
    const vals = pts.map(p => p.bal).concat(opt.compare ? opt.compare.map(p => p.bal) : []), lo = Math.min(...vals), hi = Math.max(...vals), min = opt.fit ? lo - (hi - lo) * 0.08 : Math.min(0, lo), max = opt.fit ? hi + (hi - lo) * 0.08 + (hi === lo ? 1 : 0) : Math.max(1, hi);
    const x = i => pad.l + (i / Math.max(1, pts.length - 1)) * (W - pad.l - pad.r);
    const y = v => pad.t + (1 - (v - min) / (max - min || 1)) * (H - pad.t - pad.b);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.bal).toFixed(1)).join(' ');
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${U.esc(opt.aria || 'Grafik garis')}"${trkAttr({ k: 'l', W, H, pl: pad.l, pr: pad.r, pt: pad.t, pb: pad.b, min, max, p: pts.map(p => [String(p.d), Math.round(p.bal * 100) / 100]), c: opt.compare ? opt.compare.map(p => Math.round(p.bal * 100) / 100) : null, nm: opt.names || null, dl: opt.diffLabel || '', dh: opt.deltaLabel || '', u: opt.unit || 'rp' })}>`;
    if (min < 0) s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" class="zero"/>`;
    s += `<path d="${path} L${x(pts.length - 1)} ${H - pad.b} L${x(0)} ${H - pad.b} Z" class="area"/>`;
    if (opt.compare) s += `<path d="${opt.compare.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.bal).toFixed(1)).join(' ')}" class="line2"/>`;
    s += `<path d="${path}" class="line"/>`;
    if (opt.mark != null && pts[opt.mark]) s += `<circle cx="${x(opt.mark)}" cy="${y(pts[opt.mark].bal)}" r="5" class="dot-bad"/>`;
    const ticks = opt.ticks || [0, Math.floor(pts.length / 2), pts.length - 1];
    ticks.forEach(i => { if (pts[i]) s += `<text x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'}" class="axis">${U.tgl(pts[i].d, opt.fmt || 'dm')}</text>`; });
    return s + '</svg>';
  };

  /** Donat: parts [{v, color, label}] */
  Ch.donut = (parts, center, opt) => {
    opt = opt || {};
    const R = 60, r = 42, C = 2 * Math.PI * ((R + r) / 2), tot = parts.reduce((s, p) => s + p.v, 0) || 1;
    let off = 0, s = `<svg viewBox="0 0 150 150" class="chart donut" role="img" aria-label="${U.esc(opt.aria || 'Diagram donat')}"${parts.some(p => p.label) ? trkAttr({ k: 'd', R, r, p: parts.map(p => [p.label || '', p.v, p.color]) }) : ''}>`;
    parts.forEach(p => {
      const len = p.v / tot * C;
      s += `<circle cx="75" cy="75" r="${(R + r) / 2}" fill="none" stroke="${p.color}" stroke-width="${R - r}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 75 75)"/>`;
      off += len;
    });
    return s + `<text x="75" y="70" text-anchor="middle" class="d-sub">${U.esc(center[0] || '')}</text><text x="75" y="90" text-anchor="middle" class="d-main">${U.esc(center[1] || '')}</text></svg>`;
  };

  /** Gauge setengah lingkaran: ratio 0..1, zona aman/waspada */
  Ch.gauge = (ratio, label, sub) => {
    const a = U.clamp(ratio, 0, 1) * Math.PI, cx = 100, cy = 100, R = 80;
    const px = cx - R * Math.cos(a), py = cy - R * Math.sin(a);
    const arc = (f0, f1, cls) => { const a0 = f0 * Math.PI, a1 = f1 * Math.PI; return `<path d="M${cx - R * Math.cos(a0)} ${cy - R * Math.sin(a0)} A${R} ${R} 0 0 1 ${cx - R * Math.cos(a1)} ${cy - R * Math.sin(a1)}" class="${cls}"/>`; };
    return `<svg viewBox="0 0 200 118" class="chart gauge" role="img" aria-label="${U.esc(label)}">${arc(0, 0.6, 'g-ok')}${arc(0.6, 0.8, 'g-warn')}${arc(0.8, 1, 'g-bad')}
      <circle cx="${px}" cy="${py}" r="8" class="g-dot"/><text x="100" y="92" text-anchor="middle" class="g-main">${U.esc(label)}</text><text x="100" y="112" text-anchor="middle" class="g-sub">${U.esc(sub || '')}</text></svg>`;
  };

  /** Cincin skor 0..100 */
  Ch.ring = (v, max, label) => {
    const R = 64, C = 2 * Math.PI * R, f = U.clamp(v / max, 0, 1);
    return `<svg viewBox="0 0 160 160" class="chart ring" role="img" aria-label="Skor ${v}"><circle cx="80" cy="80" r="${R}" class="ring-bg"/>
      <circle cx="80" cy="80" r="${R}" class="ring-fg" stroke-dasharray="${f * C} ${C}" transform="rotate(-90 80 80)"/>
      <text x="80" y="82" text-anchor="middle" class="r-main">${v}<tspan class="r-max">/${max}</tspan></text><text x="80" y="104" text-anchor="middle" class="r-sub">${U.esc(label || '')}</text></svg>`;
  };

  /** Toples tabungan (celengan) dengan isi sesuai persen */
  Ch.jar = (pct, small) => {
    const f = U.clamp(pct, 0, 1), top = 30, bot = 150, h = (bot - top) * f, y = bot - h;
    const coins = f > 0.15 ? `<circle cx="55" cy="${bot - 14}" r="9" class="coin"/><circle cx="76" cy="${bot - 22}" r="9" class="coin"/>${f > 0.4 ? `<circle cx="62" cy="${bot - 38}" r="9" class="coin"/>` : ''}` : '';
    return `<svg viewBox="0 0 130 160" class="jar${small ? ' sm' : ''}" aria-hidden="true">
      <defs><clipPath id="jc${small ? 's' : ''}"><rect x="20" y="${top}" width="90" height="${bot - top}" rx="18"/></clipPath></defs>
      <rect x="38" y="10" width="54" height="16" rx="5" class="jar-lid"/>
      <rect x="20" y="${top}" width="90" height="${bot - top}" rx="18" class="jar-glass"/>
      <g clip-path="url(#jc${small ? 's' : ''})"><rect x="20" y="${y}" width="90" height="${h}" class="jar-fill"/><path d="M20 ${y} q22 -7 45 0 t45 0 v6 h-90z" class="jar-wave"/>${coins}</g>
      ${[0.25, 0.5, 0.75].map(m => `<line x1="98" x2="108" y1="${bot - (bot - top) * m}" y2="${bot - (bot - top) * m}" class="jar-tick"/>`).join('')}</svg>`;
  };

  window.Charts = Ch;
})();
