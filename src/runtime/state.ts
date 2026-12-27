import { addDays, isoWeek, pad2, parseIsoDate, toIsoDate, weekStart } from '../logic/calendarLogic';

/** Idioma inicial: el primer idioma del navegador que Lavender sap parlar; si no, anglès. */
function idiomaNavegador(): 'en' | 'ca' | 'fr' | 'oc' | 'zh' | 'pt' | 'ja' {
  const suportats = ['ca', 'en', 'fr', 'oc', 'zh', 'pt', 'ja'] as const;
  const llista = typeof navigator !== 'undefined' ? navigator.languages?.length ? navigator.languages : [navigator.language] : [];
  for (const l of llista) {
    const codi = (l || '').toLowerCase().split('-')[0];
    const trobat = suportats.find((s) => s === codi);
    if (trobat) return trobat;
  }
  return 'ca';
}

/** Nom del calendari per defecte en l'idioma inicial. */
const NOM_JO: Record<string, string> = { ca: 'Jo', en: 'Me', fr: 'Moi', oc: 'Ieu', pt: 'Eu', ja: '私', zh: '我' };
const nomJo = (): string => NOM_JO[idiomaNavegador()] || 'Me';

export interface NoteBlock {
  t: 'h' | 'p' | 'c' | 'r' | string;
  x: string;
  d: number;
}

export interface CalItem {
  id: string;
  name: string;
  color: string;
  on: number;
}

export interface CalEvent {
  id: string;
  title: string;
  type: 'event' | 'celebration' | 'task' | 'other';
  cal: string;
  start: string;
  end: string;
  time: string;
  et: string;
  rep: string;
  rm?: string;
  loc?: string;
  col?: string;
  star?: number;
  done: number;
  b: NoteBlock[];
}

export interface DiaryEntry {
  m: number;
  e: number;
  s: string | number;
  w: number;
  x: string;
  g: string;
  p: string[];
}

export interface HabitItem {
  id: string;
  n: string;
  g: number;
  d: Record<string, number>;
}

export interface LavenderState {
  cals: CalItem[];
  ev: CalEvent[];
  ty: Record<string, number>;
  q: Record<string, number>;
  mq: Record<string, number>;
  f: { v: Record<string, number>; smart?: number; sp?: number };
  pts: number;
  en: number;
  tr: number;
  ac: string;
  sp: number;
  mo: number;
  wd: number;
  bg: string;
  bgv?: number;
  font?: 'simple' | 'cubed';
  lang: 'en' | 'ca' | 'fr' | 'oc' | 'zh' | 'pt' | 'ja';
  sf?: number;
  h12?: number;
  nt?: number;
  pf: { n: string; c: string; m: string };
  fo: Record<string, number>;
  dy: Record<string, DiaryEntry>;
  hb: HabitItem[];
  fc: Record<string, number>;
  cu?: { ac: string; bg: string; dark: number };
  vault: { seen: Record<string, any>; dis: Record<string, number>; on: number };
  ms: { open: number; model: string; hist: Array<{ u: number; h: string }>; y1?: number };
  mbp: Array<{ n: string; c: Record<string, any> }>;
}

export const K = 'lavender:v1';
export const COL = ['#8b6bf0', '#e57ba8', '#3fb3a6', '#f2a05a', '#6b9bf2', '#6dbb72'];
export const PAL = COL.concat(['#e0709a', '#4e8df0', '#17a398', '#d9a21f', '#7a4dff', '#e0503a']);

export const TH: Array<[string, string, string]> = [
  ['yakisoba', 'Yakisoba', 'linear-gradient(135deg,#0d0a1f,#ff6f9c 60%,#8f7bff)'],
  ['ginger', 'Ginger', 'linear-gradient(135deg,#fff1de,#ff6f91 60%,#a66cff)'],
  ['chaufa', 'Chaufa', 'linear-gradient(135deg,#0a0812,#ff7a45 70%,#c04bff)'],
  ['lavender', 'Lavender', 'linear-gradient(135deg,#f1e9ff,#d9c8ff)'],
  ['dawn', 'Dawn', 'linear-gradient(135deg,#ffe3e3,#ffd0b8)'],
  ['ocean', 'Ocean', 'linear-gradient(135deg,#dcecff,#a8e0f0)'],
  ['mist', 'Mist', 'linear-gradient(135deg,#e1efe6,#c4e3c8)'],
  ['night', 'Night', 'linear-gradient(135deg,#2c1a63,#14102f)'],
  ['maple', 'Maple', 'linear-gradient(135deg,#ffe0cc,#efb05a)'],
  ['harvest', 'Harvest', 'linear-gradient(135deg,#f3e6c2,#c98f2c)'],
  ['frost', 'Frost', 'linear-gradient(135deg,#e1eef8,#8cbfe6)'],
  ['embers', 'Embers', 'linear-gradient(135deg,#3d1a12,#ff7a45)'],
  ['pine', 'Pine', 'linear-gradient(135deg,#163a30,#5fd0a0)'],
  ['rain', 'Rain', 'linear-gradient(135deg,#1a2a3c,#7ab8e6)'],
  ['sakura', 'Sakura', 'linear-gradient(135deg,#ffe3ec,#f49ab8)'],
  ['meadow', 'Meadow', 'linear-gradient(135deg,#e6f4cf,#9acd4a)'],
  ['citrus', 'Citrus', 'linear-gradient(135deg,#fff0b8,#f7c534)'],
  ['lagoon', 'Lagoon', 'linear-gradient(135deg,#d2f3ef,#3fcbc2)'],
  ['dusk', 'Dusk', 'linear-gradient(135deg,#3a1a44,#ff8f6b)'],
  ['snow', 'Snowfall', 'linear-gradient(135deg,#172338,#9ec8f0)'],
  ['custom', 'Custom', 'conic-gradient(#ff8f6b,#f7c534,#3fcbc2,#8b6bf0,#ff8f6b)'],
];

export const TG: Array<[string, string[]]> = [
  ['Autumn & winter', ['maple', 'harvest', 'frost', 'embers', 'pine']],
  ['Spring & summer', ['sakura', 'meadow', 'citrus', 'lagoon', 'dusk']],
  ['Special', ['rain', 'snow', 'custom']],
];

export const defaultState = (): LavenderState => ({
  cals: [{ id: 'c0', name: nomJo(), color: COL[0], on: 1 }],
  ev: [],
  ty: { event: 1, celebration: 1, task: 1, other: 1 },
  q: {},
  mq: {},
  f: { v: {} },
  pts: 0,
  en: 0,
  tr: 0,
  ac: 'c0',
  sp: 1,
  mo: 1,
  wd: 1,
  bg: 'yakisoba',
  bgv: 13,
  font: 'simple',
  lang: idiomaNavegador(),
  pf: { n: '', c: COL[0], m: '' },
  fo: { c: 1, lg: 0, th: 0, mt: 0, dt: 0 },
  dy: {},
  hb: [],
  fc: {},
  vault: { seen: {}, dis: {}, on: 1 },
  ms: { open: 1, model: 'yakisoba-1', hist: [], y1: 1 },
  mbp: [],
});

export const S: LavenderState = defaultState();
export function loadState(): void {
  try {
    const raw = JSON.parse(localStorage.getItem(K) || '{}');
    Object.assign(S, defaultState(), raw);
    S.ty = Object.assign({ event: 1, celebration: 1, task: 1, other: 1 }, S.ty);
    S.q = S.q || {};
    S.mq = S.mq || {};
    S.f = S.f || { v: {} };
    S.f.v = S.f.v || {};
    S.pf = S.pf || { n: '', c: COL[0], m: '' };
    S.fo = S.fo || { c: 1 };
    S.dy = S.dy || {};
    S.hb = S.hb || [];
    S.fc = S.fc || {};
    S.vault = S.vault || { seen: {}, dis: {}, on: 1 };
    S.ms = Object.assign({ open: 1, model: 'yakisoba-1', hist: [] }, S.ms);
    S.mbp = S.mbp || [];
    if (S.wd === undefined) S.wd = 1;
    if (!S.cals || !S.cals.length) S.cals = [{ id: 'c0', name: nomJo(), color: COL[0], on: 1 }];
  } catch {
    // ignore corrupt storage
  }
}

export const save = (): void => {
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch {
    // quota
  }
};

export const $ = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string): T[] => [...document.querySelectorAll<T>(s)];
export const pad = pad2;
export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

export const iso = toIsoDate;
export const pd = parseIsoDate;
export const ad = addDays;
export const ws = weekStart;
export const isoW = isoWeek;
export const tdy = (): Date => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
export const mn = (t: string): number => {
  const a = t.split(':');
  return +a[0] * 60 + +a[1];
};
export const hhmm = (m: number): string => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
export const nid = (): string => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const cln = <T>(o: T): T => JSON.parse(JSON.stringify(o));

export const ac = (): CalItem => S.cals.find((c) => c.id === S.ac) || S.cals[0];
export const cal = (e: CalEvent): CalItem => S.cals.find((c) => c.id === e.cal) || S.cals[0];
export const clr = (e: CalEvent): string => e.col || cal(e).color;
export const vis = (e: CalEvent): boolean => Boolean(S.ty[e.type] && cal(e).on && (!S.sf || e.star));
export const isT = (e: CalEvent): boolean => Boolean(e.time && e.start === e.end);
export const t12 = (t: string): string => {
  if (!S.h12 || !t) return t;
  const [h, m] = t.split(':').map(Number);
  return (h % 12 || 12) + ':' + pad(m) + (h < 12 ? 'am' : 'pm');
};

export const occ = (e: CalEvent, k: string): boolean => {
  if (!e.rep || k <= e.start) return false;
  const a = pd(e.start);
  const b = pd(k);
  const n = Math.round((b.getTime() - a.getTime()) / 864e5);
  return (
    e.rep === 'd' ||
    (e.rep === 'w' && n % 7 === 0) ||
    (e.rep === 'm' && a.getDate() === b.getDate()) ||
    (e.rep === 'y' && a.getDate() === b.getDate() && a.getMonth() === b.getMonth())
  );
};

export const evOn = (ds: string): CalEvent[] =>
  S.ev
    .filter((e) => vis(e) && ((e.start <= ds && ds <= e.end) || occ(e, ds)))
    .sort((a, b) => ((a.time || '') < (b.time || '') ? -1 : 1));

export const up = (n: number): Array<[string, CalEvent]> => {
  const L: Array<[string, CalEvent]> = [];
  for (let i = 0; i < n; i++) {
    const k = iso(ad(tdy(), i));
    evOn(k).forEach((e) => L.push([k, e]));
  }
  return L;
};

export const inR = (r: { a: string; b: string }): Array<[string, CalEvent]> => {
  const L: Array<[string, CalEvent]> = [];
  for (let d = pd(r.a), z = pd(r.b), i = 0; d <= z && i < 400; d = ad(d, 1), i++) {
    const k = iso(d);
    evOn(k).forEach((e) => L.push([k, e]));
  }
  return L;
};

export const ded = (L: Array<[string, CalEvent]>): Array<[string, CalEvent]> =>
  L.filter((x, i) => L.findIndex((y) => y[1] === x[1]) === i);

export const fs = (k: string, dur: number, from?: number): Array<[number, number]> => {
  const B = evOn(k)
    .filter(isT)
    .map((e): [number, number] => [mn(e.time), Math.max(mn(e.time) + 30, e.et ? mn(e.et) : mn(e.time) + 60)])
    .sort((a, b) => a[0] - b[0]);
  const F: Array<[number, number]> = [];
  let c = Math.max(540, from || 0);
  B.forEach(([a, z]) => {
    if (a - c >= dur) F.push([c, a]);
    c = Math.max(c, z);
  });
  if (1140 - c >= dur) F.push([c, 1140]);
  return F;
};

export const bds = (): Array<[string, string, string, string]> =>
  up(366)
    .filter((x) => x[1].type === 'celebration')
    .map(([k, e]): [string, string, string, string] => [k, e.title, clr(e), e.id])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));

export function toast(m: string, ms = 3400): void {
  const el = $('#ts');
  if (!el) return;
  const d = document.createElement('div');
  d.textContent = m;
  el.append(d);
  setTimeout(() => d.remove(), ms);
}

export function cuApply(): void {
  const R = document.documentElement;
  ['--ac', '--g', '--b1', '--b2', '--l1', '--l2', '--l3', '--l4', '--ink', '--mu', '--cd', '--cd2', '--ln'].forEach((k) =>
    R.style.removeProperty(k)
  );
  if (S.bg !== 'custom' || !S.cu) return;
  const { ac: acCol, bg, dark } = S.cu;
  const m = (c: string, p: number, w: string) => `color-mix(in srgb,${c} ${p}%,${w})`;
  const set = (k: string, v: string) => R.style.setProperty(k, v);
  set('--ac', acCol);
  set('--g', `linear-gradient(120deg,${acCol},${m(acCol, 60, '#fff')})`);
  set('--b1', bg);
  set('--b2', m(acCol, 55, '#fff'));
  if (dark) {
    set('--l1', m(bg, 28, '#0c0a14'));
    set('--l2', m(bg, 38, '#0c0a14'));
    set('--l3', m(bg, 33, '#0c0a14'));
    set('--l4', m(acCol, 22, '#0c0a14'));
    set('--ink', '#f4f0ff');
    set('--mu', m(bg, 50, '#cfc8e8'));
    set('--cd', m(bg, 30, 'rgba(12,10,20,.6)'));
    set('--cd2', m(bg, 34, '#0c0a14'));
    set('--ln', 'rgba(255,255,255,.2)');
  } else {
    set('--l1', m(bg, 10, '#fff'));
    set('--l2', m(bg, 26, '#fff'));
    set('--l3', m(bg, 18, '#fff'));
    set('--l4', m(acCol, 16, '#fff'));
  }
}

export function applyFont(): void {
  document.documentElement.dataset.font = S.font === 'cubed' ? 'cubed' : 'simple';
}

export function applyBg(): void {
  const R = document.documentElement;
  R.dataset.bg = S.bg;
  if (S.bg === 'lavender') delete R.dataset.theme;
  else {
    R.dataset.theme =
      ['night', 'embers', 'pine', 'rain', 'dusk', 'snow', 'chaufa', 'yakisoba'].includes(S.bg) ||
      (S.bg === 'custom' && S.cu && S.cu.dark)
        ? 'dark'
        : 'light';
  }
  cuApply();
  applyFont();
}

export function edy(k: string): DiaryEntry {
  return S.dy[k] || (S.dy[k] = { m: -1, e: 0, s: '', w: 0, x: '', g: '', p: [] });
}
export const hasDiary = (d?: DiaryEntry): boolean =>
  Boolean(d && (d.m >= 0 || d.x || d.g || (d.p && d.p.length) || d.w || d.s));

export const runtimeCtx = {
  // al mòbil, la setmana es veu millor que el mes sencer
  view: (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 860px)').matches ? 'week' : 'month') as 'day' | 'week' | 'month' | 'year' | 'agenda',
  cur: tdy(),
  TAB: 'cal' as 'cal' | 'focus' | 'ms' | 'diary' | 'ins' | 'cd',
  E: null as CalEvent | null,
  draft: null as CalEvent | null,
  FL: 0,
  DY: iso(tdy()),
  renderFn: () => {},
  rpFn: () => {},
  afterFn: () => {},
  openFn: (_id: string | null, _dr?: CalEvent) => {},
  closeFn: () => {},
  mbRFn: () => {},
  pvFn: () => {},
  pnRFn: () => {},
  twrFn: () => {},
  lxExFn: () => {},
  vaultTickFn: () => {},
  shHelpFn: () => {},
};
