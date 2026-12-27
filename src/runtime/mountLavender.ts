import { getMonthlySuggestions } from '../logic/calendarLogic';
import { EXS, LG, LN, TY, fm, initLang, ld, setLang, trStatic, tt } from './i18nAndNlp';
import { MB, MBS, lxEx, mbGo, mbR, mbU, msRun, sgAdd, sgDismiss, undoN, vaultTick } from './mangosoftEngine';
import {
  $,
  $$,
  COL,
  PAL,
  S,
  ac,
  ad,
  applyBg,
  applyFont,
  cln,
  edy,
  esc,
  evOn,
  iso,
  loadState,
  mn,
  nid,
  pd,
  runtimeCtx,
  save,
  tdy,
  toast,
  ws,
} from './state';
import {
  FT,
  after,
  bksHtml,
  blockAt,
  calEdit,
  calSave,
  checkQ,
  closeModal,
  dlf,
  endTour,
  ftSet,
  ftStop,
  ftTick,
  icsIn,
  icsOut,
  nw,
  openModal,
  pfOpen,
  pnR,
  qp,
  rD,
  rDL,
  render,
  setCalColor,
  shHelp,
  side,
  step,
  strip,
  sv,
  toggleNoise,
  tour,
  twr,
  weekImg,
} from './viewsAndPanels';

export function mountLavender(): () => void {
  loadState();

  const on = <K extends keyof WindowEventMap>(
    target: Window | Document | Element | null,
    type: K | string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) => {
    if (!target) return;
    target.addEventListener(type as string, listener, options);
    cleanups.push(() => target.removeEventListener(type as string, listener, options));
  };

  const cleanups: Array<() => void> = [];
  const intervals: number[] = [];

  // Sync undo/redo history for calendar view
  let UH: string[] = [JSON.stringify(S.ev)];
  let UI = 0;

  const afterWithHistory = () => {
    after();
    const j = JSON.stringify(S.ev);
    if (j !== UH[UI]) {
      UH.splice(UI + 1);
      UH.push(j);
      if (UH.length > 50) {
        UH.shift();
      }
      UI = UH.length - 1;
    }
    pnR();
  };

  const hist = (d: number) => {
    const i = UI + d;
    if (i < 0 || i >= UH.length) {
      toast(tt('Nothing to undo.'));
      return;
    }
    UI = i;
    S.ev = JSON.parse(UH[i]);
    save();
    render();
    pnR();
    toast(tt(d < 0 ? 'Undone' : 'Redone'));
  };

  const rp = () => {
    if (runtimeCtx.TAB === 'diary') rD();
    if (runtimeCtx.TAB === 'ms') mbR();
    if (['focus', 'ins', 'cd'].includes(runtimeCtx.TAB)) pnR();
    lxEx();
  };

  const pv = () => {
    const ai = $<HTMLInputElement>('#ai');
    const pvEl = $('#pv');
    if (!ai || !pvEl) return;
    const v = ai.value.trim();
    const exList = EXS[S.lang] || EXS.en;
    if (!v) {
      pvEl.innerHTML = exList.map((x) => `<span class="pc ex" data-x="${esc(x)}">${esc(x)}</span>`).join('');
      return;
    }
  };

  // Wire circular context callbacks
  runtimeCtx.renderFn = render;
  runtimeCtx.rpFn = rp;
  runtimeCtx.afterFn = afterWithHistory;
  runtimeCtx.openFn = openModal;
  runtimeCtx.closeFn = closeModal;
  runtimeCtx.mbRFn = mbR;
  runtimeCtx.pvFn = pv;
  runtimeCtx.pnRFn = pnR;
  runtimeCtx.twrFn = twr;
  runtimeCtx.lxExFn = lxEx;
  runtimeCtx.vaultTickFn = vaultTick;
  runtimeCtx.shHelpFn = shHelp;

  const sv2 = () => {
    save();
    checkQ();
  };

  const closeAllDropdowns = (except?: Element | null) => {
    $$('.dd-wrap.open').forEach((w) => {
      if (w !== except) w.classList.remove('open');
    });
  };

  const enter = () => {
    document.body.classList.add('app');
    S.en = 1;
    save();
    render();
    if (!S.tr) setTimeout(() => tour(0), 420);
  };

  const goHome = () => {
    document.body.classList.remove('app');
    S.en = 0;
    save();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tab = (p: 'cal' | 'focus' | 'ms' | 'diary' | 'ins' | 'cd') => {
    runtimeCtx.TAB = p;
    const appEl = $('#app');
    if (appEl) appEl.dataset.tab = p;
    $$('#tabs [data-p]').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.p === p));
    const moreBtn = $('#more-tabs-btn');
    const moreLbl = $('#more-tabs-lbl');
    const inMore = ['diary', 'focus', 'ins', 'cd'].includes(p);
    if (moreBtn) moreBtn.classList.toggle('on', inMore);
    if (moreLbl) {
      const lblMap: Record<string, string> = {
        diary: 'Diary',
        focus: 'Focus',
        ins: 'Insights',
        cd: 'Countdown',
      };
      moreLbl.textContent = inMore ? tt(lblMap[p]) : tt('Apps');
    }
    closeAllDropdowns();
    rp();
  };

  // Dropdown toggle handler
  on(document, 'click', (e) => {
    const t = e.target as HTMLElement;
    const ddBtn = t.closest('.dd-btn');
    if (ddBtn) {
      const wrap = ddBtn.closest('.dd-wrap');
      if (wrap) {
        const willOpen = !wrap.classList.contains('open');
        closeAllDropdowns(wrap);
        wrap.classList.toggle('open', willOpen);
      }
      return;
    }
    if (!t.closest('.dd-wrap')) {
      closeAllDropdowns();
    }
  });

  // Landing & App shell triggers
  on($('#land'), 'click', (e) => {
    const t = e.target as HTMLElement;
    const lxl = t.closest<HTMLElement>('[data-lxl]');
    if (lxl && lxl.dataset.lxl) {
      setLang(lxl.dataset.lxl);
      return;
    }
    const lxsug = t.closest<HTMLElement>('[data-lxsug]');
    if (lxsug && lxsug.dataset.lxsug !== undefined) {
      const idx = +lxsug.dataset.lxsug;
      const now = tdy();
      const y = now.getFullYear();
      const m = now.getMonth();
      const sg = getMonthlySuggestions(m)[idx];
      if (!sg) return;
      const maxDay = new Date(y, m + 1, 0).getDate();
      const ds = iso(new Date(y, m, Math.min(maxDay, Math.max(1, sg.dayOffset || 15))));
      S.ev.push({
        id: nid(),
        title: tt(sg.title),
        type: sg.type,
        cal: ac().id,
        start: ds,
        end: ds,
        time: '',
        et: '',
        rep: '',
        b: [{ t: 'p', x: tt(sg.note), d: 0 }],
        done: 0,
      });
      sv2();
      afterWithHistory();
      toast(tt('Added!'));
      enter();
      tab('cal');
      runtimeCtx.cur = pd(ds);
      render();
      return;
    }
    if (t.closest('[data-open]')) {
      enter();
      return;
    }
    const lp = t.closest<HTMLElement>('[data-lxp]');
    if (lp) {
      enter();
      setTimeout(() => {
        tab('ms');
        Object.assign(MB, {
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
        });
        const item = lp.dataset.lxp;
        if (item !== undefined) {
          import('./mangosoftEngine').then(({ LXP }) => {
            const preset = LXP[+item];
            if (preset) {
              Object.assign(MB, preset[1]());
              mbR();
              const i = $<HTMLInputElement>('#mbn');
              if (i) i.focus();
            }
          });
        }
      }, 60);
    }
  });

  on($('#app'), 'click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-home]')) {
      goHome();
      return;
    }
    const tabBtn = t.closest<HTMLElement>('[data-p]');
    if (tabBtn && tabBtn.dataset.p) {
      tab(tabBtn.dataset.p as any);
      return;
    }
    const vBtn = t.closest<HTMLElement>('[data-v]');
    if (vBtn && vBtn.dataset.v) {
      sv(vBtn.dataset.v as any);
      closeAllDropdowns();
      return;
    }
  });

  // Topbar controls
  on($('#pr'), 'click', () => step(-1));
  on($('#nx'), 'click', () => step(1));
  on($('#td'), 'click', () => {
    runtimeCtx.FL = 1;
    runtimeCtx.cur = tdy();
    render();
  });
  on($('#gd'), 'change', (e) => {
    const inp = e.target as HTMLInputElement;
    if (inp.value) {
      runtimeCtx.cur = pd(inp.value);
      runtimeCtx.FL = 1;
      render();
      inp.value = '';
      closeAllDropdowns();
    }
  });

  // Language selectors
  on($('#lgn'), 'change', (e) => setLang((e.target as HTMLSelectElement).value));
  on($('#lgx'), 'change', (e) => setLang((e.target as HTMLSelectElement).value));

  // Quick display toggles inside Tools & Views dropdowns
  const updateQuickToolStates = () => {
    const h12b = $('#h12-btn');
    if (h12b) h12b.classList.toggle('on', Boolean(S.h12));
    const stb = $('#star-btn');
    if (stb) stb.classList.toggle('on', Boolean(S.sf));
    const wdb = $('#wd-btn');
    if (wdb) wdb.classList.toggle('on', Boolean(S.wd));
    const mob = $('#mo-btn');
    if (mob) mob.classList.toggle('on', Boolean(S.mo));
    const spb = $('#sp-btn');
    if (spb) spb.classList.toggle('on', Boolean(S.sp));
  };

  on($('#h12-btn'), 'click', () => {
    S.h12 = S.h12 ? 0 : 1;
    sv2();
    render();
    if (runtimeCtx.TAB === 'ms') mbR();
    updateQuickToolStates();
  });
  on($('#star-btn'), 'click', () => {
    S.sf = S.sf ? 0 : 1;
    sv2();
    render();
    updateQuickToolStates();
  });
  on($('#wd-btn'), 'click', () => {
    S.wd = S.wd ? 0 : 1;
    sv2();
    render();
    updateQuickToolStates();
  });
  on($('#mo-btn'), 'click', () => {
    S.mo = S.mo ? 0 : 1;
    sv2();
    render();
    updateQuickToolStates();
  });
  on($('#sp-btn'), 'click', () => {
    S.sp = S.sp ? 0 : 1;
    sv2();
    render();
    updateQuickToolStates();
  });

  // Strip Undo / Redo
  on($('#strip'), 'click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-h]');
    if (b && b.dataset.h) hist(+b.dataset.h);
  });

  // Search (#sq / #sr)
  on($('#sq'), 'input', (e) => {
    const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
    const r = $('#sr');
    if (!r) return;
    if (!q) {
      r.classList.remove('on');
      r.innerHTML = '';
      return;
    }
    const M = S.ev
      .filter((ev) => (ev.title + ' ' + (ev.loc || '') + ' ' + ev.b.map((x) => x.x).join(' ')).toLowerCase().includes(q))
      .slice(0, 12);
    r.innerHTML = M.length
      ? M.map(
          (ev) =>
            `<div data-e="${ev.id}"><b>${esc(ev.title)}</b><br><span class="mu sm">${fm(ev.start)}${ev.time ? ' · ' + ev.time : ''}</span></div>`
        ).join('')
      : `<div class="mu sm">${tt('No matches')}</div>`;
    r.classList.add('on');
  });
  on($('#sr'), 'click', (e) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>('[data-e]');
    if (!d || !d.dataset.e) return;
    const ev = S.ev.find((x) => x.id === d.dataset.e);
    if (!ev) return;
    runtimeCtx.cur = pd(ev.start);
    render();
    openModal(ev.id);
    $('#sr')?.classList.remove('on');
    const sq = $<HTMLInputElement>('#sq');
    if (sq) sq.value = '';
  });
  on(document, 'click', (e) => {
    if (!(e.target as HTMLElement).closest('.sqw')) $('#sr')?.classList.remove('on');
  });

  // View Grid (#view) click, drag & drop, context menu
  let DG: { id: string; from: string } | null = null;
  let CXE: any = null;
  const viewEl = $('#view');

  on(viewEl, 'click', (e) => {
    const t = e.target as HTMLElement;
    const ch = t.closest<HTMLElement>('.ch[data-e]');
    if (ch && ch.dataset.e) {
      openModal(ch.dataset.e);
      return;
    }
    const go = t.closest<HTMLElement>('[data-go]');
    if (go && go.dataset.go) {
      runtimeCtx.FL = 1;
      runtimeCtx.cur = pd(go.dataset.go);
      sv('day');
      return;
    }
    const mo = t.closest<HTMLElement>('[data-m]');
    if (mo && mo.dataset.m !== undefined) {
      runtimeCtx.FL = 1;
      runtimeCtx.cur = new Date(runtimeCtx.cur.getFullYear(), +mo.dataset.m, 1);
      sv('month');
      return;
    }
    const mc = t.closest<HTMLElement>('.mc[data-d], .ac[data-d]');
    if (mc && mc.dataset.d) {
      nw(mc.dataset.d);
      return;
    }
    const dc = t.closest<HTMLElement>('.dc[data-t]');
    if (dc && dc.dataset.d) {
      const rect = dc.getBoundingClientRect();
      const y = (e as MouseEvent).clientY - rect.top;
      const h = Math.max(0, Math.min(23, Math.floor((y / 46))));
      nw(dc.dataset.d, String(h).padStart(2, '0') + ':00');
    }
  });

  on(viewEl, 'dragstart', (e) => {
    const de = e as DragEvent;
    const t = de.target as HTMLElement;
    const c = t.closest<HTMLElement>('.ch[data-e]');
    const m = c?.closest<HTMLElement>('.mc[data-d]');
    if (c && m && c.dataset.e && m.dataset.d) {
      DG = { id: c.dataset.e, from: m.dataset.d };
      de.dataTransfer?.setData('text/plain', c.dataset.e);
      if (de.dataTransfer) de.dataTransfer.effectAllowed = 'move';
    }
  });

  on(viewEl, 'dragover', (e) => {
    if (DG && (e.target as HTMLElement).closest('.mc[data-d]')) e.preventDefault();
  });

  on(viewEl, 'drop', (e) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('.mc[data-d]');
    if (!c || !c.dataset.d || !DG) return;
    e.preventDefault();
    const ev = S.ev.find((x) => x.id === DG!.id);
    const dd = Math.round((pd(c.dataset.d).getTime() - pd(DG.from).getTime()) / 864e5);
    DG = null;
    if (!ev || !dd) return;
    ev.start = iso(ad(pd(ev.start), dd));
    ev.end = iso(ad(pd(ev.end), dd));
    sv2();
    afterWithHistory();
  });

  on(viewEl, 'contextmenu', (e) => {
    const me = e as MouseEvent;
    const c = (me.target as HTMLElement).closest<HTMLElement>('.ch[data-e]');
    const v = c && c.dataset.e ? S.ev.find((x) => x.id === c.dataset.e) : null;
    const CX = $('#ctx');
    if (!v || !CX) return;
    me.preventDefault();
    CXE = v;
    const rows: Array<[string, string]> = [
      ['o', 'Open'],
      ['s', v.star ? 'Unstar' : 'Star'],
      ['d', 'Duplicate'],
      ['t', 'Move to tomorrow'],
      ...(v.type === 'task' ? ([['k', 'Mark as done']] as Array<[string, string]>) : []),
      ['x', 'Delete'],
    ];
    CX.innerHTML = rows.map(([k, l]) => `<button data-cx="${k}">${tt(l)}</button>`).join('');
    CX.style.display = 'block';
    CX.style.left = Math.max(8, Math.min(me.clientX, window.innerWidth - CX.offsetWidth - 8)) + 'px';
    CX.style.top = Math.max(8, Math.min(me.clientY, window.innerHeight - CX.offsetHeight - 8)) + 'px';
  });

  on($('#ctx'), 'click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cx]');
    const CX = $('#ctx');
    if (!b || !CXE || !CX) return;
    const k = b.dataset.cx;
    const v = CXE;
    CX.style.display = 'none';
    if (k === 'o') openModal(v.id);
    else if (k === 's') {
      v.star = v.star ? 0 : 1;
      afterWithHistory();
    } else if (k === 'd') {
      S.ev.push({ ...cln(v), id: nid(), title: v.title + ' (' + tt('copy') + ')' });
      toast(tt('Duplicated'));
      afterWithHistory();
    } else if (k === 't') {
      v.start = iso(ad(pd(v.start), 1));
      v.end = iso(ad(pd(v.end), 1));
      toast(tt('Moved to tomorrow'));
      afterWithHistory();
    } else if (k === 'k') {
      v.done = 1;
      afterWithHistory();
    } else if (k === 'x') {
      S.ev = S.ev.filter((x) => x !== v);
      toast(tt('Deleted'));
      afterWithHistory();
    }
  });
  on(document, 'click', (e) => {
    const CX = $('#ctx');
    if (CX && !(e.target as HTMLElement).closest('#ctx')) CX.style.display = 'none';
  });
  on(window, 'scroll', () => {
    const CX = $('#ctx');
    if (CX) CX.style.display = 'none';
  }, true);

  // Event Editor Modal (#md)
  const mdEl = $('#md');
  const syncGcalHref = () => {
    const E = runtimeCtx.E;
    const mg = $<HTMLAnchorElement>('#m-g');
    if (!E || !mg) return;
    const z = (s: string) => s.replace(/-/g, '');
    const dates = E.time
      ? `${z(E.start)}T${E.time.replace(':', '')}00/${z(E.end)}T${(E.et || E.time).replace(':', '')}00`
      : `${z(E.start)}/${z(iso(ad(pd(E.end), 1)))}`;
    const txt = (E.b || []).map((b) => b.x).filter(Boolean).join('\n');
    mg.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      E.title || 'Event'
    )}&dates=${encodeURIComponent(dates)}&details=${encodeURIComponent(txt)}&location=${encodeURIComponent(E.loc || '')}`;
  };

  on(mdEl, 'input', (e) => {
    const E = runtimeCtx.E;
    if (!E) return;
    const t = e.target as HTMLElement;
    if (t.id === 'm-t') E.title = (t as HTMLInputElement).value;
    else if (t.id === 'm-l') E.loc = (t as HTMLInputElement).value;
    else if (t.id === 'm-s') {
      E.start = (t as HTMLInputElement).value;
      if (E.end < E.start) {
        E.end = E.start;
        const me = $<HTMLInputElement>('#m-e');
        if (me) me.value = E.end;
      }
    } else if (t.id === 'm-e') {
      E.end = (t as HTMLInputElement).value;
      if (E.end < E.start) E.start = E.end;
    } else if (t.id === 'm-ti') E.time = (t as HTMLInputElement).value;
    else if (t.id === 'm-et') E.et = (t as HTMLInputElement).value;
    else if (t.classList.contains('bx')) {
      const idx = +(t.closest<HTMLElement>('.bk')?.dataset.i || 0);
      if (E.b[idx]) E.b[idx].x = t.innerText;
    }
    syncGcalHref();
    save();
  });

  on(mdEl, 'change', (e) => {
    const E = runtimeCtx.E;
    if (!E) return;
    const t = e.target as HTMLElement;
    if (t.id === 'm-c') E.cal = (t as HTMLSelectElement).value;
    else if (t.id === 'm-r') E.rep = (t as HTMLSelectElement).value;
    else if (t.id === 'm-rm') E.rm = (t as HTMLSelectElement).value;
    else if (t.id === 'm-d') E.done = (t as HTMLInputElement).checked ? 1 : 0;
    else if ((t as HTMLInputElement).dataset.ck !== undefined) {
      const bk = t.closest<HTMLElement>('.bk');
      const idx = +(bk?.dataset.i || 0);
      if (E.b[idx]) {
        E.b[idx].d = (t as HTMLInputElement).checked ? 1 : 0;
        bk?.classList.toggle('dd', Boolean(E.b[idx].d));
      }
    }
    sv2();
    syncGcalHref();
  });

  on(mdEl, 'click', async (e) => {
    const t = e.target as HTMLElement;
    if (t.id === 'md') {
      closeModal();
      return;
    }
    const E = runtimeCtx.E;
    if (!E) return;
    if (t.id === 'm-ok') {
      closeModal();
      return;
    }
    if (t.id === 'm-x') {
      if (!t.dataset.cf) {
        t.dataset.cf = '1';
        t.textContent = tt('Sure?');
        return;
      }
      S.ev = S.ev.filter((x) => x !== E);
      runtimeCtx.draft = null;
      closeModal();
      toast(tt('Deleted'));
      return;
    }
    if (t.id === 'm-st') {
      E.star = E.star ? 0 : 1;
      t.textContent = (E.star ? '★ ' : '☆ ') + tt('Star');
      sv2();
      return;
    }
    if (t.id === 'm-sh') {
      const txt = [
        E.title,
        fm(E.start) + (E.end !== E.start ? ' – ' + fm(E.end) : '') + (E.time ? ' · ' + E.time + (E.et ? '–' + E.et : '') : ''),
        E.loc,
        ...(E.b || []).map((b) => b.x).filter((x) => x && x.trim()),
      ]
        .filter(Boolean)
        .join('\n');
      if (navigator.share) {
        try {
          await navigator.share({ title: E.title, text: txt });
          return;
        } catch {
          // fallback clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(txt);
        toast(tt('Copied to clipboard'));
      } catch {
        dlf('event.txt', txt);
      }
      return;
    }
    if (t.id === 'm-ics') {
      icsOut([E], (E.title || 'event') + '.ics');
      return;
    }
    if (t.id === 'm-dup') {
      S.ev.push({ ...cln(E), id: nid(), title: E.title + ' (' + tt('copy') + ')' });
      toast(tt('Duplicated'));
      closeModal();
      return;
    }
    if (t.id === 'm-tom') {
      E.start = iso(ad(pd(E.start), 1));
      E.end = iso(ad(pd(E.end), 1));
      toast(tt('Moved to tomorrow'));
      closeModal();
      return;
    }
    const c10 = t.closest<HTMLElement>('[data-c10]');
    if (c10) {
      const val = c10.dataset.c10 || '';
      if (val) E.col = val;
      else delete E.col;
      $$('#m-col .sw10').forEach((s) => s.classList.toggle('on', (s as HTMLElement).dataset.c10 === val));
      sv2();
      return;
    }
    const tyBtn = t.closest<HTMLElement>('#m-ty [data-k]');
    if (tyBtn && tyBtn.dataset.k) {
      E.type = tyBtn.dataset.k as any;
      $$('#m-ty button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.k === E.type));
      const dw = $('#m-dw');
      if (dw) dw.style.display = E.type === 'task' ? 'flex' : 'none';
      sv2();
      return;
    }
    const addBlk = t.closest<HTMLElement>('[data-a]');
    if (addBlk && addBlk.dataset.a) {
      E.b.push({ t: addBlk.dataset.a, x: '', d: 0 });
      const bks = $('#bks');
      if (bks) {
        bks.innerHTML = bksHtml(E);
        const allBx = $$('#bks .bx');
        (allBx[allBx.length - 1] as HTMLElement)?.focus();
      }
      sv2();
      return;
    }
    const opBtn = t.closest<HTMLElement>('[data-op]');
    if (opBtn && opBtn.dataset.op) {
      const i = +(opBtn.closest<HTMLElement>('.bk')?.dataset.i || 0);
      const op = opBtn.dataset.op;
      if (op === 'r') E.b.splice(i, 1);
      else if (op === 'u' && i > 0) [E.b[i - 1], E.b[i]] = [E.b[i], E.b[i - 1]];
      else if (op === 'd' && i < E.b.length - 1) [E.b[i + 1], E.b[i]] = [E.b[i], E.b[i + 1]];
      const bks = $('#bks');
      if (bks) bks.innerHTML = bksHtml(E);
      sv2();
    }
  });

  // Quests Panel (#qp) + Monthly Suggestions one-click add
  on($('#qbtn'), 'click', () => {
    closeAllDropdowns();
    qp();
    $('#qp')?.classList.toggle('on');
  });
  on($('#qp'), 'click', (e) => {
    const t = e.target as HTMLElement;
    if (t.id === 'qx') {
      $('#qp')?.classList.remove('on');
      return;
    }
    const msug = t.closest<HTMLElement>('[data-msug]');
    if (msug && msug.dataset.msug !== undefined) {
      const idx = +msug.dataset.msug;
      const list = getMonthlySuggestions(runtimeCtx.cur.getMonth());
      const sg = list[idx];
      if (!sg) return;
      const y = runtimeCtx.cur.getFullYear();
      const m = runtimeCtx.cur.getMonth();
      const maxDay = new Date(y, m + 1, 0).getDate();
      const chosenDay = Math.min(maxDay, Math.max(1, sg.dayOffset || 15));
      const ds = iso(new Date(y, m, chosenDay));
      S.ev.push({
        id: nid(),
        title: tt(sg.title),
        type: sg.type,
        cal: ac().id,
        start: ds,
        end: ds,
        time: '',
        et: '',
        rep: '',
        b: [{ t: 'p', x: tt(sg.note), d: 0 }],
        done: 0,
      });
      toast(tt('Added!'));
      afterWithHistory();
      msug.textContent = '✓ ' + tt('Added!');
      msug.setAttribute('disabled', 'true');
    }
  });

  // Mangosoft (#ms)
  const msEl = $('#ms');
  on(msEl, 'input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.i) {
      MB[t.dataset.i] = t.value;
      mbU();
    }
  });
  on(msEl, 'change', (e) => {
    const t = e.target as HTMLSelectElement | HTMLInputElement;
    if (t.dataset.s && MBS[t.dataset.s]) {
      MBS[t.dataset.s](t.value);
      mbR();
    }
  });
  on(msEl, 'keydown', (e) => {
    const ke = e as KeyboardEvent;
    const t = ke.target as HTMLElement;
    if (ke.key === 'Enter' && t.id === 'mbn') {
      ke.preventDefault();
      mbGo();
    }
  });
  on(msEl, 'click', (e) => {
    const t = e.target as HTMLElement;
    const msq = t.closest<HTMLElement>('[data-msq]');
    if (msq && msq.dataset.msq) {
      const [a, q] = msq.dataset.msq.split(/:(.+)/);
      msRun({ steps: [{ tool: a === 'sum' ? 'sum' : 'read', args: { q } }] });
      return;
    }
    const mb = t.closest<HTMLElement>('[data-mb]');
    if (mb && mb.dataset.mb) {
      const a = mb.dataset.mb;
      if (a === 'go') mbGo();
      else if (a === 'un') undoN(1);
      else if (a === 'st') {
        const name = MB.nm?.trim() || MB.q?.trim() || `${tt(MB.m === 'create' ? 'Create' : 'Change')} · ${TY[MB.ty] || ''}`;
        S.mbp.push({ n: name.slice(0, 26), c: cln(MB) });
        S.mbp = S.mbp.slice(-8);
        save();
        mbR();
      } else if (a.startsWith('pl:')) {
        const idx = +a.split(':')[1];
        const p = S.mbp[idx];
        if (p) {
          Object.assign(MB, cln(p.c));
          mbR();
        }
      } else if (a.startsWith('pd:')) {
        const idx = +a.split(':')[1];
        S.mbp.splice(idx, 1);
        save();
        mbR();
      }
      return;
    }
    const evEl = t.closest<HTMLElement>('[data-e]');
    if (evEl && evEl.dataset.e) {
      openModal(evEl.dataset.e);
      return;
    }
    const altEl = t.closest<HTMLElement>('[data-alt]');
    if (altEl && altEl.dataset.alt) {
      const [id, k, tm] = altEl.dataset.alt.split('|');
      msRun({ steps: [{ tool: 'ev.move', args: { id, start: k, time: tm } }], trunc: 0 });
      return;
    }
    const sgEl = t.closest<HTMLElement>('[data-sg]');
    if (sgEl) {
      sgAdd(sgEl);
      return;
    }
    const sgxEl = t.closest<HTMLElement>('[data-sgx]');
    if (sgxEl) {
      sgDismiss(sgxEl);
      return;
    }
    if (t.closest('[data-msu]')) {
      undoN(1);
    }
  });

  // Diary (#pd)
  const pdEl = $('#pd');
  const resizePhoto = (f: File) =>
    new Promise<string>((res) => {
      const fr = new FileReader();
      fr.onload = () => {
        const i = new Image();
        i.onload = () => {
          const c = document.createElement('canvas');
          const m = Math.min(1, 900 / Math.max(i.width, i.height));
          c.width = i.width * m;
          c.height = i.height * m;
          c.getContext('2d')?.drawImage(i, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.72));
        };
        i.src = fr.result as string;
      };
      fr.readAsDataURL(f);
    });

  const TP_TEMPLATES = [
    ['Review', ['Highlight', 'Challenge', 'Tomorrow']],
    ['Meals', ['Breakfast', 'Lunch', 'Dinner']],
    ['Gratitude', ['Grateful for', 'Grateful for', 'Grateful for']],
  ] as const;

  on(pdEl, 'input', (e) => {
    const t = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (t.id === 'ds') {
      rDL();
      return;
    }
    const d = edy(runtimeCtx.DY);
    if (t.id === 'dt') {
      d.x = t.value;
      const wc = d.x.trim() ? d.x.trim().split(/\s+/).length : 0;
      const dwc = $('#dwc');
      if (dwc) dwc.textContent = tt('{0} words', wc);
    } else if (t.id === 'dg1') {
      d.g = t.value;
    } else if (t.id === 'ds1') {
      d.s = t.value;
    } else return;
    sv2();
    rDL();
  });

  on(pdEl, 'change', async (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.id === 'dd') {
      runtimeCtx.DY = t.value;
      rD();
      return;
    }
    if (t.id === 'de1') {
      edy(runtimeCtx.DY).e = +t.value;
      sv2();
      rDL();
      return;
    }
    if (t.id === 'df') {
      const files = [...((t as HTMLInputElement).files || [])];
      const d = edy(runtimeCtx.DY);
      for (const f of files) {
        const u = await resizePhoto(f);
        try {
          d.p.push(u);
          save();
        } catch {
          d.p.pop();
          toast(tt('Storage is full. Remove a photo.'));
        }
      }
      sv2();
      rD();
    }
  });

  on(pdEl, 'click', (e) => {
    const t = e.target as HTMLElement;
    const it = t.closest<HTMLElement>('[data-k]');
    if (it && it.dataset.k) {
      runtimeCtx.DY = it.dataset.k;
      rD();
      return;
    }
    const mBtn = t.closest<HTMLElement>('[data-m]');
    if (mBtn && mBtn.dataset.m !== undefined) {
      const d = edy(runtimeCtx.DY);
      const val = +mBtn.dataset.m;
      d.m = d.m === val ? -1 : val;
      sv2();
      rD();
      return;
    }
    const wBtn = t.closest<HTMLElement>('[data-w]');
    if (wBtn && wBtn.dataset.w !== undefined) {
      const d = edy(runtimeCtx.DY);
      d.w = Math.max(0, (d.w || 0) + +wBtn.dataset.w);
      sv2();
      rD();
      return;
    }
    const nBtn = t.closest<HTMLElement>('[data-n]');
    if (nBtn && nBtn.dataset.n !== undefined) {
      const n = +nBtn.dataset.n;
      runtimeCtx.DY = n ? iso(ad(pd(runtimeCtx.DY), n)) : iso(tdy());
      rD();
      return;
    }
    const tpBtn = t.closest<HTMLElement>('[data-tp]');
    if (tpBtn && tpBtn.dataset.tp !== undefined) {
      const tp = TP_TEMPLATES[+tpBtn.dataset.tp];
      const dtEl = $<HTMLTextAreaElement>('#dt');
      if (tp && dtEl) {
        const block = tp[1].map((l) => tt(l) + ': ').join('\n');
        dtEl.value = (dtEl.value ? dtEl.value.trimEnd() + '\n\n' : '') + block;
        edy(runtimeCtx.DY).x = dtEl.value;
        sv2();
        rD();
      }
      return;
    }
    const rmBtn = t.closest<HTMLElement>('[data-r]');
    if (rmBtn && rmBtn.dataset.r !== undefined) {
      edy(runtimeCtx.DY).p.splice(+rmBtn.dataset.r, 1);
      sv2();
      rD();
      return;
    }
    if (t.id === 'dx') {
      dlf('lavender-diary.json', JSON.stringify(S.dy, null, 2), 'application/json');
    }
  });

  // Focus, Insights, Countdown, Ecosystem (#pn2)
  on($('#pn2'), 'click', (e) => {
    const t = e.target as HTMLElement;
    const f = t.closest<HTMLElement>('[data-fm]');
    if (f && f.dataset.fm) {
      const [m, b] = f.dataset.fm.split('|');
      ftSet(+m, +b);
      return;
    }
    const a = t.closest<HTMLElement>('[data-fa]');
    if (a && a.dataset.fa) {
      const x = a.dataset.fa;
      if (x === 'go') {
        if (FT.run) ftStop();
        else {
          const n = new Date();
          FT.t0 = Math.max(0, n.getHours() * 60 + n.getMinutes() - Math.floor((FT.m * 60 - FT.left) / 60));
          FT.run = 1;
          FT.iv = setInterval(ftTick, 1000);
        }
        pnR();
      } else if (x === 'rs') {
        ftSet(FT.m, FT.br);
      } else {
        toggleNoise();
      }
      return;
    }
    const c = t.closest<HTMLElement>('[data-e]');
    if (c && c.dataset.e) {
      openModal(c.dataset.e);
    }
  });

  // Habits Drawer (#tw)
  on($('#twb'), 'click', () => {
    closeAllDropdowns();
    $('#side')?.classList.remove('open');
    twr();
    $('#tw')?.classList.toggle('open');
  });
  on($('#tw'), 'click', (e) => {
    const t = e.target as HTMLElement;
    const T = iso(tdy());
    if (t.closest('[data-fsx]')) {
      $('#tw')?.classList.remove('open');
      return;
    }
    const sg = t.closest<HTMLElement>('[data-sg]');
    if (sg) {
      sgAdd(sg);
      return;
    }
    const sgx = t.closest<HTMLElement>('[data-sgx]');
    if (sgx) {
      sgDismiss(sgx);
      return;
    }
    const ev = t.closest<HTMLElement>('[data-e]');
    if (ev && ev.dataset.e) {
      openModal(ev.dataset.e);
      return;
    }
    const tm = t.closest<HTMLElement>('[data-tm]');
    if (tm && tm.dataset.tm !== undefined) {
      const d = edy(T);
      d.m = d.m === +tm.dataset.tm ? -1 : +tm.dataset.tm;
      sv2();
      twr();
      return;
    }
    const twm = t.closest<HTMLElement>('[data-tw]');
    if (twm && twm.dataset.tw !== undefined) {
      const d = edy(T);
      d.w = Math.max(0, (d.w || 0) + +twm.dataset.tw);
      sv2();
      twr();
      return;
    }
    const hg = t.closest<HTMLElement>('[data-hg]');
    if (hg && hg.dataset.hg) {
      const h = S.hb.find((y) => y.id === hg.dataset.hg);
      if (h) {
        h.g = (h.g % 7) + 1;
        sv2();
        twr();
      }
      return;
    }
    const hx = t.closest<HTMLElement>('[data-hx]');
    if (hx && hx.dataset.hx) {
      S.hb = S.hb.filter((y) => y.id !== hx.dataset.hx);
      sv2();
      twr();
      return;
    }
    if (t.closest('[data-ha]')) {
      const hn = $<HTMLInputElement>('#hn');
      const v = hn?.value.trim();
      if (v) {
        S.hb.push({ id: nid(), n: v, g: 7, d: {} });
        sv2();
        twr();
      }
      return;
    }
    const bt = t.closest<HTMLElement>('[data-bt]');
    if (bt && bt.dataset.bt) {
      blockAt(+bt.dataset.bt);
    }
  });
  on($('#tw'), 'change', (e) => {
    const c = (e.target as HTMLElement).closest<HTMLInputElement>('[data-hc]');
    if (!c || !c.dataset.hc) return;
    const h = S.hb.find((x) => x.id === c.dataset.hc);
    if (!h) return;
    const T = iso(tdy());
    h.d = h.d || {};
    if (c.checked) h.d[T] = 1;
    else delete h.d[T];
    sv2();
    twr();
  });
  on($('#tw'), 'keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Enter' && (ke.target as HTMLElement).id === 'hn') {
      $<HTMLButtonElement>('#tw [data-ha]')?.click();
    }
  });

  // Settings Drawer (#side)
  on($('#opt'), 'click', () => {
    closeAllDropdowns();
    $('#tw')?.classList.remove('open');
    side();
    $('#side')?.classList.toggle('open');
  });

  const sideEl = $('#side');
  on(sideEl, 'click', async (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-sxc]')) {
      sideEl?.classList.remove('open');
      return;
    }
    if (t.closest('[data-pf]')) {
      pfOpen();
      return;
    }
    if (t.id === 'ncb') {
      const inp = $<HTMLInputElement>('#nc');
      const n = inp?.value.trim();
      if (n) {
        const c = { id: nid(), name: n, color: COL[S.cals.length % COL.length], on: 1 };
        S.cals.push(c);
        S.ac = c.id;
        sv2();
        afterWithHistory();
      }
      return;
    }
    const crCal = t.closest<HTMLElement>('.cr[data-c]');
    if (crCal && crCal.dataset.c) {
      const c = S.cals.find((x) => x.id === crCal.dataset.c);
      if (!c) return;
      if (t.hasAttribute('data-tg')) c.on = c.on ? 0 : 1;
      else if (t.hasAttribute('data-ed2')) {
        calEdit(c.id);
        return;
      } else if (t.hasAttribute('data-rm')) {
        if (S.cals.length > 1) {
          S.cals = S.cals.filter((x) => x !== c);
          if (S.ac === c.id) S.ac = S.cals[0].id;
        }
      } else {
        S.ac = c.id;
        c.on = 1;
      }
      sv2();
      afterWithHistory();
      return;
    }
    const crTy = t.closest<HTMLElement>('.cr[data-ty]');
    if (crTy && crTy.dataset.ty) {
      const k = crTy.dataset.ty;
      S.ty[k] = S.ty[k] ? 0 : 1;
      sv2();
      afterWithHistory();
      return;
    }
    const crZ = t.closest<HTMLElement>('.cr[data-z]');
    if (crZ && crZ.dataset.z) {
      const k = crZ.dataset.z as 'sp' | 'mo' | 'wd';
      S[k] = S[k] ? 0 : 1;
      sv2();
      afterWithHistory();
      updateQuickToolStates();
      return;
    }
    const bgBtn = t.closest<HTMLElement>('[data-bg]');
    if (bgBtn && bgBtn.dataset.bg) {
      S.bg = bgBtn.dataset.bg;
      sv2();
      applyBg();
      side();
      return;
    }
    const ftBtn = t.closest<HTMLElement>('[data-ft]');
    if (ftBtn && ftBtn.dataset.ft) {
      S.font = ftBtn.dataset.ft === 'cubed' ? 'cubed' : 'simple';
      sv2();
      applyFont();
      side();
      return;
    }
    if (t.closest('[data-wk]')) {
      weekImg();
      return;
    }
    if (t.closest('[data-pr]')) {
      sideEl?.classList.remove('open');
      setTimeout(() => window.print(), 150);
      return;
    }
    if (t.closest('[data-nt]')) {
      if (S.nt) S.nt = 0;
      else {
        if (window.Notification && Notification.permission === 'default') {
          try {
            await Notification.requestPermission();
          } catch {
            // ignore
          }
        }
        S.nt = 1;
      }
      sv2();
      side();
      return;
    }
    if (t.closest('[data-kb]')) {
      sideEl?.classList.remove('open');
      shHelp();
      return;
    }
    if (t.closest('[data-pa]')) {
      S.vault = S.vault || { seen: {}, dis: {}, on: 1 };
      S.vault.on = S.vault.on === 0 ? 1 : 0;
      sv2();
      side();
      vaultTick();
      return;
    }
    if (t.id === 'tr') {
      tour(0);
      return;
    }
    if (t.id === 'hm') {
      sideEl?.classList.remove('open');
      goHome();
      return;
    }
    if (t.id === 'bk') {
      dlf('lavender-backup.json', JSON.stringify(S, null, 2), 'application/json');
      return;
    }
    if (t.id === 'exi') {
      icsOut(S.ev);
      return;
    }
  });

  on(sideEl, 'keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Enter' && (ke.target as HTMLElement).id === 'nc') {
      $('#ncb')?.click();
    }
  });

  on(sideEl, 'input', (e) => {
    const t = e.target as HTMLInputElement;
    if (!/^cu-/.test(t.id)) return;
    S.cu = {
      ac: $<HTMLInputElement>('#cu-a')?.value || '#8b6bf0',
      bg: $<HTMLInputElement>('#cu-b')?.value || '#c8b6ff',
      dark: $<HTMLInputElement>('#cu-d')?.checked ? 1 : 0,
    };
    S.bg = 'custom';
    sv2();
    applyBg();
  });

  on(sideEl, 'change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.id === 'lg') {
      setLang(t.value);
      side();
      return;
    }
    if (t.id === 'bkf') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const parsed = JSON.parse(fr.result as string);
          if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
          Object.assign(S, parsed);
          save();
          initLang();
          applyBg();
          afterWithHistory();
          toast(tt('Backup restored'));
        } catch {
          toast(tt('That file could not be read.'));
        }
      };
      fr.readAsText(f);
      return;
    }
    if (t.id === 'imi') {
      const f = (t as HTMLInputElement).files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => icsIn(String(fr.result || ''));
      fr.readAsText(f);
    }
  });

  // Save settings fold open/closed state using toggle listener in capture phase
  on(
    sideEl,
    'toggle',
    (e) => {
      const dt = (e.target as HTMLElement).closest<HTMLDetailsElement>('.fd[data-f]');
      if (dt && dt.dataset.f) {
        S.fo = S.fo || {};
        S.fo[dt.dataset.f] = dt.open ? 1 : 0;
        save();
      }
    },
    true
  );

  // Calendar editor modal (#cm)
  const cmEl = $('#cm');
  on(cmEl, 'click', (e) => {
    const t = e.target as HTMLElement;
    if (t.id === 'cm' || t.id === 'cm-x') {
      cmEl?.classList.remove('on');
      return;
    }
    if (t.id === 'cm-ok') {
      calSave();
      return;
    }
    const sw = t.closest<HTMLElement>('#cm-s .sw');
    if (sw && sw.dataset.k) {
      setCalColor(sw.dataset.k);
      $$('#cm-s .sw').forEach((x) => x.classList.toggle('on', x === sw));
      const cmc = $<HTMLInputElement>('#cm-c');
      if (cmc) cmc.value = sw.dataset.k;
    }
  });
  on(cmEl, 'input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'cm-c') {
      setCalColor(t.value);
      $$('#cm-s .sw').forEach((x) => x.classList.remove('on'));
    }
  });
  on(cmEl, 'keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Enter' && (ke.target as HTMLElement).id === 'cm-n') calSave();
  });

  // Profile modal (#pf)
  on($('#pft'), 'click', () => pfOpen());
  const pfEl = $('#pf');
  on(pfEl, 'click', (e) => {
    const t = e.target as HTMLElement;
    if (t.id === 'pf' || t.id === 'pfx') {
      pfEl?.classList.remove('on');
      return;
    }
    const sw = t.closest<HTMLElement>('#pfs .sw');
    if (sw && sw.dataset.k) {
      S.pf.c = sw.dataset.k;
      $$('#pfs .sw').forEach((x) => x.classList.toggle('on', x === sw));
      const pfb = $('#pfb');
      if (pfb) pfb.style.background = S.pf.c;
      return;
    }
    if (t.id === 'pfok') {
      S.pf.n = $<HTMLInputElement>('#pfn')?.value.trim() || '';
      S.pf.m = $<HTMLInputElement>('#pfm')?.value.trim() || '';
      sv2();
      pfEl?.classList.remove('on');
      render();
    }
  });
  on(pfEl, 'input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'pfn') {
      const pfb = $('#pfb');
      if (pfb) pfb.textContent = (t.value.trim() || 'L')[0].toUpperCase();
    }
  });

  // Keyboard shortcuts modal (#kb)
  on($('#kb'), 'click', (e) => {
    const t = e.target as HTMLElement;
    if (t.id === 'kb' || t.id === 'kb-x') $('#kb')?.classList.remove('on');
  });

  // Global click outside sheets (#side, #tw)
  on(document, 'click', (e) => {
    const path = e.composedPath() as HTMLElement[];
    const s = $('#side');
    if (s?.classList.contains('open') && !path.some((n) => ['side', 'opt', 'pf', 'cm', 'md', 'tov', 'tools-dd'].includes(n.id))) {
      s.classList.remove('open');
    }
    const tw = $('#tw');
    if (tw?.classList.contains('open') && !path.some((n) => ['tw', 'twb', 'md', 'tov', 'tools-dd'].includes(n.id))) {
      tw.classList.remove('open');
    }
  });

  // Global keydown shortcuts
  on(document, 'keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === 'Escape') {
      closeAllDropdowns();
      $('#side')?.classList.remove('open');
      $('#tw')?.classList.remove('open');
      $('#kb')?.classList.remove('on');
      $('#qp')?.classList.remove('on');
      if (runtimeCtx.E) closeModal();
      return;
    }
    const tag = (ke.target as HTMLElement)?.tagName || '';
    const isEditable = /INPUT|TEXTAREA|SELECT/.test(tag) || (ke.target as HTMLElement)?.isContentEditable;
    if ((ke.ctrlKey || ke.metaKey) && ke.key.toLowerCase() === 'k') {
      ke.preventDefault();
      if (!document.body.classList.contains('app')) enter();
      tab('ms');
      setTimeout(() => $<HTMLInputElement>('#mbn')?.focus(), 40);
      return;
    }
    if ((ke.ctrlKey || ke.metaKey) && runtimeCtx.TAB === 'cal' && !runtimeCtx.E && !isEditable) {
      const kl = ke.key.toLowerCase();
      if (kl === 'z') {
        ke.preventDefault();
        hist(ke.shiftKey ? 1 : -1);
        return;
      }
      if (kl === 'y') {
        ke.preventDefault();
        hist(1);
        return;
      }
    }
    if (!document.body.classList.contains('app') || runtimeCtx.E || isEditable || ke.ctrlKey || ke.metaKey || ke.altKey) return;
    const k = ke.key.toLowerCase();
    if (runtimeCtx.TAB === 'cal') {
      if (k === 'd') sv('day');
      else if (k === 'w') sv('week');
      else if (k === 'm') sv('month');
      else if (k === 'y') sv('year');
      else if (k === 'a') sv('agenda');
      else if (k === 't') {
        runtimeCtx.FL = 1;
        runtimeCtx.cur = tdy();
        render();
      } else if (k === 'j') step(-1);
      else if (k === 'k') step(1);
      else if (k === 'g') {
        $('#tools-dd')?.classList.add('open');
        const gd = $<HTMLInputElement>('#gd');
        gd?.focus();
        gd?.showPicker?.();
      }
    }
    if (ke.key === '?') shHelp();
  });

  // Landing scroll progress, reveals, radial hover highlight
  const landEl = $('#land');
  if (landEl) {
    landEl.classList.add('js');
    const els = $$(
      '#land section h2, #land .lxk, #land .lxw, #land .lxz>*, #lxx, #land .lxpv p, #land section .lxf'
    );
    els.forEach((el) => {
      el.classList.add('rv');
      const idx = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      (el as HTMLElement).style.setProperty('--d', Math.min(0.45, idx * 0.06) + 's');
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
            setTimeout(() => (entry.target as HTMLElement).style.setProperty('--d', '0s'), 1100);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    on(landEl, 'pointermove', (e) => {
      const pe = e as PointerEvent;
      const k = (pe.target as HTMLElement).closest<HTMLElement>('.lxk');
      if (k) {
        const r = k.getBoundingClientRect();
        k.style.setProperty('--mx', pe.clientX - r.left + 'px');
        k.style.setProperty('--my', pe.clientY - r.top + 'px');
      }
    });

    on(
      window,
      'scroll',
      () => {
        landEl.classList.toggle('sc', window.scrollY > 20);
        const bar = $('#lxbar');
        if (bar) {
          const h = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
        }
      },
      { passive: true }
    );
  }

  // Reminders & periodic ticks
  const notified = new Set<string>();
  const rmTick = () => {
    if (!S.nt) return;
    const T = iso(tdy());
    const n = new Date();
    const m = n.getHours() * 60 + n.getMinutes();
    evOn(T).forEach((e) => {
      if (!e.time || e.rm == null || e.rm === '') return;
      const f = mn(e.time) - +e.rm;
      const key = e.id + T;
      if (m >= f && m < mn(e.time) + 1 && !notified.has(key)) {
        notified.add(key);
        const b = `${e.title} · ${e.time}`;
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('lavender.', { body: b });
        } else {
          toast(b);
        }
      }
    });
  };

  intervals.push(window.setInterval(rmTick, 30000));
  intervals.push(window.setInterval(strip, 60000));
  intervals.push(window.setInterval(vaultTick, 60000));

  // Initial hydration
  applyBg();
  initLang();
  // Primera visita: es tria l'idioma en entrar a la web
  const CLAU_IDIOMA = 'lavender:idioma-triat';
  let jaTriat = false;
  try { jaTriat = localStorage.getItem(CLAU_IDIOMA) === '1'; } catch { jaTriat = true; }
  if (!jaTriat) {
    const caixa = document.createElement('div');
    caixa.id = 'tria-idioma';
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-modal', 'true');
    const ordre: Array<[string, string, string, string]> = [
      ['ca', 'Català', 'Tria l’idioma', 'El pots canviar més endavant a Eines.'],
      ['en', 'English', 'Choose your language', 'You can change it later in Tools.'],
      ['fr', 'Français', 'Choisissez votre langue', 'Vous pourrez la changer plus tard dans Outils.'],
      ['oc', 'Aranés', 'Tria era lengua', 'Ac pòs cambiar mès tard en Aisines.'],
      ['pt', 'Português', 'Escolha o idioma', 'Pode mudar mais tarde em Ferramentas.'],
      ['ja', '日本語', '言語を選んでください', 'あとで「ツール」から変更できます。'],
      ['zh', '中文', '选择语言', '之后可以在“工具”中更改。'],
    ];
    caixa.innerHTML =
      `<div class="ti-caixa glass"><img src="./icon.svg" alt="" width="44" height="44"><h2>Tria l’idioma <span>· Choose your language</span></h2>` +
      `<div class="ti-llista">${ordre.map(([c, n]) => `<button type="button" data-idioma="${c}" class="${c === 'ca' ? 'ti-primer' : ''}">${n}</button>`).join('')}</div>` +
      `<p>El pots canviar més endavant a Eines · You can change it later in Tools.</p></div>`;
    document.body.appendChild(caixa);
    caixa.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-idioma]');
      if (!b) return;
      setLang(b.dataset.idioma!);
      try { localStorage.setItem(CLAU_IDIOMA, '1'); } catch { /* res */ }
      caixa.classList.add('fora');
      setTimeout(() => caixa.remove(), 260);
    });
    setTimeout(() => caixa.querySelector<HTMLButtonElement>('.ti-primer')?.focus(), 50);
  }
  lxEx();
  updateQuickToolStates();
  if (S.en) {
    document.body.classList.add('app');
  } else {
    document.body.classList.remove('app');
  }
  const appRoot = $('#app');
  if (appRoot) appRoot.dataset.tab = runtimeCtx.TAB;
  render();
  vaultTick();
  rmTick();
  trStatic();

  return () => {
    cleanups.forEach((fn) => fn());
    intervals.forEach((id) => clearInterval(id));
    ftStop();
    if (FT.no) {
      try {
        FT.no.stop();
      } catch {
        // ignore
      }
      FT.no = null;
    }
  };
}
