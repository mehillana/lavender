import { MONTHLY_QUESTS, WORLD_DAYS, getMonthlySuggestions, moonPhaseOn } from '../logic/calendarLogic';
import {
  $,
  $$,
  COL,
  S,
  ac,
  ad,
  bds,
  cln,
  clr,
  ded,
  edy,
  esc,
  evOn,
  fs,
  hhmm,
  inR,
  isT,
  iso,
  mn,
  nid,
  pad,
  pd,
  runtimeCtx,
  save,
  tdy,
  toast,
  up,
  ws,
} from './state';
import { A, DN, LN, MX, TY, cp, dr, fm, has2, ld, nlpR, pre, tk, tt } from './i18nAndNlp';

export const LASTEV: string[] = [];
export const UNDO: Array<Array<() => void>> = [];
let BUSY = 0;

const H0 = () => iso(tdy());
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const iv = (e: { time: string; et?: string }) => [mn(e.time), Math.max(mn(e.time) + 30, e.et ? mn(e.et) : mn(e.time) + 60)];
const clash = (e: { time?: string; start: string; et?: string }) =>
  e.time &&
  S.ev.find(
    (x) =>
      x !== (e as any) &&
      x.time &&
      x.start === e.start &&
      iv(e as any)[0] < iv(x)[1] &&
      iv(x)[0] < iv(e as any)[1]
  );

export function ZZ() {
  return (S.vault = S.vault || { seen: {}, dis: {}, on: 1 });
}

export function vaultSync(): void {
  const V = ZZ();
  S.ev.forEach((e) => {
    V.seen[e.id] = { t: e.title, s: e.start, e: e.end, tm: e.time || '', et: e.et || '', ty: e.type };
  });
  const ks = Object.keys(V.seen);
  if (ks.length > 4000) {
    ks.sort((a, b) => (V.seen[a].s < V.seen[b].s ? -1 : 1))
      .slice(0, ks.length - 4000)
      .forEach((k) => delete V.seen[k]);
  }
}

export function histEvents(a: string, b: string) {
  const L: Array<{ k: string; t: string; tm: string; et: string; ty: string; id: string; gone?: number }> = [];
  const ids = new Set(S.ev.map((e) => e.id));
  for (let d = pd(a), z = pd(b), i = 0; d <= z && i < 800; d = ad(d, 1), i++) {
    const k = iso(d);
    evOn(k).forEach((e) => L.push({ k, t: e.title, tm: e.time || '', et: e.et || '', ty: e.type, id: e.id }));
  }
  Object.entries(ZZ().seen).forEach(([id, v]) => {
    if (!ids.has(id) && v.s >= a && v.s <= b) L.push({ k: v.s, t: v.t, tm: v.tm, et: v.et, ty: v.ty, id, gone: 1 });
  });
  return L;
}

export function pats() {
  const T = tdy();
  const H = histEvents(iso(ad(T, -56)), iso(ad(T, -1)));
  const busy = [...Array(7)].map(() => Array(24).fill(0));
  const foc = [...Array(7)].map(() => Array(24).fill(0));
  H.forEach((x) => {
    if (!x.tm) return;
    const w = pd(x.k).getDay();
    const s = mn(x.tm);
    const z = x.et ? mn(x.et) : s + 60;
    const fc = /focus|concentr/i.test(x.t);
    for (let h = Math.floor(s / 60); h < Math.ceil(z / 60) && h < 24; h++) {
      busy[w][h]++;
      if (fc) foc[w][h]++;
    }
  });
  return { busy, foc, n: H.length };
}

export function gaps9(max = 3) {
  const P = pats();
  const n = new Date();
  const now = Math.ceil((n.getHours() * 60 + n.getMinutes()) / 30) * 30;
  const out: Array<{ k: string; s: number; dur: number; sc: number; foc: boolean }> = [];
  for (let i = 0; i < 7; i++) {
    const d = ad(tdy(), i);
    const k = iso(d);
    const w = d.getDay();
    if (P.n < 6 && (w === 0 || w === 6)) continue;
    let best: { k: string; s: number; dur: number; sc: number; foc: boolean } | null = null;
    fs(k, 60, i ? 0 : now).forEach(([a, z]) => {
      for (let s = Math.ceil(a / 30) * 30; s + 60 <= z; s += 30) {
        const h = Math.floor(s / 60);
        const sc = P.foc[w][h] * 3 + (10 - Math.min(10, P.busy[w][h])) * 0.3 + (h >= 9 && h < 12 ? 1 : 0) - (s >= 1020 ? 1 : 0);
        if (!best || sc > best.sc) best = { k, s, dur: Math.min(90, z - s), sc, foc: P.foc[w][h] > 0 };
      }
    });
    if (best && !ZZ().dis[(best as any).k + '|' + (best as any).s]) out.push(best);
  }
  return out.sort((a, b) => b.sc - a.sc).slice(0, max);
}

export function sugHtml(n = 3): string {
  if (ZZ().on === 0) return '';
  const L = gaps9(n);
  if (!L.length) return '';
  return (
    `<div class="fbk"><p><b>${tt('Focus block suggestions')}</b></p><div class="fbg">` +
    L.map(
      (g, i) =>
        `<div class="fbc" style="--i:${i};--w:${Math.min(100, Math.round((g.dur / 180) * 100))}%"><small>${fm(g.k)}</small><b>${hhmm(g.s)}–${hhmm(
          g.s + g.dur
        )}</b><div class="bar"><i></i></div><small>${tt('{0} min', g.dur)} · ${tt(
          g.foc ? 'You usually focus around this time.' : 'A quiet gap in your week.'
        )}</small><button class="pc" data-sg="${g.k}|${g.s}|${g.dur}">${tt('Add')}</button></div>`
    ).join('') +
    `</div><button class="pc ex" data-sgx="${L.map((g) => g.k + '|' + g.s).join(',')}">${tt('Dismiss')}</button></div>`
  );
}

export function alt9(e: { title: string; start: string; time: string; et?: string }) {
  const dur = e.et && e.time ? mn(e.et) - mn(e.time) : 60;
  const T = tdy();
  const sim: Record<number, number> = {};
  const tkn = tk(A(e.title.toLowerCase()));
  const P = pats();
  const o0 = mn(e.time);
  const out: Array<{ k: string; s: number; sc: number }> = [];
  histEvents(iso(ad(T, -180)), iso(ad(T, -1))).forEach((x) => {
    if (x.tm && tkn.length && has2(x.t, tkn)) {
      const h = Math.floor(mn(x.tm) / 60);
      sim[h] = (sim[h] || 0) + 1;
    }
  });
  for (let i = 0; i < 7; i++) {
    const k = iso(ad(pd(e.start), i));
    const w = pd(k).getDay();
    fs(k, dur, 0).forEach(([a, z]) => {
      const c = new Set([a]);
      for (let s = Math.ceil(a / 30) * 30; s + dur <= z; s += 30) c.add(s);
      c.forEach((s) => {
        if (s + dur > z || (k === e.start && s === o0)) return;
        const h = Math.floor(s / 60);
        out.push({ k, s, sc: (sim[h] || 0) * 3 + (10 - Math.min(10, P.busy[w][h])) * 0.2 - i * 1.5 - Math.abs(s - o0) / 120 });
      });
    });
  }
  return out
    .sort((a, b) => b.sc - a.sc)
    .filter((x, i, a) => a.findIndex((y) => y.k === x.k && y.s === x.s) === i)
    .slice(0, 3)
    .map((x) => ({ k: x.k, t: hhmm(x.s) }));
}

const LD: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
const pp = (t: string) => `<p>${t}</p>`;
const ex = () =>
  (MX[S.lang] || MX.en)
    .slice(0, 4)
    .map((x) => `<span class="pc ex" data-q="${esc(x)}">${esc(x)}</span>`)
    .join(' ');
const rw = (k: string, t: string, ty: string, c: string, id: string, tm?: string, x?: string) =>
  `<div class="qr"${id ? ` data-e="${id}"` : ''}><b>${fm(k)}${tm ? ' · ' + tm : ''}</b><div style="flex:1;min-width:0"><div class="ch ${ty}" style="--c:${c}">${esc(
    t
  )}</div>${x ? `<span class="mu sm">${x}</span>` : ''}</div></div>`;
const er = ([k, e]: [string, any]) => rw(k, e.title, e.type, clr(e), e.id, e.time);
const lst = (h: string, L: string[]) => pp(h) + L.join('');
const lb = (r: { a: string; b: string }) => (r.a === r.b ? ld(pd(r.a), LD) : fm(r.a) + ' – ' + fm(r.b));

const MI: Record<string, RegExp> = {
  conf: /(conflict|overlap|clash|solap|conflit|chevauch|coincid|conflito|重な|衝突)/,
  plan: /(find|suggest|propose|busca|troba|proposa|cherche|trouve|propos|suger|encontr|探す|提案).*(time|temps|hora|moment|slot|franja|creneau|ora\b|tempo|時間|空き)/,
  time: /(what('?s)? the time|what time|time is it|quina hora|quin hora|quelle heure|quina ora|l'?heure|que horas|何時)/,
  day: /(what (day|date)|which day|quin dia|quina data|quel jour|quelle date|que dia|何日|何曜)/,
  moon: /(moon|lluna|lune|\blua\b|月)/,
  bday: /(birthday|bday|anniversar|aniversari|aniversário|cumple|誕生日)/,
  rem: /(remind|notif|recordatori|rappel|alert|avisos|lembrete|リマインダー)/,
  note: /\b(notes?|nota|notas)\b|(メモ)/,
  task: /(task|todo|to-do|tasca|tasque|tache|tarefa|pending|pendent|a fer|タスク)/,
  free: /(free|lliure|libre|liure|livre|available|disponible|busy|ocupat|occupe|空き)/,
  many: /(how many|quants|quantes|combien|quantos|いくつ|何件)/,
  nx: /\bnext\b|(próximo|seguinte|次)/,
};

export function mgo(q: string): string {
  const T = tdy();
  const now = new Date();
  const s = pre(q);
  const n = A(s);
  const r = dr(s);
  const t = tk(n);
  const hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const key = Object.keys(MI).find((k) => !/^(nx)$/.test(k) && MI[k].test(n)) || (r ? 'list' : '');

  if (key === 'conf') {
    const P: Array<[string, any, any]> = [];
    up(60).forEach(([k, e], i, a) => {
      if (!e.time) return;
      const st = mn(e.time);
      const z = Math.max(st + 30, e.et ? mn(e.et) : st + 60);
      a.slice(i + 1).forEach(([k2, e2]) => {
        if (k2 === k && e2.time) {
          const s2 = mn(e2.time);
          const z2 = Math.max(s2 + 30, e2.et ? mn(e2.et) : s2 + 60);
          if (st < z2 && s2 < z) P.push([k, e, e2]);
        }
      });
    });
    return P.length
      ? pp(tt('These events overlap:')) + P.slice(0, 6).map(([k, a, b]) => rw(k, a.title + ' / ' + b.title, 'event', '#e0509a', a.id, a.time)).join('')
      : pp(tt('No conflicts found.'));
  }
  if (key === 'time' && !t.length) return pp(tt('It is {0}.', hm));
  if (key === 'day' && !t.length) {
    return r ? pp(tt('That is {0}.', ld(pd(r.a), { ...LD, year: 'numeric' }))) : pp(tt('Today is {0}.', ld(T, { ...LD, year: 'numeric' })));
  }
  if (key === 'moon') {
    const findM = (nm: string) => {
      for (let i = 0; i < 45; i++) {
        const k = iso(ad(T, i));
        if (moonPhaseOn(k) === nm) return ld(pd(k), LD);
      }
      return '–';
    };
    return pp(tt('Next full moon: {0}. Next new moon: {1}.', findM('Full Moon'), findM('New Moon')));
  }
  if (key === 'bday') {
    let L = bds();
    if (t.length) L = L.filter((x) => has2(x[1], t));
    L = L.slice(0, t.length ? 4 : 6);
    return L.length ? lst(tt('Upcoming birthdays:'), L.map((x) => rw(x[0], x[1], 'celebration', x[2], x[3]))) : pp(tt('No birthdays found.'));
  }
  if (key === 'rem') {
    const L = ded(inR(r || { a: iso(T), b: iso(ad(T, 7)) })).filter(([, e]) => e.rm != null && e.rm !== '');
    return L.length
      ? lst(
          tt('Reminders coming up:'),
          L.map(([k, e]) =>
            rw(
              k,
              e.title,
              e.type,
              clr(e),
              e.id,
              e.time,
              e.time ? tt(({ 0: 'At start', 10: '10 min before', 30: '30 min before', 60: '1 hour before' } as any)[e.rm || '0'] || 'At start') : ''
            )
          )
        )
      : pp(tt('No reminders set. Add one inside an event.'));
  }
  if (key === 'note') {
    let L = S.ev.filter((e) => e.b.some((b) => b.x.trim()));
    if (t.length) L = L.filter((e) => has2(e.title, t) || e.b.some((b) => has2(b.x, t)));
    L.sort((a, b) => (a.start < b.start ? -1 : 1));
    return L.length
      ? lst(
          tt('Notes that match:'),
          L.slice(0, 6).map((e) => rw(e.start, e.title, e.type, clr(e), e.id, e.time, esc((e.b.find((b) => b.x.trim())?.x || '').slice(0, 90))))
        )
      : pp(tt('No notes found.'));
  }
  if (key === 'task') {
    const L = S.ev.filter((e) => e.type === 'task' && !e.done).sort((a, b) => (a.end < b.end ? -1 : 1));
    return L.length ? lst(tt('Open tasks:'), L.slice(0, 8).map((e) => rw(e.end, e.title, 'task', clr(e), e.id, ''))) : pp(tt('All clear, no open tasks.'));
  }
  if (key === 'free') {
    const R = r || { a: iso(T), b: iso(T) };
    const B = evOn(R.a)
      .filter(isT)
      .map((e) => [mn(e.time), Math.max(mn(e.time) + 30, e.et ? mn(e.et) : mn(e.time) + 60)])
      .sort((a, b) => a[0] - b[0]);
    const F: Array<[number, number]> = [];
    let c = 480;
    B.forEach(([a, z]) => {
      if (a - c >= 30) F.push([c, a]);
      c = Math.max(c, z);
    });
    if (1260 - c >= 30) F.push([c, 1260]);
    return pp(tt('Free slots on {0}:', ld(pd(R.a), LD))) + pp(F.length ? F.map((x) => hhmm(x[0]) + '–' + hhmm(x[1])).join(' · ') : '–');
  }
  if (key === 'many') {
    const R = r || { a: iso(T), b: iso(ad(T, 30)) };
    return pp(tt('You have {0} items.', ded(inR(R)).length) + ' (' + lb(R) + ')');
  }
  if (r) {
    const L = ded(inR(r));
    return L.length ? lst(tt('Here is what you have for {0}:', lb(r)), L.map(er)) : pp(tt('Nothing planned for {0}.', lb(r)));
  }
  if (t.length) {
    const L = S.ev.filter((e) => has2(e.title + ' ' + (e.loc || ''), t)).sort((a, b) => (a.start < b.start ? -1 : 1));
    if (L.length) return lst(tt('Here is what you have for {0}:', esc(t.join(' '))), L.slice(0, 8).map((e) => rw(e.start, e.title, e.type, clr(e), e.id, e.time)));
  }
  return pp(tt('I did not catch that. Try one of these:')) + ex();
}

const need = <T,>(o: T | undefined, q?: string): T => {
  if (!o) throw Error(tt('I could not find "{0}".', q || ''));
  return o;
};

const qd = (n: number) => iso(ad(new Date(), n));
const nxM = () => {
  const d = new Date();
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return iso(d);
};

export const MB: any = {
  m: 'create',
  ty: 'event',
  nm: '',
  d: '',
  dp: '',
  n: 1,
  t: '',
  ln: 60,
  rp: '',
  cl: '',
  co: '',
  q: '',
  f: { ty: '', w: 'any', dp: '' },
  ac: 'ty',
  v: 'event',
  as: 'sum:today',
};

const mbR0 = (f: { w: string; dp: string }): [string, string] => {
  const T = H0();
  const w = f.w;
  if (w === 'today') return [T, T];
  if (w === 'tomorrow') return [qd(1), qd(1)];
  if (w === 'week' || w === 'next') {
    const a = qd(-((new Date().getDay() + 6) % 7) + (w === 'next' ? 7 : 0));
    return [a, iso(ad(pd(a), 6))];
  }
  if (w === 'past') return ['', qd(-1)];
  if (w === 'pick' && f.dp) return [f.dp, f.dp];
  return ['', ''];
};

const mbF = (f: { ty: string; w: string; dp: string }, q: string) => {
  const [a, b] = mbR0(f);
  const Q = (q || '').toLowerCase();
  return (e: any) => (!f.ty || e.type === f.ty) && (!Q || (e.title || '').toLowerCase().includes(Q)) && (!a || e.end >= a) && (!b || e.start <= b);
};
const mbEt = (t: string, l: number) => (t ? hhmm(Math.min(1439, mn(t) + (+l || 60))) : '');

export const TOOLS: Record<string, { risky?: number; run: (a: any) => any }> = {
  err: {
    run: (a) => {
      throw Error(a.msg);
    },
  },
  read: {
    run: (a) => ({ html: mgo(a.q) }),
  },
  sum: {
    run: (a) => {
      const w = /week|setmana|semaine|semana|周|週/i.test(a.q);
      const off = /tomorrow|dem[àa]\b|demain|amanh|mañana|明天|明日/i.test(a.q) ? 1 : 0;
      const n = w ? 7 : 1;
      const d0 = ad(new Date(), w ? 0 : off);
      let h = '';
      let tot = 0;
      let best: [string, number] | null = null;
      const fl: Array<[string, string]> = [];
      for (let i = 0; i < n; i++) {
        const k = iso(ad(d0, i));
        const L = evOn(k);
        const tm = L.filter((e) => e.time)
          .map((e) => [mn(e.time), e.et ? mn(e.et) : mn(e.time) + 60])
          .sort((x, y) => x[0] - y[0]);
        const ldMin = tm.reduce((sumM, x) => sumM + Math.max(0, x[1] - x[0]), 0);
        tot += L.length;
        if (L.length && (!best || L.length > best[1])) best = [k, L.length];
        if (L.length >= 5 || ldMin >= 360) fl.push(['Overloaded day', k]);
        if (tm.some((x, j) => j > 0 && x[0] - tm[j - 1][1] < 15)) fl.push(['No breaks between events', k]);
        const pct = Math.min(100, Math.round(Math.max(L.length * 18, (ldMin / 480) * 100)));
        h += `<div class="ys-d" style="--i:${i}"><b>${fm(k)}</b><span>${
          L.length ? L.slice(0, 3).map((e) => esc(e.title)).join(' · ') + (L.length > 3 ? ' +' + (L.length - 3) : '') : '—'
        }</span><div class="ys-bar"><i style="--w:${pct}%"></i></div></div>`;
      }
      return {
        html: `<div class="ysum"><h4>${tt(w ? 'Your week' : 'Your day')}</h4>${tot ? h : `<p class="mu">${tt('Nothing planned. Enjoy the space.')}</p>`}${
          fl.length ? `<div class="ys-f">${fl.map(([t, k]) => `<span class="pc">${tt(t)} · ${fm(k)}</span>`).join('')}</div>` : ''
        }${w && best ? `<small>${tt('Busiest: {0}', fm(best[0]))}</small>` : ''}</div>`,
      };
    },
  },
  'ev.make': {
    run: (a) => {
      S.f.smart = 1;
      const e: any = {
        id: nid(),
        title: a.title,
        type: a.type,
        cal: a.cal || ac().id,
        start: a.start,
        end: a.end || a.start,
        time: a.time || '',
        et: a.et || '',
        rep: a.rep || '',
        b: [],
        done: 0,
      };
      if (a.col) e.col = a.col;
      S.ev.push(e);
      const o = clash(e);
      const r: any = {
        msg:
          tt('Created {0} · {1}', esc(e.title), fm(e.start) + (e.time ? ' ' + e.time : '')) +
          (o ? ' — ' + tt('Heads up: overlaps with {0}.', esc(o.title)) : ''),
        hl: [e.id],
        date: e.start,
        time: e.time,
        undo: () => {
          S.ev = S.ev.filter((x) => x !== e);
        },
      };
      if (o) {
        r.alts = alt9(e);
        r.altId = e.id;
      }
      return r;
    },
  },
  'ev.move': {
    run: (a) => {
      const e = need(S.ev.find((x) => x.id === a.id), a.q);
      const o = cln({ start: e.start, end: e.end, time: e.time, et: e.et });
      const dur = e.et && e.time ? mn(e.et) - mn(e.time) : 60;
      if (a.start) {
        const d = Math.round((pd(a.start).getTime() - pd(e.start).getTime()) / 864e5);
        e.start = a.start;
        e.end = iso(ad(pd(e.end), d));
      }
      if (a.time) {
        e.time = a.time;
        e.et = hhmm(Math.min(1439, mn(a.time) + dur));
      }
      if (a.dm) {
        const m = Math.max(0, Math.min(1439, mn(e.time || '09:00') + a.dm));
        e.time = hhmm(m);
        e.et = hhmm(Math.min(1439, m + dur));
      }
      return {
        msg: tt('Moved {0} to {1}', esc(e.title), fm(e.start) + (e.time ? ' ' + e.time : '')),
        hl: [e.id],
        date: e.start,
        time: e.time,
        undo: () => Object.assign(e, o),
      };
    },
  },
  'ev.block': {
    run: (a) => {
      const e: any = {
        id: nid(),
        title: a.title || tt('Focus'),
        type: 'other',
        cal: ac().id,
        start: a.k,
        end: a.k,
        time: hhmm(a.s),
        et: hhmm(a.s + a.dur),
        rep: '',
        b: [],
        done: 0,
      };
      S.ev.push(e);
      S.f.smart = 1;
      return {
        msg: tt('Booked {0} · {1}', esc(e.title), fm(a.k) + ' ' + e.time),
        hl: [e.id],
        date: a.k,
        time: e.time,
        undo: () => {
          S.ev = S.ev.filter((x) => x !== e);
        },
      };
    },
  },
  'ev.bulk': {
    run: (a) => {
      const L = S.ev.filter(mbF(a.f, a.q));
      const old = L.map((e) => cln(e));
      const k = a.k;
      const N = +a.v || 0;
      if (!L.length) return { err: tt('No matches') };
      if (k === 'rm') {
        S.ev = S.ev.filter((e) => !L.includes(e));
        return {
          msg: tt('Deleted {0}', L.length),
          undo: () => {
            S.ev.push(...old);
          },
        };
      }
      if (k === 'dup') {
        const C = L.map((e) => {
          const c = cln(e);
          c.id = nid();
          c.start = iso(ad(pd(e.start), N));
          c.end = iso(ad(pd(e.end), N));
          return c;
        });
        S.ev.push(...C);
        return {
          msg: tt('Changed {0} items', C.length),
          hl: C.map((e) => e.id),
          undo: () => {
            S.ev = S.ev.filter((e) => !C.includes(e));
          },
        };
      }
      L.forEach((e) => {
        if (k === 'ty') e.type = a.v;
        else if (k === 'cl') e.cal = a.v;
        else if (k === 'co') {
          if (a.v) e.col = a.v;
          else delete e.col;
        } else if (k === 'st') e.star = e.star ? 0 : 1;
        else if (k === 'dn') e.done = 1;
        else if (k === 'tm') {
          e.time = a.v;
          e.et = mbEt(a.v, 60);
        } else if (k === 'dur') e.et = mbEt(e.time, N);
        else if (k === 'dy') {
          e.start = iso(ad(pd(e.start), N));
          e.end = iso(ad(pd(e.end), N));
        }
      });
      return {
        msg: tt('Changed {0} items', L.length),
        hl: L.map((e) => e.id),
        undo: () => {
          L.forEach((e, i) => {
            Object.keys(e).forEach((key) => delete (e as any)[key]);
            Object.assign(e, old[i]);
          });
        },
      };
    },
  },
  'dy.set': {
    run: (a) => {
      const k = a.date || H0();
      const had = S.dy[k];
      const o = had && cln(had);
      const d = edy(k);
      if (a.m != null) d.m = a.m;
      if (a.w) d.w = Math.max(0, (d.w || 0) + a.w);
      if (a.s) d.s = a.s;
      if (a.x) d.x = (d.x ? d.x + '\n' : '') + a.x;
      return {
        msg: tt('Diary updated · {0}', fm(k)),
        undo: () => {
          if (o) S.dy[k] = o;
          else delete S.dy[k];
        },
      };
    },
  },
};

const ICON: Record<string, string> = {
  'ev.make': '+',
  'ev.move': '→',
  'ev.bulk': '✦',
  'ev.block': '+',
  'dy.set': '•',
  err: '!',
};

async function live(r: any): Promise<void> {
  if (r.date) runtimeCtx.cur = pd(r.date);
  runtimeCtx.afterFn();
  await sleep(60);
  (r.hl || []).forEach((id: string) => $$('#view [data-e="' + id + '"]').forEach((x) => x.classList.add('hl')));
  const sc = $('#sc');
  if (sc && r.time) sc.scrollTop = Math.max(0, (mn(r.time) / 60) * 46 - 80);
  await sleep(420);
}

export async function execSteps(steps: Array<{ tool: string; args: any }>) {
  BUSY = 1;
  const out: Array<[any, any]> = [];
  const un: Array<() => void> = [];
  for (const s of steps) {
    let r: any;
    try {
      r = TOOLS[s.tool].run(s.args || {});
    } catch (e: any) {
      r = { err: e.message };
    }
    if (r.undo) un.push(r.undo);
    if (r.hl) {
      const next = r.hl.concat(LASTEV).slice(0, 5);
      LASTEV.splice(0, LASTEV.length, ...next);
    }
    out.push([s, r]);
    if (!r.err && !r.html) await live(r);
  }
  if (un.length) UNDO.push(un);
  BUSY = 0;
  return out;
}

const rows = (o: Array<[any, any]>) =>
  o
    .map(
      ([s, r]) =>
        (r.html
          ? r.html
          : `<div class="act"><i>${r.err ? '!' : ICON[s.tool] || '✓'}</i><span>${r.err ? esc(r.err) : r.msg}</span></div>`) +
        (r.alts && r.alts.length
          ? `<div class="act"><i>•</i><span>${tt('Better slots:')} ${r.alts
              .map((a: any) => `<button class="pc" data-alt="${r.altId}|${a.k}|${a.t}">${fm(a.k)} ${a.t}</button>`)
              .join('')}</span></div>`
          : '')
    )
    .join('');

export function msPush(u: number, h: string): void {
  const ms = $('#ms');
  if (!ms) return;
  ms.classList.remove('start');
  const d = document.createElement('div');
  d.className = 'msm ' + (u ? 'u' : 'b');
  d.innerHTML = h;
  const l = $('#msl');
  if (l) {
    l.append(d);
    l.scrollTop = 1e9;
  }
  S.ms.hist.push({ u, h: h.replace(/<button[^>]*data-ms[^>]*>.*?<\/button>/g, '') });
  S.ms.hist = S.ms.hist.slice(-40);
  save();
}

export async function msRun(pl: { steps: Array<{ tool: string; args: any }>; trunc?: number }): Promise<void> {
  if (BUSY) return;
  const o = await execSteps(pl.steps);
  msPush(0, rows(o) + (o.some((x) => x[1].undo) ? `<button class="pc" data-msu>${tt('Undo')}</button>` : ''));
}

export function undoN(n: number): void {
  for (let i = 0; i < n; i++) {
    const u = UNDO.pop();
    if (u) u.reverse().forEach((f) => f());
  }
  runtimeCtx.afterFn();
  runtimeCtx.rpFn();
  msPush(0, '<p>' + tt('Undone.') + '</p>');
}

export async function sgAdd(el: HTMLElement): Promise<void> {
  const [k, s, d] = (el.dataset.sg || '').split('|');
  await msRun({ steps: [{ tool: 'ev.block', args: { k, s: +s, dur: +d } }], trunc: 0 });
  if ($('#tw')?.classList.contains('open')) runtimeCtx.twrFn();
  vaultTick();
}

export function sgDismiss(el: HTMLElement): void {
  const V = ZZ();
  (el.dataset.sgx || '').split(',').forEach((x) => {
    if (x) V.dis[x] = 1;
  });
  save();
  const b = el.closest('.fbk') || el.closest('.msm');
  if (b) b.remove();
  if ($('#tw')?.classList.contains('open')) runtimeCtx.twrFn();
  vaultTick();
}

export function vaultTick(): void {
  vaultSync();
  const b = $('#tabs [data-p="ms"]');
  if (b) b.classList.toggle('sg', ZZ().on !== 0 && gaps9(1).length > 0);
}

const MBA: Record<string, string> = {
  ty: 'Set type',
  dy: 'Move days',
  dup: 'Duplicate',
  cl: 'Person',
  co: 'Colour',
  tm: 'Set time',
  dur: 'Set length',
  st: 'Star',
  dn: 'Mark as done',
  rm: 'Delete',
};

const MBC: Array<[string, string]> = [
  ['', 'Default'],
  ['#8b6bf0', 'Violet'],
  ['#e57ba8', 'Rose'],
  ['#3fb3a6', 'Teal'],
  ['#f2a05a', 'Amber'],
  ['#6b9bf2', 'Sky'],
  ['#6dbb72', 'Green'],
  ['#d64545', 'Red'],
  ['#2f2f3a', 'Ink'],
];

const mbTm = (): Array<[string, string]> => {
  const o: Array<[string, string]> = [['', tt('No time')]];
  for (let m = 0; m < 1440; m += 30) {
    const t = hhmm(m);
    o.push([t, S.h12 ? (+t.slice(0, 2) % 12 || 12) + ':' + t.slice(3) + (+t.slice(0, 2) < 12 ? 'am' : 'pm') : t]);
  }
  return o;
};

const mbLn: Array<[number, string]> = [
  [30, '30 min'],
  [60, '1 h'],
  [90, '1.5 h'],
  [120, '2 h'],
  [180, '3 h'],
  [240, '4 h'],
];
const mbDy = (): Array<[number, string]> =>
  [1, 2, 3, 4, 5, 6, 7, 14].map((n) => [n, n === 1 ? tt('1 day') : n === 7 ? tt('1 week') : n === 14 ? tt('2 weeks') : tt('{0} days', n)]);
const mbTy = (): Array<[string, string]> => Object.keys(TY).map((t) => [t, TY[t]]);
const mbPer = (): Array<[string, string]> => S.cals.map((c) => [c.id, esc(c.name)]);

const mbSel = (k: string, o: Array<[string | number, string]>, curVal: string | number, l: string) =>
  `<label class="mb-f"><small>${tt(l)}</small><select class="mb-s" data-s="${k}">${o
    .map((x) => `<option value="${esc(x[0])}"${String(x[0]) === String(curVal) ? ' selected' : ''}>${x[1]}</option>`)
    .join('')}</select></label>`;

const mbDt = (k: string, v: string) =>
  `<label class="mb-f"><small>&nbsp;</small><input type="date" class="mb-s" data-s="${k}" value="${v || ''}"></label>`;

const mbTx = (k: string, v: string, l: string) =>
  `<label class="mb-f mb-fn"><small>${tt(l)}</small><input class="mb-n" ${
    k === 'nm' ? 'id="mbn" ' : ''
  }data-i="${k}" placeholder="${tt(k === 'nm' ? 'Event title' : 'Name contains')}" value="${esc(v)}" maxlength="80" autocomplete="off"></label>`;

const mbS0 = () => (MB.d === 'pick' ? MB.dp || H0() : MB.d || H0());
const mbEv = () => {
  const s0 = mbS0();
  return {
    id: '~',
    title: MB.nm,
    type: MB.ty,
    cal: MB.cl || ac().id,
    start: s0,
    end: iso(ad(pd(s0), MB.n - 1)),
    time: MB.t,
    et: mbEt(MB.t, MB.ln),
    rep: MB.rp,
    col: MB.co,
  };
};

export function mbU(): void {
  const p = $('#mbp');
  const l = $('#mbl');
  const g = $<HTMLButtonElement>('#mbg');
  if (!p || !l) return;
  let h = '';
  let ls = '';
  let ok = true;
  if (MB.m === 'create') {
    const v = mbEv();
    const c = MB.nm.trim() && clash(v);
    ok = Boolean(MB.nm.trim());
    const chipColor = v.col || S.cals.find((x) => x.id === v.cal)?.color || ac().color;
    const summaryText =
      `${tt('Create')} · ${TY[v.type]} · “${esc(MB.nm) || '…'}” · ${fm(v.start)}${MB.n > 1 ? ' → ' + fm(v.end) : ''}${
        v.time ? ' · ' + v.time + '–' + v.et : ''
      }${v.rep ? ' · ↻' : ''}` + (c ? `<br><span class="wn">${tt('Heads up: overlaps with {0}.', esc(c.title))}</span>` : '');
    const liveChip = `<div class="mb-pv-chip"><div class="ch ${v.type}" style="--c:${chipColor}">${
      v.time ? `<small>${v.time}</small>` : ''
    }${esc(MB.nm) || tt('Event title')}</div></div>`;
    h = `<div class="mb-pv-txt">${summaryText}</div>${liveChip}`;
  } else if (MB.m === 'change') {
    const L = S.ev.filter(mbF(MB.f, MB.q));
    ok = L.length > 0;
    h = `<div class="mb-pv-txt">${tt('Matches: {0}', L.length)} → ${tt(MBA[MB.ac])}</div>`;
    ls =
      L.slice(0, 8)
        .map((e) => `<span>${esc(e.title)} · ${fm(e.start)}</span>`)
        .join('') + (L.length > 8 ? `<span>+${L.length - 8}</span>` : '');
  }
  p.innerHTML = h;
  l.innerHTML = ls;
  if (g) g.disabled = !ok;
}

export function mbR(): void {
  const el = $('#ms');
  if (!el) return;
  el.classList.remove('start');
  el.classList.add('mbar');
  const M = MB.m;
  const T0 = H0();
  let b = mbSel(
    'm',
    [
      ['create', tt('Create')],
      ['change', tt('Change')],
      ['ask', tt('Ask')],
    ],
    M,
    'Mode'
  );
  if (M === 'create') {
    const dd: Array<[string, string]> = [...new Map([[T0, tt('Today')], [qd(1), tt('Tomorrow')], [nxM(), tt('Next Monday')], ['pick', tt('Pick date…')]])];
    b +=
      mbSel('ty', mbTy(), MB.ty, 'Type') +
      mbTx('nm', MB.nm, 'Name') +
      mbSel('d', dd, MB.d || T0, 'Day') +
      (MB.d === 'pick' ? mbDt('dp', MB.dp || T0) : '') +
      mbSel('n', mbDy(), MB.n, 'Days') +
      mbSel('t', mbTm(), MB.t, 'Time') +
      (MB.t ? mbSel('ln', mbLn.map(([v, l]) => [v, tt(l)]), MB.ln, 'Length') : '') +
      mbSel(
        'rp',
        [
          ['', tt('Never')],
          ['d', tt('Daily')],
          ['w', tt('Weekly')],
          ['m', tt('Monthly')],
          ['y', tt('Yearly')],
        ],
        MB.rp,
        'Repeat'
      ) +
      (S.cals.length > 1 ? mbSel('cl', mbPer(), MB.cl || ac().id, 'Person') : '') +
      mbSel(
        'co',
        MBC.map((x) => [x[0], tt(x[1])]),
        MB.co,
        'Colour'
      );
  } else if (M === 'change') {
    const f = MB.f;
    const A_act = MB.ac;
    b +=
      mbSel('ft', [['', tt('All')], ...mbTy()], f.ty, 'Which items') +
      mbSel(
        'fw',
        [
          ['any', tt('Any day')],
          ['today', tt('Today')],
          ['tomorrow', tt('Tomorrow')],
          ['week', tt('This week')],
          ['next', tt('Next week')],
          ['past', tt('Past')],
          ['pick', tt('Pick date…')],
        ],
        f.w,
        'When'
      ) +
      (f.w === 'pick' ? mbDt('fdp', f.dp) : '') +
      mbTx('q', MB.q, 'Name contains') +
      mbSel(
        'ac',
        Object.keys(MBA).map((k) => [k, tt(MBA[k])]),
        A_act,
        'Then'
      ) +
      (A_act === 'ty'
        ? mbSel('v', mbTy(), MB.v, 'Type')
        : A_act === 'cl'
        ? mbSel('v', mbPer(), MB.v || ac().id, 'Person')
        : A_act === 'co'
        ? mbSel(
            'v',
            MBC.map((x) => [x[0], tt(x[1])]),
            MB.v,
            'Colour'
          )
        : A_act === 'tm'
        ? mbSel('v', mbTm(), MB.v, 'Time')
        : A_act === 'dur'
        ? mbSel('v', mbLn.map(([v, l]) => [v, tt(l)]), MB.v, 'Length')
        : A_act === 'dy'
        ? mbSel(
            'v',
            [-30, -7, -3, -2, -1, 1, 2, 3, 7, 14, 30].map((n) => [n, tt('{0} d', (n > 0 ? '+' : '') + n)]),
            MB.v,
            'Move days'
          )
        : A_act === 'dup'
        ? mbSel(
            'v',
            [1, 7, 14, 30].map((n) => [n, tt('{0} d', '+' + n)]),
            MB.v,
            'Duplicate'
          )
        : '');
  } else {
    b += mbSel(
      'as',
      [
        ['sum:today', tt('Today')],
        ['sum:tomorrow', tt('Tomorrow')],
        ['sum:week', tt('This week')],
        ['rd:When am I free today?', tt('Free slots')],
        ['rd:Which events overlap?', tt('Conflicts')],
        ['rd:When are the next birthdays?', tt('Birthdays')],
        ['rd:What moon phase is coming?', tt('Moon phases')],
      ],
      MB.as,
      'Ask'
    );
  }

  const quickBar = `<div class="ms-qbar"><span>${tt('Quick actions')}</span>${[
    ['sum:today', tt('Today')],
    ['sum:week', tt('This week')],
    ['rd:When am I free today?', tt('Free slots')],
    ['rd:Which events overlap?', tt('Conflicts')],
    ['rd:When are the next birthdays?', tt('Birthdays')],
    ['rd:What moon phase is coming?', tt('Moon phases')],
  ]
    .map(([cmd, label]) => `<button type="button" class="ms-qbtn" data-msq="${esc(cmd)}">${esc(label)}</button>`)
    .join('')}</div>`;

  const pr = S.mbp.length
    ? `<div class="mb-ls"><span style="background:none;padding:0">${tt('Saved bars')}</span>${S.mbp
        .map((p, i) => `<span class="mb-pr"><button class="mb-pb" data-mb="pl:${i}">${esc(p.n)}</button><u data-mb="pd:${i}">×</u></span>`)
        .join('')}</div>`
    : '';
  el.innerHTML = `<div class="mbh"><b>${tt('Assistant')}</b><span>${tt('Pick it. Watch it move.')}</span><i style="flex:1"></i><button class="ib" data-mb="un">${tt(
    'Undo'
  )}</button></div><div class="mb-bar">${b}<button class="mb-go" id="mbg" data-mb="go">${tt(
    M === 'create' ? 'Create' : M === 'change' ? 'Apply' : 'Ask'
  )}</button>${M === 'ask' ? '' : `<button class="ib mb-st" data-mb="st" title="${tt('Save preset')}">★</button>`}</div>${quickBar}<div class="mb-pv" id="mbp"></div><div class="mb-ls" id="mbl"></div>${pr}<div id="msl"></div><div id="mbs">${sugHtml(
    3
  )}</div>`;

  const histEl = $('#msl');
  if (histEl) {
    S.ms.hist.slice(-10).forEach((m) => {
      const d = document.createElement('div');
      d.className = 'msm ' + (m.u ? 'u' : 'b');
      d.innerHTML = m.h;
      histEl.append(d);
    });
    histEl.scrollTop = 1e9;
  }
  mbU();
}

export function mbGo(): void {
  const g = $<HTMLButtonElement>('#mbg');
  if (g && g.disabled) return;
  if (MB.m === 'create') {
    const v = mbEv();
    msRun({ steps: [{ tool: 'ev.make', args: { ...v, title: v.title.trim() } }] });
    MB.nm = '';
    const i = $<HTMLInputElement>('#mbn');
    if (i) i.value = '';
    mbU();
  } else if (MB.m === 'change') {
    msRun({ steps: [{ tool: 'ev.bulk', args: { f: { ...MB.f }, q: MB.q, k: MB.ac, v: MB.v } }] });
  } else {
    const [a, q] = MB.as.split(/:(.+)/);
    msRun({ steps: [{ tool: a === 'sum' ? 'sum' : 'read', args: { q } }] });
  }
}

export const MBS: Record<string, (v: string) => void> = {
  m: (v) => (MB.m = v),
  ty: (v) => (MB.ty = v),
  d: (v) => (MB.d = v === H0() ? '' : v),
  dp: (v) => (MB.dp = v),
  n: (v) => (MB.n = +v),
  t: (v) => (MB.t = v),
  ln: (v) => (MB.ln = +v),
  rp: (v) => (MB.rp = v),
  cl: (v) => (MB.cl = v),
  co: (v) => (MB.co = v),
  ft: (v) => (MB.f.ty = v),
  fw: (v) => (MB.f.w = v),
  fdp: (v) => (MB.f.dp = v),
  v: (v) => (MB.v = v),
  as: (v) => (MB.as = v),
  ac: (v) => {
    MB.ac = v;
    MB.v = ({ ty: 'event', dy: '1', dur: '60', dup: '7' } as Record<string, string>)[v] || '';
  },
};

export const LXP: Array<[string, () => Record<string, any>]> = [
  [
    'A task for Friday',
    () => ({
      m: 'create',
      ty: 'task',
      nm: tt('Send the report'),
      d: (() => {
        const d = new Date();
        d.setDate(d.getDate() + ((12 - d.getDay()) % 7 || 7));
        return iso(d);
      })(),
    }),
  ],
  ['A week-long event', () => ({ m: 'create', ty: 'event', nm: tt('Trip'), n: 7 })],
  ['Move this week by one day', () => ({ m: 'change', f: { ty: '', w: 'week', dp: '' }, ac: 'dy', v: '1' })],
  ['Colour all celebrations', () => ({ m: 'change', f: { ty: 'celebration', w: 'any', dp: '' }, ac: 'co', v: '#e57ba8' })],
];

export const lxEx = (): void => {
  const x = $('#lxx');
  if (x) x.innerHTML = LXP.map((p, i) => `<button class="lxg" data-lxp="${i}">${tt(p[0])}</button>`).join('');

  const langStrip = $('#lxl-langs');
  if (langStrip) {
    langStrip.innerHTML = LN.map(
      ([code, label]) => `<button type="button" class="lxl-btn${S.lang === code ? ' on' : ''}" data-lxl="${code}">${esc(label)}</button>`
    ).join('');
  }

  const now = tdy();
  const y = now.getFullYear();
  const mIdx = now.getMonth();
  const mNum = mIdx + 1;
  const monthLabel = cp(ld(now, { month: 'long' }));

  const wdPrev = $('#lx-wd-prev');
  if (wdPrev) {
    const monthDays = WORLD_DAYS.filter((w) => w.month === mNum);
    const moons: Array<{ name: string; date: string }> = [];
    for (let i = 0; i < 32 && moons.length < 3; i++) {
      const k = iso(ad(now, i));
      const ph = moonPhaseOn(k);
      if (ph) moons.push({ name: ph, date: fm(k, { day: 'numeric', month: 'short' }) });
    }
    wdPrev.innerHTML =
      `<span class="lx-live-sub">${tt('World Days')} · ${esc(monthLabel)}</span>` +
      `<h3 style="margin:0">${tt('Discover international observances, equinoxes & moon phases')}</h3>` +
      `<div class="lx-wd-list">${monthDays
        .slice(0, 4)
        .map((w) => {
          const dStr = fm(`${y}-${pad(w.month)}-${pad(w.day)}`, { day: 'numeric', month: 'short' });
          return `<div class="lx-wd-row"><span><b>${tt(w.name)}</b></span><small>${esc(dStr)}</small></div>`;
        })
        .join('')}</div>` +
      `<div class="lx-moon-row">${moons.map((mnItem) => `<span class="lx-moon-chip">${tt(mnItem.name)} · ${esc(mnItem.date)}</span>`).join('')}</div>`;
  }

  const mqPrev = $('#lx-mq-prev');
  if (mqPrev) {
    const pack = MONTHLY_QUESTS[mIdx] || MONTHLY_QUESTS[0];
    const sugs = getMonthlySuggestions(mIdx).slice(0, 3);
    mqPrev.innerHTML =
      `<span class="lx-live-sub">${tt('Monthly quests')} · ${esc(monthLabel)}</span>` +
      `<h3 style="margin:0">${tt('Monthly theme: {0}', tt(pack.theme))}</h3>` +
      `<div class="lx-sug-list">${sugs
        .map(
          (sg, idx) =>
            `<div class="lx-sug-row"><div><b>${tt(sg.title)}</b><span>${tt(sg.tag)} · ${tt(sg.note)}</span></div><button type="button" class="lx-sug-btn" data-lxsug="${idx}">+ ${tt(
              'Add to calendar'
            )}</button></div>`
        )
        .join('')}</div>`;
  }
};

export const MSM = {
  'yakisoba-1': {
    d: 'The one engine behind the bar.',
    plan: async (t: string) =>
      /(summary|summaris|summariz|recap|overview|resum|résum|总结|摘要|resumo|まとめ)/i.test(t)
        ? { steps: [{ tool: 'sum', args: { q: t } }], trunc: 0, risky: false }
        : { steps: [{ tool: 'read', args: { q: t } }], trunc: 0, risky: false },
  },
};
