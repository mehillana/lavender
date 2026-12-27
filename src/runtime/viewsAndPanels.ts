import {
  easterSunday,
  evaluateMonthlyQuests,
  getMonthlySuggestions,
  getWorldDaysOn,
  moonPhaseOn,
} from '../logic/calendarLogic';
import { DI, DN, LG, LN, TY, cp, fm, ld, trStatic, tt } from './i18nAndNlp';
import { sugHtml } from './mangosoftEngine';
import {
  $,
  $$,
  COL,
  PAL,
  S,
  TG,
  TH,
  ac,
  ad,
  applyBg,
  bds,
  cln,
  clr,
  edy,
  esc,
  evOn,
  fs,
  hasDiary,
  hhmm,
  isT,
  iso,
  isoW,
  mn,
  nid,
  pad,
  pd,
  runtimeCtx,
  save,
  t12,
  tdy,
  toast,
  up,
  ws,
} from './state';

const sv2 = () => {
  save();
  checkQ();
};

const H = 46;
const SD: Array<[number, number, string]> = [
  [1, 1, "New Year's Day"],
  [1, 6, 'Epiphany'],
  [2, 14, "Valentine's Day"],
  [3, 8, "Women's Day"],
  [4, 23, 'Sant Jordi'],
  [5, 1, 'Labour Day'],
  [6, 24, 'Midsummer'],
  [10, 31, 'Halloween'],
  [11, 1, "All Saints' Day"],
  [12, 24, 'Christmas Eve'],
  [12, 25, 'Christmas Day'],
  [12, 31, "New Year's Eve"],
];

const sea = (y: number): Array<[number, number, string]> => {
  const Y = y % 100;
  const f = (c: number) => Math.floor(Y * 0.2422 + c) - Math.floor(Y / 4);
  return [
    [3, f(20.4), 'Spring equinox'],
    [6, f(21), 'Summer solstice'],
    [9, f(22.8), 'Autumn equinox'],
    [12, f(21.3), 'Winter solstice'],
  ];
};

export function spec(ds: string): Array<[string, string]> {
  const o: Array<[string, string]> = [];
  const d = pd(ds);
  const m = d.getMonth() + 1;
  const dd = d.getDate();
  const y = d.getFullYear();
  if (S.sp) {
    SD.forEach((x) => {
      if (x[0] === m && x[1] === dd) o.push([tt(x[2]), '#e0a03c']);
    });
    sea(y).forEach((x) => {
      if (x[0] === m && x[1] === dd) o.push([tt(x[2]), '#4fae8a']);
    });
    const e = easterSunday(y);
    if (ds === iso(e)) o.push([tt('Easter Sunday'), '#e0a03c']);
    if (ds === iso(ad(e, -2))) o.push([tt('Good Friday'), '#e0a03c']);
  }
  if (S.wd) {
    getWorldDaysOn(ds).forEach((w) => {
      o.push([tt(w.name), '#38bdf8']);
    });
  }
  if (S.mo) {
    const n = moonPhaseOn(ds);
    if (n) o.push([tt(n), '#8a9bd6']);
  }
  return o;
}

const spc = (ds: string) =>
  spec(ds)
    .map((x) => `<div class="ch sp" style="--c:${x[1]}">${x[0]}</div>`)
    .join('');

const chip = (e: any, ds?: string) =>
  `<div class="ch ${e.type}${e.done ? ' dn2' : ''}${ds && ds !== e.start && ds <= e.end ? ' cont' : ''}" style="--c:${clr(
    e
  )}" data-e="${e.id}">${e.time ? `<small>${t12(e.time)}</small>` : ''}${e.star ? '★ ' : ''}${esc(e.title)}</div>`;

// Quests & Monthly Quests
export const Q = [
  { id: 'smart', t: 'Say it out loud', d: 'Ask Mangosoft to add an event.', p: 10, f: () => S.f.smart },
  { id: 'cel', t: 'Make a day special', d: 'Add a celebration, like "Joan\'s birthday Oct 28".', p: 10, f: () => S.ev.some((e) => e.type === 'celebration') },
  { id: 'task', t: 'Think bigger than a day', d: 'Create a multi-day task: "Launch plan Monday to Friday".', p: 15, f: () => S.ev.some((e) => e.type === 'task' && e.end > e.start) },
  { id: 'note', t: 'Write it down', d: 'Add a notes block inside an event.', p: 15, f: () => S.ev.some((e) => e.b.some((b) => b.x.trim())) },
  { id: 'chk', t: 'Check it off', d: 'Tick a checklist item in an event note.', p: 10, f: () => S.ev.some((e) => e.b.some((b) => b.t === 'c' && b.d)) },
  { id: 'ppl', t: 'Plan together', d: 'Add a calendar for someone else.', p: 15, f: () => S.cals.length > 1 },
  { id: 'vws', t: 'See it all', d: 'Visit Day, Week, Month and Year views.', p: 10, f: () => ['day', 'week', 'month', 'year'].every((v) => S.f.v[v]) },
  { id: 'five', t: 'Find your rhythm', d: 'Have five events across your calendars.', p: 15, f: () => S.ev.length >= 5 },
  { id: 'dy', t: 'Dear diary', d: 'Write your first diary entry.', p: 10, f: () => Object.values(S.dy).some(hasDiary) },
  { id: 'pf', t: 'Make it yours', d: 'Set your name in your profile.', p: 10, f: () => Boolean(S.pf && S.pf.n.trim()) },
  {
    id: 'hb3',
    t: 'Small steps',
    d: 'Tick a habit three days in a row.',
    p: 15,
    f: () => {
      const T = tdy();
      return (S.hb || []).some((h) => [0, 1, 2].every((i) => h.d && h.d[iso(ad(T, -i))]));
    },
  },
];

const lvl = () => (S.pts >= 120 ? 'Full bloom' : S.pts >= 80 ? 'Bloom' : S.pts >= 50 ? 'Bud' : S.pts >= 25 ? 'Sprout' : 'Seedling');

export function checkQ(): void {
  Q.forEach((q) => {
    if (!S.q[q.id] && q.f()) {
      S.q[q.id] = 1;
      S.pts += q.p;
      toast(tt('Quest complete: {0} (+{1})', tt(q.t), q.p));
    }
  });
  const mEval = evaluateMonthlyQuests(S as any, runtimeCtx.cur);
  mEval.results.forEach((mq) => {
    if (!S.mq[mq.id] && mq.done) {
      S.mq[mq.id] = 1;
      S.pts += mq.p;
      toast(tt('Quest complete: {0} (+{1})', tt(mq.t), mq.p));
    }
  });
}

export function qp(): void {
  const mEval = evaluateMonthlyQuests(S as any, runtimeCtx.cur);
  const doneCount = Q.filter((q) => S.q[q.id]).length + mEval.results.filter((q) => q.done || S.mq[q.id]).length;
  const totalCount = Q.length + mEval.results.length;
  const qbtn = $('#qbtn');
  if (qbtn) qbtn.textContent = `${tt('Quests')} ${doneCount}/${totalCount}`;

  const qPanel = $('#qp');
  if (!qPanel) return;

  const sugs = getMonthlySuggestions(runtimeCtx.cur.getMonth());
  const monthLabel = cp(ld(runtimeCtx.cur, { month: 'long' }));

  qPanel.innerHTML =
    `<div class="rw"><h3>${tt('Quests')}</h3><span style="flex:1"></span><button class="ib" id="qx">${tt('Close')}</button></div>` +
    `<p class="mu">${tt('{0} · {1} points', tt(lvl()), S.pts)}</p>` +
    `<div class="pb"><i style="width:${Math.min(100, Math.round((S.pts / 140) * 100))}%"></i></div>` +
    `<div class="mq-head"><span class="sh" style="margin:0">${tt('Monthly quests')} · ${esc(monthLabel)}</span><span class="mq-badge">${tt(
      'Monthly theme: {0}',
      tt(mEval.theme)
    )}</span></div>` +
    mEval.results
      .map((q) => {
        const isOk = q.done || S.mq[q.id];
        return `<div class="qs${isOk ? ' ok' : ''}"><b>${tt(q.t)}</b><span>${tt(q.d)}</span><em>${isOk ? tt('Done') : '+' + q.p}</em></div>`;
      })
      .join('') +
    `<div class="sh">${tt('Monthly suggestions')} · ${esc(monthLabel)}</div><p class="mu sm" style="margin:0">${tt(
      'Ideas you can add to your calendar in one click.'
    )}</p>` +
    `<div class="msug-grid">${sugs
      .map(
        (sg, i) =>
          `<div class="msug-card"><span class="msug-tag">${tt(sg.tag)}</span><b>${tt(sg.title)}</b><p>${tt(sg.note)}</p><button class="pc ex" data-msug="${i}">${tt(
            'Add to calendar'
          )}</button></div>`
      )
      .join('')}</div>` +
    `<div class="sh">${tt('Milestone quests')}</div>` +
    Q.map(
      (q) => `<div class="qs${S.q[q.id] ? ' ok' : ''}"><b>${tt(q.t)}</b><span>${tt(q.d)}</span><em>${S.q[q.id] ? tt('Done') : '+' + q.p}</em></div>`
    ).join('');
}

// Calendar Grid Rendering
function va(): string {
  let h = '<div style="max-width:720px;margin:auto">';
  let n = 0;
  for (let i = 0; i < 60; i++) {
    const d = ad(runtimeCtx.cur, i);
    const k = iso(d);
    const es = evOn(k);
    const sp = spc(k);
    if (!es.length && !sp) continue;
    n++;
    h += `<div class="ag"><div class="ad2" data-go="${k}"><b>${d.getDate()}</b><small>${ld(d, { weekday: 'short', month: 'short' })}</small></div><div class="al">${sp}${es
      .map((e) => chip(e, k))
      .join('')}</div></div>`;
  }
  return h + (n ? '' : '<p class="mu" style="padding:40px;text-align:center">' + tt('Nothing planned for the next 60 days. Try the Mangosoft bar.') + '</p>') + '</div>';
}

function vm(): string {
  const s = ws(new Date(runtimeCtx.cur.getFullYear(), runtimeCtx.cur.getMonth(), 1));
  const T = iso(tdy());
  let h = '<div class="mh">' + DN.map((d) => `<b>${d}</b>`).join('') + '</div><div class="mg">';
  for (let i = 0; i < 42; i++) {
    const d = ad(s, i);
    const k = iso(d);
    const es = evOn(k);
    h +=
      `<div class="mc${d.getMonth() !== runtimeCtx.cur.getMonth() ? ' o' : ''}${k === T ? ' t' : ''}" data-d="${k}"><span class="dn" data-go="${k}">${d.getDate()}</span>` +
      spc(k) +
      es
        .slice(0, 3)
        .map((e) => chip(e, k))
        .join('') +
      (es.length > 3 ? `<i class="more" data-go="${k}">${tt('+{0} more', es.length - 3)}</i>` : '') +
      '</div>';
  }
  return h + '</div>';
}

function col(d: Date): string {
  const s = iso(d);
  const es = evOn(s).filter(isT);
  const L: number[] = [];
  const now = new Date();
  const p = es.map((e) => {
    const a = mn(e.time);
    const z = Math.max(a + 30, e.et ? mn(e.et) : a + 60);
    let l = L.findIndex((x) => x <= a);
    if (l < 0) {
      l = L.length;
      L.push(0);
    }
    L[l] = z;
    return [e, a, z, l] as const;
  });
  const n = L.length || 1;
  return (
    `<div class="dc" data-t data-d="${s}">` +
    (s === iso(now) ? `<i class="now" style="top:${((now.getHours() * 60 + now.getMinutes()) * H) / 60}px"></i>` : '') +
    p
      .map(
        ([e, a, z, l]) =>
          `<div class="ch ${e.type}${e.done ? ' dn2' : ''} ab" style="--c:${clr(e)};top:${(a * H) / 60}px;height:${((z - a) * H) / 60 - 2}px;left:${
            (l * 100) / n
          }%;width:${100 / n - 1}%" data-e="${e.id}"><small>${e.time}</small>${esc(e.title)}</div>`
      )
      .join('') +
    '</div>'
  );
}

function vt(ds: Date[]): string {
  const T = iso(tdy());
  return `<div class="tg" style="--n:${ds.length}"><div class="th"><span></span>${ds
    .map((d) => `<div class="hd${iso(d) === T ? ' t' : ''}" data-go="${iso(d)}"><small>${DN[(d.getDay() + 6) % 7]}</small><b>${d.getDate()}</b></div>`)
    .join('')}</div><div class="th"><span class="gut">${tt('all-day')}</span>${ds
    .map((d) => {
      const s = iso(d);
      return `<div class="ac" data-d="${s}">${spc(s)}${evOn(s)
        .filter((e) => !isT(e))
        .map((e) => chip(e, s))
        .join('')}</div>`;
    })
    .join('')}</div><div class="sc" id="sc"><div class="bd"><div class="hrs">${[...Array(24)]
    .map((_, i) => `<div style="height:${H}px"><span>${i ? t12(pad(i) + ':00') : ''}</span></div>`)
    .join('')}</div>${ds.map(col).join('')}</div></div></div>`;
}

function vy(): string {
  const y = runtimeCtx.cur.getFullYear();
  const T = iso(tdy());
  let h = '<div class="yg">';
  for (let m = 0; m < 12; m++) {
    const f = new Date(y, m, 1);
    h += `<div class="ym glass"><h4 data-m="${m}">${ld(f, { month: 'long' })}</h4><div class="yd">${DI.map((d) => `<u>${d}</u>`).join('')}${'<span></span>'.repeat(
      (f.getDay() + 6) % 7
    )}`;
    for (let i = 1, n = new Date(y, m + 1, 0).getDate(); i <= n; i++) {
      const k = y + '-' + pad(m + 1) + '-' + pad(i);
      h += `<b data-go="${k}" class="${evOn(k).length ? 'has' : ''}${k === T ? ' t' : ''}">${i}</b>`;
    }
    h += '</div></div>';
  }
  return h + '</div>';
}

function title(): string {
  const v = runtimeCtx.view;
  if (v === 'day') return ld(runtimeCtx.cur, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  if (v === 'month') return ld(runtimeCtx.cur, { month: 'long', year: 'numeric' });
  if (v === 'agenda') return tt('Next 60 days');
  if (v === 'year') return String(runtimeCtx.cur.getFullYear());
  const s = ws(runtimeCtx.cur);
  const e = ad(s, 6);
  const o: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  return ld(s, o) + ' – ' + ld(e, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function strip(): void {
  const s = $('#strip');
  if (!s) return;
  const n = new Date();
  const L = evOn(iso(tdy()));
  const hm = pad(n.getHours()) + ':' + pad(n.getMinutes());
  const nx = L.find((e) => e.time && e.time >= hm);
  s.innerHTML = `<span>${L.length ? tt('{0} items today', L.length) : tt('All clear today')}${
    nx ? ' · ' + tt('Next: {0} at {1}', esc(nx.title), t12(nx.time)) : ''
  }</span><span class="rw" style="margin:0"><button class="ib" data-h="-1" aria-label="Undo">↶</button><button class="ib" data-h="1" aria-label="Redo">↷</button></span>`;
}

export function side(): void {
  const sd = $('#side');
  if (!sd) return;
  const c = S.cu || ({} as any);
  const pf = S.pf || { n: '', c: COL[0], m: '' };
  const av = esc((pf.n || ac().name || 'L')[0].toUpperCase());
  const pfCard = `<div class="pfc glass" style="padding:14px;border-radius:20px"><div class="pfa" style="background:${pf.c || ac().color}">${av}</div><div><b>${esc(
    pf.n || tt('Profile')
  )}</b><br><span class="mu sm">${esc(pf.m || '')}</span></div><button class="ib" data-pf>${tt('Edit')}</button></div>`;
  const cuF = S.font === 'cubed';
  const F = [
    ['simple', 'Lavender Simple Google', 'Google Sans'],
    ['cubed', 'Lavender Github Cubed', 'Mona Sans'],
  ];

  const used = TG.flatMap((g) => g[1]);
  const cl = TH.map((x) => x[0]).filter((i) => !used.includes(i));
  const by: Record<string, string> = {};
  TH.forEach((t) => {
    by[t[0]] = `<button class="sw${S.bg === t[0] ? ' on' : ''}" data-bg="${t[0]}" title="${tt(t[1])}" style="background:${t[2]}"></button>`;
  });

  const themesHtml = [['Classic', cl], ...TG]
    .map((g: any) => `<div class="mu sm" style="margin:8px 0 4px">${tt(g[0])}</div><div class="rw" style="margin:0">${g[1].map((i: string) => by[i] || '').join('')}</div>`)
    .join('');

  sd.innerHTML =
    `<div class="fsh"><h3>${tt('Settings')}</h3><button class="ib" data-sxc>${tt('Close')}</button></div>` +
    pfCard +
    `<details class="fd" data-f="c"${S.fo.c ? ' open' : ''}><summary>${tt('Calendars')}</summary>` +
    S.cals
      .map(
        (calItem) =>
          `<div class="cr${calItem.on ? '' : ' off'}" style="--c:${calItem.color}" data-c="${calItem.id}"><i data-tg></i><span${
            ac().id === calItem.id ? ' class="act"' : ''
          }>${esc(calItem.name)}</span><u data-ed2>${tt('Edit')}</u>${S.cals.length > 1 ? '<u data-rm>×</u>' : ''}</div>`
      )
      .join('') +
    `<div class="rw"><input id="nc" placeholder="${tt('Add a person')}" maxlength="20"><button class="ib" id="ncb">${tt('Add')}</button></div>` +
    `<p class="mu sm">${tt('Swatch shows or hides. Name sets the default calendar (bold).')}</p></details>` +
    `<details class="fd" data-f="lg"${S.fo.lg ? ' open' : ''}><summary>${tt('Legend')}</summary>` +
    Object.keys(TY)
      .map((k) => `<div class="cr${S.ty[k] ? '' : ' off'}" data-ty="${k}"><div class="ch ${k}" style="--c:${ac().color};margin:0;flex:none;min-width:96px;max-width:120px">${TY[k]}</div><span class="mu sm">${LG[k]}</span></div>`)
      .join('') +
    `<div class="cr${S.sp ? '' : ' off'}" data-z="sp"><i style="--c:#e0a03c"></i><span>${tt('Holidays & seasons')}</span></div>` +
    `<div class="cr${S.wd ? '' : ' off'}" data-z="wd"><i style="--c:#38bdf8"></i><span>${tt('World Days')}</span></div>` +
    `<div class="cr${S.mo ? '' : ' off'}" data-z="mo"><i style="--c:#8a9bd6"></i><span>${tt('Moon phases')}</span></div></details>` +
    `<details class="fd" data-f="th"${S.fo.th ? ' open' : ''}><summary>${tt('Theme')}</summary>${themesHtml}` +
    `<div class="sh">${tt('Typography')}</div><div class="ftw">${F.map(
      ([k, n, f]) => `<button type="button" class="ft${(k === 'cubed') === cuF ? ' on' : ''}" data-ft="${k}"><b>${tt(n)}</b><small>${f}</small></button>`
    ).join('')}</div></details>` +
    `<details class="fd" data-f="mt"${S.fo.mt ? ' open' : ''}><summary>${tt('More tools')}</summary>` +
    `<div class="rw"><button class="ib" data-wk>${tt('Share this week')}</button><button class="ib" data-pr>${tt('Print / PDF')}</button></div>` +
    `<div class="rw"><span>${tt('Notifications')}</span><button class="ib" data-nt>${S.nt ? tt('On') : tt('Off')}</button></div>` +
    `<div class="rw"><span>${tt('Keyboard shortcuts')}</span><button class="ib" data-kb>${tt('Show this help')}</button></div>` +
    `<div class="rw"><span>${tt('Proactive suggestions')}</span><button class="ib" data-pa>${S.vault?.on === 0 ? tt('Off') : tt('On')}</button></div>` +
    `<div class="rw"><span>${tt('Custom theme')}</span><input type="color" id="cu-a" value="${c.ac || '#8b6bf0'}"><input type="color" id="cu-b" value="${c.bg || '#c8b6ff'}"><label><input type="checkbox" id="cu-d"${c.dark ? ' checked' : ''}> ${tt('Night')}</label></div>` +
    `<div class="rw"><button class="ib" id="tr">${tt('Replay tour')}</button><button class="ib" id="hm">${tt('About')}</button></div>` +
    `<div class="rw"><span>${tt('Language')}</span><select class="ib" id="lg" aria-label="${tt('Language')}">${LN.map(
      (x) => `<option value="${x[0]}"${S.lang === x[0] ? ' selected' : ''}>${x[1]}</option>`
    ).join('')}</select></div></details>` +
    `<details class="fd" data-f="dt"${S.fo.dt ? ' open' : ''}><summary>${tt('Data')}</summary>` +
    `<div class="rw"><button class="ib" id="bk">${tt('Backup')} (.json)</button><label class="ib" style="cursor:pointer">${tt('Import')} .json<input type="file" id="bkf" accept=".json" hidden></label></div>` +
    `<div class="rw"><button class="ib" id="exi">${tt('Export')} .ics</button><label class="ib" style="cursor:pointer">${tt('Import')} .ics<input type="file" id="imi" accept=".ics" hidden></label></div>` +
    `<p class="mu sm">${tt('Your data stays in your browser. Download a backup now and then.')}</p></details>`;

  const pft = $('#pft');
  if (pft) {
    pft.textContent = av;
    pft.style.background = pf.c || ac().color;
  }
}

export function render(): void {
  const vw = $('#view');
  if (!vw) return;
  if (runtimeCtx.FL) {
    vw.classList.add('an');
    setTimeout(() => vw.classList.remove('an'), 450);
    runtimeCtx.FL = 0;
  }
  const so = $('#sc');
  const keep = so ? so.scrollTop : 7 * H;
  const tl = $('#tl');
  if (tl) {
    tl.textContent = cp(title());
    if (runtimeCtx.view === 'week' || runtimeCtx.view === 'month') {
      const wn = isoW(runtimeCtx.view === 'week' ? ws(runtimeCtx.cur) : runtimeCtx.cur);
      const wnTxt = S.lang === 'ja' ? `第${wn}週` : S.lang === 'zh' ? `第${wn}周` : (S.lang === 'en' ? 'W' : 'S') + wn;
      tl.insertAdjacentHTML('beforeend', `<small class="wn">${wnTxt}</small>`);
    }
  }
  vw.dataset.v = runtimeCtx.view;
  $$('#views [data-v], .dd-item[data-v]').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.v === runtimeCtx.view));
  const viewLbl = $('#view-dd-lbl');
  if (viewLbl) viewLbl.textContent = tt(cp(runtimeCtx.view));
  const moreLbl = $('#more-tabs-lbl');
  if (moreLbl) {
    const lblMap: Record<string, string> = {
      diary: 'Diary',
      focus: 'Focus',
      ins: 'Insights',
      cd: 'Countdown',
    };
    moreLbl.textContent = lblMap[runtimeCtx.TAB] ? tt(lblMap[runtimeCtx.TAB]) : tt('Apps');
  }

  vw.innerHTML =
    runtimeCtx.view === 'agenda'
      ? va()
      : runtimeCtx.view === 'month'
      ? vm()
      : runtimeCtx.view === 'year'
      ? vy()
      : vt(runtimeCtx.view === 'day' ? [runtimeCtx.cur] : [...Array(7)].map((_, i) => ad(ws(runtimeCtx.cur), i)));

  $$('#view .ch[data-e]').forEach((c) => ((c as HTMLElement).draggable = true));
  const sc = $('#sc');
  if (sc) sc.scrollTop = keep;
  side();
  qp();
  strip();
}

export function after(): void {
  checkQ();
  save();
  render();
  pnR();
}

export const sv = (v: 'day' | 'week' | 'month' | 'year' | 'agenda'): void => {
  runtimeCtx.FL = 1;
  runtimeCtx.view = v;
  S.f.v[v] = 1;
  after();
};

export const step = (n: number): void => {
  runtimeCtx.FL = 1;
  const v = runtimeCtx.view;
  if (v === 'day') runtimeCtx.cur = ad(runtimeCtx.cur, n);
  else if (v === 'week' || v === 'agenda') runtimeCtx.cur = ad(runtimeCtx.cur, (v === 'agenda' ? 30 : 7) * n);
  else if (v === 'month') runtimeCtx.cur = new Date(runtimeCtx.cur.getFullYear(), runtimeCtx.cur.getMonth() + n, 1);
  else runtimeCtx.cur = new Date(runtimeCtx.cur.getFullYear() + n, 0, 1);
  render();
};

// Event Editor Modal
const PH: Record<string, string> = { h: 'Heading', p: 'Write something...', c: 'To-do', r: 'Something to remember' };
export const bksHtml = (e: any) =>
  e.b
    .map(
      (b: any, i: number) =>
        `<div class="bk ${b.t}${b.d ? ' dd' : ''}" data-i="${i}">${b.t === 'c' ? `<input type="checkbox" data-ck ${b.d ? 'checked' : ''}>` : ''}<div class="bx" contenteditable="true" data-ph="${tt(
          PH[b.t]
        )}">${esc(b.x)}</div><span class="bt"><button data-op="u">↑</button><button data-op="d">↓</button><button data-op="r">×</button></span></div>`
    )
    .join('');

export function nw(ds: string, tm?: string): void {
  const e: any = {
    id: nid(),
    title: '',
    type: 'event',
    cal: ac().id,
    start: ds,
    end: ds,
    time: tm || '',
    et: tm ? pad(Math.min(23, +tm.slice(0, 2) + 1)) + ':' + tm.slice(3) : '',
    b: [],
    done: 0,
    rep: '',
  };
  openModal(null, e);
}

export function openModal(id: string | null, dr?: any): void {
  const e = dr || S.ev.find((x) => x.id === id);
  if (!e) return;
  runtimeCtx.E = e;
  runtimeCtx.draft = dr || null;
  const md = $('#md');
  if (!md) return;
  md.innerHTML = `<div class="mdl"><input class="tt" id="m-t" placeholder="${tt('Event title')}" value="${esc(e.title)}"><div class="rw" style="margin:4px 0 10px"><button class="ib" id="m-st" type="button">${e.star ? '★' : '☆'} ${tt(
    'Star'
  )}</button><div class="sg" id="m-ty" style="width:max-content;max-width:100%;overflow:auto">${Object.keys(TY)
    .map((k) => `<button data-k="${k}" class="${e.type === k ? 'on' : ''}">${TY[k]}</button>`)
    .join('')}</div></div><div id="m-col" class="rw"><span class="mu sm">${tt('Colour')}</span>${[...COL, '#d64545', '#2f2f3a']
    .map((c) => `<button class="sw10${e.col === c ? ' on' : ''}" data-c10="${c}" style="--c:${c}" aria-label="${c}"></button>`)
    .join('')}<button class="ib" data-c10="">${tt('Default')}</button><a class="ib" id="m-g" target="_blank" rel="noopener">${tt('Add to Google Calendar')}</a></div>
<div class="rw"><select id="m-c">${S.cals.map((c) => `<option value="${c.id}"${c.id === e.cal ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select><label>${tt(
    'From'
  )} <input type="date" id="m-s" value="${e.start}"></label><label>${tt('to')} <input type="date" id="m-e" value="${e.end}"></label><label>${tt(
    'Time'
  )} <input type="time" id="m-ti" value="${e.time}"></label><label>${tt('until')} <input type="time" id="m-et" value="${e.et || ''}"></label></div>
<details class="mo"${e.rep || e.rm || e.loc ? ' open' : ''}><summary>${tt('More options')}</summary><div class="rw"><label>${tt('Repeat')} <select id="m-r">${[
    ['', 'Never'],
    ['d', 'Daily'],
    ['w', 'Weekly'],
    ['m', 'Monthly'],
    ['y', 'Yearly'],
  ]
    .map((o) => `<option value="${o[0]}"${(e.rep || '') === o[0] ? ' selected' : ''}>${tt(o[1])}</option>`)
    .join('')}</select></label><label>${tt('Remind')} <select id="m-rm">${[
    ['', 'None'],
    ['0', 'At start'],
    ['10', '10 min before'],
    ['30', '30 min before'],
    ['60', '1 hour before'],
  ]
    .map((o) => `<option value="${o[0]}"${(e.rm == null ? '' : e.rm) === o[0] ? ' selected' : ''}>${tt(o[1])}</option>`)
    .join('')}</select></label><input id="m-l" placeholder="${tt('Location')}" value="${esc(e.loc || '')}"></div><div class="rw"><button class="ib" id="m-sh">${tt(
    'Share'
  )}</button><button class="ib" id="m-ics">.ics</button><button class="ib" id="m-dup">${tt('Duplicate')}</button><button class="ib" id="m-tom">${tt(
    'Move to tomorrow'
  )}</button></div></details>
<label class="rw" id="m-dw" style="display:${e.type === 'task' ? 'flex' : 'none'}"><input type="checkbox" id="m-d"${e.done ? ' checked' : ''}> ${tt('Mark as done')}</label>
<div class="sh">${tt('Notes')}</div><div id="bks">${bksHtml(e)}</div><div class="rw"><button class="ib" data-a="h">${tt('+ Heading')}</button><button class="ib" data-a="p">${tt(
    '+ Text'
  )}</button><button class="ib" data-a="c">${tt('+ Checklist')}</button><button class="ib" data-a="r">${tt('+ Reminder')}</button></div>
<div class="rw"><button class="ib" id="m-x">${tt('Delete')}</button><span style="flex:1"></span><button class="btn" id="m-ok">${tt('Done')}</button></div></div>`;
  md.classList.add('on');
  if (dr) $<HTMLInputElement>('#m-t')?.focus();
}

export function closeModal(): void {
  if (!runtimeCtx.E) return;
  if (runtimeCtx.draft && runtimeCtx.E.title.trim()) S.ev.push(runtimeCtx.E);
  runtimeCtx.E = null;
  runtimeCtx.draft = null;
  $('#md')?.classList.remove('on');
  // Amb historial: així «desfés» també recupera esdeveniments creats, editats o esborrats al formulari
  (runtimeCtx.afterFn || after)();
}

// Diary
const MC = ['#f5b83d', '#8bcf6b', '#5fc3b8', '#8fa3e8', '#8a7bd6', '#e8607a'];
const MD = MC.map((c) => `<i class="md" style="background:${c}"></i>`);
const MN = ['Great', 'Good', 'Calm', 'Tired', 'Sad', 'Angry'];
const tagsOf = (d: any) => (d.g || '').split(/[,#]+/).map((x: string) => x.trim().toLowerCase()).filter(Boolean);

function strk(): number {
  let n = 0;
  let d = tdy();
  if (!hasDiary(S.dy[iso(d)])) d = ad(d, -1);
  while (hasDiary(S.dy[iso(d)])) {
    n++;
    d = ad(d, -1);
  }
  return n;
}

function diaryIns(): string {
  const T = tdy();
  const days = [...Array(7)].map((_, i) => {
    const k = iso(ad(T, i - 6));
    return [k, S.dy[k]] as const;
  });
  const E = days.filter((x) => hasDiary(x[1])).map((x) => x[1]!);
  const tg: Record<string, number> = {};
  const cn = MD.map(() => 0);
  const av = (f: (d: any) => number) => {
    const v = E.map(f).filter((x) => x > 0);
    return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '–';
  };
  E.forEach((d) => tagsOf(d).forEach((x: string) => (tg[x] = (tg[x] || 0) + 1)));
  for (let i = 0; i < 30; i++) {
    const d = S.dy[iso(ad(T, -i))];
    if (d && d.m >= 0) cn[d.m]++;
  }
  const mx = Math.max(1, ...cn);
  const top = Object.keys(tg).sort((a, b) => tg[b] - tg[a]).slice(0, 3).join(', ') || '–';
  return `<details class="ins" open><summary>${tt('This week')}</summary><div class="wk">${days
    .map(([k, d]) => `<span title="${k}"><small>${DI[(pd(k).getDay() + 6) % 7]}</small>${d && d.m >= 0 ? MD[d.m] : '·'}</span>`)
    .join('')}</div><p class="mu sm">${E.length}/7 ${tt('entries')} · ${tt('Avg sleep')}: ${av((d) => +d.s)} h · ${tt('Avg energy')}: ${av(
    (d) => d.e
  )} · ${tt('Water')}: ${E.reduce((a, d) => a + d.w, 0)}<br>${tt('Top tags')}: ${esc(top)}</p><div class="sh" style="margin:12px 0 6px">${tt('Last 30 days')}</div>${cn
    .map((c, i) => `<div class="mb2"><span>${MD[i]}</span><i style="width:${(c / mx) * 100}%;background:${MC[i]}"></i><b>${c}</b></div>`)
    .join('')}</details>`;
}

export function rDL(): void {
  const q = ($<HTMLInputElement>('#ds')?.value || '').toLowerCase();
  const L = Object.keys(S.dy)
    .filter((k) => hasDiary(S.dy[k]) && (!q || (S.dy[k].x + ' ' + S.dy[k].g).toLowerCase().includes(q)))
    .sort()
    .reverse();
  const T = tdy();
  const dl = $('#dl');
  if (!dl) return;
  dl.innerHTML =
    '<div class="str">' +
    [...Array(35)]
      .map((_, i) => {
        const k = iso(ad(T, i - 34));
        const d = S.dy[k];
        return `<i data-k="${k}" title="${k}" style="${d && d.m >= 0 ? 'background:' + MC[d.m] : hasDiary(d) ? 'background:var(--ac);opacity:.5' : ''}"></i>`;
      })
      .join('') +
    `</div><p class="mu sm" style="margin-bottom:8px">${tt('{0}-day streak', strk())} · ${L.length} ${tt('entries')}</p>` +
    diaryIns() +
    (L.length
      ? L.map((k) => {
          const d = S.dy[k];
          return `<div class="it${k === runtimeCtx.DY ? ' on' : ''}" data-k="${k}"><span style="font-size:20px;width:26px">${d.m >= 0 ? MD[d.m] : '·'}</span><b style="font-weight:500">${fm(
            k,
            { day: 'numeric', month: 'short' }
          )}</b><span class="mu sm">${esc((d.x || d.g || '').slice(0, 40))}</span></div>`;
        }).join('')
      : `<p class="mu">${tt('No entries yet.')}</p>`);
}

export function rD(): void {
  const pdEl = $('#pd');
  if (!pdEl) return;
  const d = S.dy[runtimeCtx.DY] || { m: -1, e: 0, s: '', w: 0, x: '', g: '', p: [] };
  const wc = d.x.trim() ? d.x.trim().split(/\s+/).length : 0;
  const TP = [
    ['Review', ['Highlight', 'Challenge', 'Tomorrow']],
    ['Meals', ['Breakfast', 'Lunch', 'Dinner']],
    ['Gratitude', ['Grateful for', 'Grateful for', 'Grateful for']],
  ] as const;
  pdEl.innerHTML = `<div class="rw" style="margin:0"><h3><em>Lavender ${tt('Diary')}</em></h3><span style="flex:1"></span><input id="ds" placeholder="${tt(
    'Search entries'
  )}"><button class="ib" id="dx">${tt('Export')}</button></div><p class="mu sm" style="margin:0">${tt(
    'A private diary for your days. Pick a mood, write freely, add photos and track sleep, water and energy. The weekly review and the mood chart build themselves as you write.'
  )}</p><div class="dg"><aside class="dl" id="dl"></aside><section class="de"><div class="rw" style="margin-top:0"><button class="ib" data-n="-1">&lsaquo;</button><input type="date" id="dd" value="${
    runtimeCtx.DY
  }"><button class="ib" data-n="1">&rsaquo;</button><button class="ib" data-n="0">${tt('Today')}</button><span style="flex:1"></span>${TP.map(
    ([name], i) => `<button class="ib" data-tp="${i}">${tt(name)}</button>`
  ).join('')}</div><p class="mu">${tt('How was your day?')}</p><div class="md2">${MD.map(
    (m, i) => `<button data-m="${i}" title="${tt(MN[i])}" class="${d.m === i ? 'on' : ''}">${m}</button>`
  ).join('')}</div><div class="rw"><label>${tt('Energy')} <select id="de1">${[0, 1, 2, 3, 4, 5]
    .map((i) => `<option value="${i}"${d.e === i ? ' selected' : ''}>${i || '–'}</option>`)
    .join('')}</select></label><label>${tt('Sleep (h)')} <input type="number" id="ds1" min="0" max="24" step=".5" value="${d.s}" style="width:80px"></label><label>${tt(
    'Water'
  )} <button class="ib" data-w="-1">−</button><b>${d.w}</b><button class="ib" data-w="1">+</button></label></div><input id="dg1" placeholder="${tt(
    'Gratitude or tags'
  )}" value="${esc(d.g)}" style="width:100%;margin-bottom:10px"><textarea class="dx" id="dt" placeholder="${tt('Write about your day...')}">${esc(
    d.x
  )}</textarea><div class="rw"><span class="mu sm" id="dwc">${tt('{0} words', wc)}</span><span style="flex:1"></span><label class="ib" style="cursor:pointer">${tt(
    'Add photo'
  )}<input type="file" id="df" accept="image/*" multiple hidden></label></div><div class="ph">${d.p
    .map((p, i) => `<div><img src="${p}" alt=""><u data-r="${i}">×</u></div>`)
    .join('')}</div></section></div>`;
  rDL();
}

// Focus, Insights, Countdown, Ecosystem (#pn2)
export const FT = { m: 25, left: 1500, run: 0, iv: null as any, br: 0, t0: 0, no: null as any, ac: null as any };
const mmss = (s: number) => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
export function beep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const c = new AudioCtx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g);
    g.connect(c.destination);
    g.gain.value = 0.15;
    o.frequency.value = 660;
    o.start();
    o.stop(c.currentTime + 0.5);
  } catch {
    // audio disabled
  }
}

export function mkBlock(k: string, s: number, dur: number) {
  const e: any = { id: nid(), title: tt('Focus'), type: 'other', cal: ac().id, start: k, end: k, time: hhmm(s), et: hhmm(s + dur), b: [], done: 0, rep: '' };
  S.ev.push(e);
  S.f.smart = 1;
  sv2();
  toast(tt('Block added.'));
  return e;
}

export function blockAt(dur: number): void {
  const n = new Date();
  const from = Math.ceil((n.getHours() * 60 + n.getMinutes()) / 30) * 30;
  for (let i = 0; i < 7; i++) {
    const k = iso(ad(tdy(), i));
    const F = fs(k, dur, i ? 0 : from);
    if (F.length) {
      mkBlock(k, F[0][0], dur);
      after();
      twr();
      return;
    }
  }
  toast(tt('No free time found.'));
}

export function ftStop(): void {
  clearInterval(FT.iv);
  FT.run = 0;
}
export function ftSet(m: number, b: number): void {
  FT.m = m;
  FT.br = b;
  FT.left = m * 60;
  ftStop();
  pnR();
}
export function ftTick(): void {
  FT.left--;
  if (FT.left <= 0) {
    ftStop();
    beep();
    const m = FT.m;
    FT.left = m * 60;
    if (!FT.br) {
      const k = iso(tdy());
      S.fc[k] = (S.fc[k] || 0) + m;
      mkBlock(k, FT.t0, m);
      toast(tt('Session done! Saved as a focus block.'));
    }
    pnR();
    return;
  }
  const r = $('#ftr');
  if (r) {
    r.textContent = mmss(FT.left);
    r.parentElement?.style.setProperty('--p', (1 - FT.left / (FT.m * 60)) * 360 + 'deg');
  }
}
export function toggleNoise(): void {
  if (FT.no) {
    FT.no.stop();
    FT.no = null;
    pnR();
    return;
  }
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const c = (FT.ac = FT.ac || new AudioCtx());
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = l * 3.5;
    }
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = b;
    s.loop = true;
    g.gain.value = 0.5;
    s.connect(g);
    g.connect(c.destination);
    s.start();
    FT.no = s;
  } catch {
    // ignore
  }
  pnR();
}

function pF(): string {
  const fday = S.fc[iso(tdy())] || 0;
  return `<h3><em>${tt('Focus')}</em></h3><div class="fz"><div class="fr" style="--p:${(1 - FT.left / (FT.m * 60)) * 360}deg"><b id="ftr">${mmss(
    FT.left
  )}</b></div><div class="rw fcc">${[
    [25, 0],
    [50, 0],
    [15, 0],
    [5, 1],
    [10, 1],
  ]
    .map(([m, b]) => `<button class="pc ex${FT.m === m && FT.br === b ? ' on' : ''}" data-fm="${m}|${b}">${b ? tt('Break') + ' ' : ''}${tt('{0} min', m)}</button>`)
    .join('')}</div><div class="rw fcc"><button class="btn" data-fa="go">${FT.run ? tt('Pause') : tt('Start')}</button><button class="ib" data-fa="rs">${tt(
    'Reset'
  )}</button><button class="ib${FT.no ? ' on' : ''}" data-fa="no">${tt('Calm noise')}</button></div><p class="mu">${tt('Focused today')}: ${tt(
    '{0} min',
    fday
  )}</p></div>`;
}

function pI(): string {
  const T = tdy();
  const w0 = ws(T);
  const cnt = (k: string) => evOn(k).length;
  let wk = 0;
  for (let i = 0; i < 7; i++) wk += cnt(iso(ad(w0, i)));
  const H_arr = [...Array(84)].map((_, i) => {
    const k = iso(ad(w0, i - 77));
    return [k, cnt(k)] as const;
  });
  const mx = Math.max(1, ...H_arr.map((x) => x[1]));
  const wd = [0, 0, 0, 0, 0, 0, 0];
  H_arr.forEach(([k, c]) => (wd[(pd(k).getDay() + 6) % 7] += c));
  const f7 = [...Array(7)].reduce((a, _, i) => a + (S.fc[iso(ad(T, -i))] || 0), 0);
  const dn = S.ev.filter((e) => e.type === 'task' && e.done).length;
  const op = S.ev.filter((e) => e.type === 'task' && !e.done).length;
  const bm = Math.max(1, ...wd);
  const kc = (n: string | number, l: string) => `<div class="kc"><b>${n}</b><span>${l}</span></div>`;
  return `<h3><em>${tt('Insights')}</em></h3><div class="kg">${kc(wk, tt('Items this week'))}${kc(dn + '/' + (dn + op), tt('Tasks done'))}${kc(
    tt('{0} min', f7),
    tt('Focus this week')
  )}${kc(DN[wd.indexOf(Math.max(...wd))], tt('Busiest day'))}</div><h4>${tt('Events per weekday')}</h4><div class="bars">${wd
    .map((v, i) => `<div><i style="height:${Math.round((v / bm) * 100)}%"></i><u>${DN[i]}</u></div>`)
    .join('')}</div><h4>${tt('Last 12 weeks')}</h4><div class="hm">${H_arr.map(
    ([k, c]) => `<i title="${k}: ${c}" style="opacity:${c ? 0.25 + (0.75 * c) / mx : 0.08}"></i>`
  ).join('')}</div>`;
}

function pC(): string {
  const T = iso(tdy());
  const L = up(366)
    .filter(([, e]) => e.type === 'celebration' || (e.type === 'task' && !e.done) || e.star)
    .filter(([, e], i, a) => a.findIndex((y) => y[1] === e) === i)
    .slice(0, 24);
  return (
    `<h3><em>${tt('Countdown')}</em></h3>` +
    (L.length
      ? `<div class="kg">${L.map(([k, e]) => {
          const n = Math.round((pd(k).getTime() - pd(T).getTime()) / 864e5);
          return `<div class="kc" data-e="${e.id}" style="--c:${clr(e)}"><b>${n || tt('today')}</b><span>${
            n ? tt(n === 1 ? 'day' : 'days') : '&nbsp;'
          }</span><em>${e.star ? '★ ' : ''}${esc(e.title)}</em><small>${fm(k)}</small></div>`;
        }).join('')}</div>`
      : `<p class="mu">${tt('Nothing to count down to yet. Add a celebration or a task.')}</p>`)
  );
}

export function pnR(): void {
  const p = $('#pn2');
  if (!p) return;
  const map: Record<string, () => string> = { focus: pF, ins: pI, cd: pC };
  if (map[runtimeCtx.TAB]) p.innerHTML = map[runtimeCtx.TAB]();
}

// Habits Drawer (#tw)
export function twr(): void {
  S.hb = S.hb || [];
  const T = iso(tdy());
  const d = S.dy[T] || { m: -1, w: 0 };
  const L = [...evOn(T)].sort((a, b) => ((a.time || '') < (b.time || '') ? -1 : 1));
  const b = bds()[0];
  const tkCount = S.ev.filter((e) => e.type === 'task' && !e.done).length;
  const wk = [...Array(7)].map((_, i) => iso(ad(ws(tdy()), i)));
  const tw = $('#tw');
  if (!tw) return;
  tw.innerHTML = `<div class="fsh"><h3>${tt('Habits')}</h3><button class="ib" data-fsx>${tt('Close')}</button></div><h3 style="font-size:20px;margin:0 0 6px">${ld(
    tdy(),
    { weekday: 'long', day: 'numeric', month: 'long' }
  )}</h3>${
    L.length
      ? L.slice(0, 6)
          .map((e) => `<div class="tr" data-e="${e.id}" style="cursor:pointer"><b style="font-weight:500;min-width:48px;color:var(--mu)">${e.time || '·'}</b><span>${esc(e.title)}</span></div>`)
          .join('')
      : `<p class="mu">${tt('Nothing planned for {0}.', tt('Today').toLowerCase())}</p>`
  }<h4>${tt('Mood')}</h4><div class="md2">${MD.map(
    (m, i) => `<button data-tm="${i}" title="${tt(MN[i])}" class="${d.m === i ? 'on' : ''}">${m}</button>`
  ).join('')}</div><div class="tr"><span>${tt('Water')}</span><button class="ib" data-tw="-1">−</button><b>${d.w || 0}</b><button class="ib" data-tw="1">+</button></div><h4>${tt(
    'Habits'
  )}</h4>${S.hb
    .map(
      (h) =>
        `<div class="tr"><input type="checkbox" data-hc="${h.id}"${h.d && h.d[T] ? ' checked' : ''}><span>${esc(
          h.n
        )}</span><button class="ib" data-hg="${h.id}">${wk.filter((k) => h.d && h.d[k]).length}/${h.g}</button><u data-hx="${h.id}" style="cursor:pointer;opacity:.5">×</u></div>`
    )
    .join('')}<div class="tr"><input id="hn" placeholder="${tt('New habit')}" maxlength="30" style="flex:1;min-width:0;padding:8px 12px;border-radius:12px;border:1px solid var(--ln);background:var(--cd);color:inherit"><button class="ib" data-ha>+</button></div>${sugHtml(
    1
  )}<h4>${tt('Time block')}</h4><div class="rw" style="margin:0"><button class="ib" data-bt="30">${tt('30 min')}</button><button class="ib" data-bt="60">${tt('1 h')}</button><button class="ib" data-bt="120">${tt('2 h')}</button></div>${
    b ? `<p class="mu sm" style="margin-top:14px">${tt('Birthday')}: ${esc(b[1])} · ${fm(b[0])}</p>` : ''
  }<p class="mu sm">${tkCount} ${tt('Open tasks:').replace(/[:：]/g, '')}</p>`;
}

// Modals: Calendar Edit, Profile, Shortcuts, Tour, Export
let CK: any = null;
let CKC = '';
export function calEdit(id: string): void {
  CK = S.cals.find((c) => c.id === id);
  if (!CK) return;
  CKC = CK.color;
  const cm = $('#cm');
  if (!cm) return;
  cm.innerHTML = `<div class="mdl" style="width:min(420px,100%)"><h3>${tt('Edit calendar')}</h3><input class="tt" id="cm-n" style="font-size:22px" maxlength="20" value="${esc(
    CK.name
  )}"><div class="sh">${tt('Color')}</div><div class="rw" id="cm-s">${PAL.map(
    (c) => `<button class="sw${c === CKC ? ' on' : ''}" data-k="${c}" style="background:${c}" aria-label="${c}"></button>`
  ).join('')}<input type="color" id="cm-c" value="${CKC}"></div><div class="rw"><button class="ib" id="cm-x">${tt('Close')}</button><span style="flex:1"></span><button class="btn" id="cm-ok">${tt(
    'Save'
  )}</button></div></div>`;
  cm.classList.add('on');
  $<HTMLInputElement>('#cm-n')?.focus();
}
export function calSave(): void {
  const n = $<HTMLInputElement>('#cm-n')?.value.trim();
  if (!n) return $<HTMLInputElement>('#cm-n')?.focus();
  CK.name = n;
  CK.color = CKC;
  $('#cm')?.classList.remove('on');
  CK = null;
  after();
}
export function setCalColor(c: string): void {
  CKC = c;
}

export function pfOpen(): void {
  const p = S.pf;
  const pf = $('#pf');
  if (!pf) return;
  pf.innerHTML = `<div class="mdl" style="width:min(420px,100%)"><div class="pfa big" id="pfb" style="background:${p.c}">${esc(
    (p.n || 'L')[0].toUpperCase()
  )}</div><h3>${p.n ? tt('Hello, {0}!', esc(p.n)) : tt('Edit profile')}</h3><div class="sh">${tt('Name')}</div><input id="pfn" maxlength="30" value="${esc(
    p.n
  )}" style="width:100%"><div class="sh">${tt('Motto')}</div><input id="pfm" maxlength="60" value="${esc(p.m)}" style="width:100%"><div class="sh">${tt(
    'Color'
  )}</div><div class="rw" id="pfs">${PAL.map((c) => `<button class="sw${c === p.c ? ' on' : ''}" data-k="${c}" style="background:${c}"></button>`).join(
    ''
  )}</div><div class="rw"><button class="ib" id="pfx">${tt('Close')}</button><span style="flex:1"></span><button class="btn" id="pfok">${tt('Save')}</button></div></div>`;
  pf.classList.add('on');
  $<HTMLInputElement>('#pfn')?.focus();
}

export function shHelp(): void {
  const K = $('#kb');
  if (!K) return;
  const R = [
    ['D W M Y A', [tt('Day'), tt('Week'), tt('Month'), tt('Year'), tt('Agenda')].join(' · ')],
    ['T', tt('Go to today')],
    ['J K', tt('Previous / next')],
    ['G', tt('Go to date')],
    ['Ctrl + K', tt('Ask Mangosoft')],
    ['?', tt('Show this help')],
  ];
  K.innerHTML = `<div class="mdl" style="width:min(460px,100%)"><h3>${tt('Keyboard shortcuts')}</h3>${R.map(
    (r) => `<div class="rw"><kbd>${r[0]}</kbd><span>${r[1]}</span></div>`
  ).join('')}<div class="rw"><span style="flex:1"></span><button class="ib" id="kb-x">${tt('Close')}</button></div></div>`;
  K.classList.add('on');
}

const TR = [
  { h: 'Welcome to Lavender', p: 'The calendar that listens. Here is a 30-second look around.' },
  { s: '#tabs [data-p="ms"]', h: 'Mangosoft', p: 'Choose type, day, name and more on the bar, or ask yakisoba-1 for summaries and conflict fixes.' },
  { s: '#views', h: 'Four ways to see time', p: 'Day, week, month, year and a running agenda. Click any day number to zoom in, or press D, W, M, Y.' },
  { s: '#opt', h: 'Everything in one place', p: 'Calendars, themes, language, data and more live in Settings. Your calendar always keeps the full screen.' },
  { s: '#twb', h: 'Your day at a glance', p: 'Habits opens your day at a glance: events, mood, water, habits and quick time blocks.' },
  { s: '#view', h: 'Click anywhere to create', p: 'Click a day or an hour to start an event. Inside every event you get notes blocks: headings, text, checklists and reminders.' },
  { s: '#qbtn', h: 'Quests', p: 'Monthly and milestone missions teach you Lavender and grow your level. Pick ideas to add in one click.' },
];

export function endTour(): void {
  $$('.dd-wrap.open').forEach((w) => w.classList.remove('open'));
  ['#tov', '#spot', '#tip'].forEach((s) => {
    const el = $(s);
    if (el) el.style.display = 'none';
  });
  S.tr = 1;
  save();
}

export function tour(i: number): void {
  const s = TR[i];
  if (!s) return endTour();
  $('#side')?.classList.remove('open');
  $$('.dd-wrap.open').forEach((w) => w.classList.remove('open'));
  const tov = $('#tov');
  const sp = $('#spot');
  const tp = $('#tip');
  if (!tov || !sp || !tp) return;
  tov.style.display = 'block';
  const el = s.s ? $(s.s) : null;
  const parentDd = el?.closest('.dd-wrap');
  if (parentDd) parentDd.classList.add('open');
  const r = el && (el as HTMLElement).getBoundingClientRect().width > 0 ? el.getBoundingClientRect() : null;
  sp.style.display = 'block';
  if (r) {
    sp.style.left = r.left - 6 + 'px';
    sp.style.top = r.top - 6 + 'px';
    sp.style.width = r.width + 12 + 'px';
    sp.style.height = r.height + 12 + 'px';
  } else {
    sp.style.left = '50%';
    sp.style.top = '50%';
    sp.style.width = '0px';
    sp.style.height = '0px';
  }
  tp.innerHTML = `<h3>${tt(s.h)}</h3><p>${tt(s.p)}</p><div class="rw"><span class="mu sm">${i + 1} / ${TR.length}</span><span style="flex:1"></span><button class="ib" id="tk">${tt(
    'Skip'
  )}</button><button class="btn" id="tn">${tt(i === TR.length - 1 ? 'Start planning' : 'Next')}</button></div>`;
  const w = Math.min(340, innerWidth - 24);
  tp.style.display = 'block';
  tp.style.width = w + 'px';
  const h = tp.offsetHeight;
  let x = (innerWidth - w) / 2;
  let y = (innerHeight - h) / 2;
  if (r) {
    x = Math.max(12, Math.min(r.left, innerWidth - w - 12));
    if (r.height > innerHeight * 0.5) y = r.top + 90;
    else {
      y = r.bottom + 16;
      if (y + h > innerHeight - 12) y = r.top - h - 16;
    }
  }
  tp.style.left = x + 'px';
  tp.style.top = Math.max(12, y) + 'px';
  const tn = $('#tn');
  const tk = $('#tk');
  if (tn) tn.onclick = () => tour(i + 1);
  if (tk) tk.onclick = endTour;
}

// Export / Import Helpers
export function dlf(n: string, t: string, ty = 'text/plain'): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([t], { type: ty }));
  a.download = n;
  a.click();
}

export function icsOut(ev: any[], fn?: string): void {
  const z = (s: string) => s.replace(/-/g, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lavender//EN'];
  ev.forEach((e) => {
    const dt = e.time
      ? `;TZID=UTC:${z(e.start)}T${e.time.replace(':', '')}00`
      : `;VALUE=DATE:${z(e.start)}`;
    const de = e.time
      ? `;TZID=UTC:${z(e.end)}T${(e.et || e.time).replace(':', '')}00`
      : `;VALUE=DATE:${z(iso(ad(pd(e.end), 1)))}`;
    L.push('BEGIN:VEVENT', `UID:${e.id}@lavender`, `SUMMARY:${e.title}`, `DTSTART${dt}`, `DTEND${de}`);
    if (e.loc) L.push(`LOCATION:${e.loc}`);
    if (e.rep) L.push(`RRULE:FREQ=${({ d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' } as any)[e.rep]}`);
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  dlf(fn || 'lavender.ics', L.join('\r\n'), 'text/calendar');
}

export function icsIn(txt: string): void {
  const u = txt.replace(/\r\n[ \t]/g, '').split('BEGIN:VEVENT');
  u.shift();
  let n = 0;
  u.forEach((b) => {
    const g = (k: string) => (b.match(new RegExp(`^${k}(?:;[^:]*)?:(.*)$`, 'm')) || [])[1]?.trim() || '';
    const sum = g('SUMMARY');
    const ds = g('DTSTART');
    if (!sum || !ds) return;
    const m = ds.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/);
    if (!m) return;
    const st = `${m[1]}-${m[2]}-${m[3]}`;
    const de = g('DTEND').match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/);
    const tm = m[4] ? `${m[4]}:${m[5]}` : '';
    let en = st;
    let et = '';
    if (de) {
      const k = `${de[1]}-${de[2]}-${de[3]}`;
      if (de[4]) {
        en = k;
        et = `${de[4]}:${de[5]}`;
      } else en = iso(ad(pd(k), -1)) >= st ? iso(ad(pd(k), -1)) : st;
    }
    const loc = g('LOCATION');
    const rr = (g('RRULE').match(/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/) || [])[1];
    S.ev.push({
      id: nid(),
      title: sum.replace(/\\n/g, ' '),
      type: 'event',
      cal: ac().id,
      start: st,
      end: en,
      time: tm,
      et,
      rep: rr ? rr[0].toLowerCase() : '',
      loc,
      b: [],
      done: 0,
    });
    n++;
  });
  sv2();
  after();
  toast(tt('Imported {0} items', n));
}

export function weekImg(): void {
  const s = ws(runtimeCtx.cur);
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 820;
  const g = c.getContext('2d');
  if (!g) return;
  const bg = getComputedStyle(document.documentElement);
  const gr = g.createLinearGradient(0, 0, 1400, 820);
  gr.addColorStop(0, bg.getPropertyValue('--l1').trim() || '#0d0a1f');
  gr.addColorStop(1, bg.getPropertyValue('--l3').trim() || '#171230');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1400, 820);
  const ink = bg.getPropertyValue('--ink').trim() || '#fff';
  const acCol = bg.getPropertyValue('--ac').trim() || '#8b6bf0';
  g.fillStyle = ink;
  g.font = '700 32px sans-serif';
  g.fillText('lavender. · ' + title(), 40, 56);
  for (let i = 0; i < 7; i++) {
    const d = ad(s, i);
    const k = iso(d);
    const x = 40 + i * 190;
    g.fillStyle = 'rgba(255,255,255,.1)';
    g.fillRect(x, 86, 178, 690);
    g.fillStyle = ink;
    g.font = '700 18px sans-serif';
    g.fillText(DN[i] + ' ' + d.getDate(), x + 12, 118);
    evOn(k)
      .slice(0, 8)
      .forEach((e, j) => {
        const y = 142 + j * 64;
        g.fillStyle = clr(e) || acCol;
        g.fillRect(x + 10, y, 158, 52);
        g.fillStyle = '#fff';
        g.font = '600 14px sans-serif';
        g.fillText((e.time ? e.time + ' ' : '') + e.title.slice(0, 16), x + 16, y + 31);
      });
  }
  c.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'lavender-week.png';
    a.click();
  });
}

export { applyBg, trStatic };
