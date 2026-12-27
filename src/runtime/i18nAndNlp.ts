import baseTranslations from '../data/baseTranslations.json';
import { I18N_FIXES_AND_NEW, type LangCode } from '../data/i18nFixesAndNew';
import { I18N_PT_JA_CORE } from '../data/i18nPtJaCore';
import { I18N_HUMA } from '../data/i18nHuma';
import { $, $$, S, ac, ad, esc, iso, pad, pd, runtimeCtx, save, tdy, ws } from './state';

type DictMap = Record<string, Partial<Record<LangCode, string>>>;
const DICT: DictMap = Object.create(null);

for (const [k, v] of Object.entries(baseTranslations as DictMap)) {
  DICT[k] = { ...v };
}
for (const [k, v] of Object.entries(I18N_PT_JA_CORE)) {
  DICT[k] = Object.assign(DICT[k] || {}, v);
}
for (const [k, v] of Object.entries(I18N_FIXES_AND_NEW)) {
  DICT[k] = Object.assign(DICT[k] || {}, v);
}
// els textos humans, sense noms en clau, passen per davant de tot (també en anglès)
for (const [k, v] of Object.entries(I18N_HUMA)) {
  DICT[k] = Object.assign(DICT[k] || {}, v);
}

export const LN: Array<[LangCode, string]> = [
  ['en', 'English'],
  ['ca', 'Català'],
  ['fr', 'Français'],
  ['oc', 'Aranés'],
  ['pt', 'Português'],
  ['ja', '日本語'],
  ['zh', '中文'],
];

export const DNS: Record<LangCode, string[]> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ca: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  oc: ['Dl', 'Dm', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
  pt: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
  zh: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
};

export const DIS: Record<LangCode, string[]> = {
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  ca: ['L', 'M', 'X', 'J', 'V', 'S', 'G'],
  fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
  oc: ['L', 'M', 'C', 'J', 'V', 'S', 'G'],
  pt: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
  zh: ['一', '二', '三', '四', '五', '六', '日'],
};

export let DN = DNS[S.lang] || DNS.en;
export let DI = DIS[S.lang] || DIS.en;

export function tt(k: string, ...a: Array<string | number>): string {
  const lang = S.lang;
  let s = k;
  const entry = DICT[k];
  if (entry && entry[lang]) s = entry[lang] as string;
  a.forEach((x, j) => {
    s = s.split('{' + j + '}').join(String(x));
  });
  return s;
}

export const TY: Record<string, string> = {
  get event() { return tt('Event'); },
  get celebration() { return tt('Celebration'); },
  get task() { return tt('Task'); },
  get other() { return tt('Other'); },
};

export const LG: Record<string, string> = {
  get event() { return tt('Meetings, plans'); },
  get celebration() { return tt('Birthdays, parties'); },
  get task() { return tt('Multi-day work'); },
  get other() { return tt('Notes, ideas'); },
};

const OCM = ['genèr', 'heurèr', 'març', 'abriu', 'mai', 'junh', 'julhet', 'agost', 'seteme', 'octobre', 'novembre', 'deseme'];
const OCS = ['gèr', 'heu', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'des'];
const OCW = ['dimenge', 'dilhun', 'dimars', 'dimèrcs', 'dijaus', 'divendres', 'dissabte'];
const OCV = ['dg', 'dl', 'dm', 'dc', 'dj', 'dv', 'ds'];

export function ld(d: Date, o: Intl.DateTimeFormatOptions): string {
  const l = S.lang;
  if (l === 'oc') {
    const p: string[] = [];
    const w = d.getDay();
    const m = d.getMonth();
    if (o.weekday) p.push(o.weekday === 'long' ? OCW[w] : OCV[w]);
    if (o.day) p.push(String(d.getDate()));
    if (o.month) {
      const n = o.month === 'long' ? OCM[m] : OCS[m];
      p.push(o.month === 'long' && o.day ? (/^[aeiouàèéíòóú]/i.test(n) ? 'd’' : 'de ') + n : n);
    }
    if (o.year) p.push(o.month === 'long' ? 'de ' + d.getFullYear() : String(d.getFullYear()));
    return p.join(' ');
  }
  const localeMap: Record<LangCode, string> = {
    en: 'en-US',
    ca: 'ca-ES',
    fr: 'fr-FR',
    oc: 'oc',
    pt: 'pt-PT',
    ja: 'ja-JP',
    zh: 'zh-CN',
  };
  return d.toLocaleDateString(localeMap[l] || 'en-US', o);
}

export const fm = (s: string, o?: Intl.DateTimeFormatOptions): string =>
  ld(pd(s), o || { weekday: 'short', month: 'short', day: 'numeric' });
export const cp = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function trStatic(): void {
  const SS = '#land *,.top *,#bar *,title';
  $$(SS).forEach((el) => {
    if (el.closest('#pv,#hp,#hb,#qbtn,#tl,#sr,.dd-dynamic')) return;
    if (el.children.length > 0 && !['H1', 'H2', 'P', 'EM', 'SPAN', 'BUTTON', 'A', 'DETAILS', 'SUMMARY', 'TD', 'TH', 'DIV', 'SMALL', 'B'].includes(el.tagName)) return;
    // Only translate leaf nodes or nodes explicitly matching DICT
    const htmlEl = el as HTMLElement;
    const raw =
      htmlEl.dataset.en !== undefined
        ? htmlEl.dataset.en
        : htmlEl.innerHTML.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    if (DICT[raw] || raw in DICT) {
      htmlEl.dataset.en = raw;
      htmlEl.innerHTML = tt(raw);
    }
  });
  ['placeholder', 'aria-label', 'title'].forEach((a) =>
    $$('[' + a + ']').forEach((el) => {
      const q = 'data-en-' + a;
      const k = el.hasAttribute(q) ? el.getAttribute(q)! : el.getAttribute(a)!;
      if (k && (DICT[k] || k in DICT)) {
        el.setAttribute(q, k);
        el.setAttribute(a, tt(k));
      }
    })
  );
}

export function setLang(l: string): void {
  const valid: LangCode = l in DNS ? (l as LangCode) : 'en';
  S.lang = valid;
  DN = DNS[valid];
  DI = DIS[valid];
  document.documentElement.lang = valid === 'oc' ? 'oc-aranes' : valid;
  trStatic();
  $$<HTMLSelectElement>('#lgn,#lg,#lgx').forEach((x) => {
    x.value = valid;
  });
  save();
  runtimeCtx.renderFn();
  runtimeCtx.pvFn();
  runtimeCtx.rpFn();
  runtimeCtx.lxExFn();
}

export function initLang(): void {
  if (!(S.lang in DNS)) S.lang = 'en';
  const l = S.lang;
  DN = DNS[l];
  DI = DIS[l];
  document.documentElement.lang = l === 'oc' ? 'oc-aranes' : l;
  const opts = LN.map((x) => `<option value="${x[0]}">${x[1]}</option>`).join('');
  ['#lgn', '#lgx'].forEach((s) => {
    const e = $<HTMLSelectElement>(s);
    if (e) {
      e.innerHTML = opts;
      e.value = l;
    }
  });
  trStatic();
}

export const EXS: Record<LangCode, string[]> = {
  en: ['Dinner with Marta Friday 8pm', "Joan's birthday Oct 28", 'Launch plan Monday to Friday', 'Remember to renew passport'],
  ca: ['Sopar amb la Marta divendres a les 20h', 'Aniversari de Joan 28 d’octubre', 'Pla de llançament de dilluns a divendres', 'Recorda renovar el passaport'],
  fr: ['Dîner avec Marta vendredi à 20h', 'Anniversaire de Joan le 28 octobre', 'Plan de lancement du lundi au vendredi', 'Penser à renouveler le passeport'],
  oc: ['Sopar damb Marta divendres a las 20h', 'Aniversari de Joan 28 d’octobre', 'Plan de lançament de dilhun a divendres', 'Remembrar de renovar eth passapòrt'],
  pt: ['Jantar com Marta sexta às 20h', 'Aniversário do João 28 de outubro', 'Plano de lançamento segunda a sexta', 'Lembrar de renovar o passaporte'],
  ja: ['金曜日 20時 マルタと夕食', '10月28日 ジョアンの誕生日', '月曜日〜金曜日 リリース計画', 'パスポートの更新を忘れずに'],
  zh: ['周五晚上8点和 Marta 吃晚饭', '10月28日 Joan 的生日', '周一到周五 发布计划', '记得续办护照'],
};

export const MX: Record<LangCode, string[]> = {
  en: ["What do I have tomorrow?", "When is Marta's birthday?", "Any reminders this week?", "What time is it?", "When am I free on Friday?", "Summarise my week"],
  ca: ["Què tinc demà?", "Quan és l’aniversari de Marta?", "Tinc recordatoris aquesta setmana?", "Quina hora és?", "Quan estic lliure divendres?", "Resumeix la meva setmana"],
  fr: ["Qu’ai-je demain ?", "Quand est l’anniversaire de Marta ?", "Des rappels cette semaine ?", "Quelle heure est-il ?", "Quand suis-je libre vendredi ?", "Résume ma semaine"],
  oc: ["Qué i a deman?", "Quan ei er aniversari de Marta?", "I a recordatoris aguesta setmana?", "Quina ora ei?", "Quan sò liure divendres?", "Resumís era mia setmana"],
  pt: ["O que tenho amanhã?", "Quando é o aniversário da Marta?", "Algum lembrete esta semana?", "Que horas são?", "Quando estou livre sexta?", "Resume a minha semana"],
  ja: ["明日の予定は？", "マルタの誕生日はいつ？", "今週のリマインダーは？", "今何時ですか？", "金曜日の空き時間は？", "今週の予定をまとめて"],
  zh: ["我明天有什么安排？", "Marta 的生日是什么时候？", "本周有提醒吗？", "现在几点？", "我周五什么时候有空？", "总结我的这一周"],
};

// NLP multilingual normalizer (EN, CA, FR, OC, PT, JA, ZH)
const WDM: Record<string, string> = {
  dilluns: 'monday', dimarts: 'tuesday', dimecres: 'wednesday', dijous: 'thursday', divendres: 'friday', dissabte: 'saturday', diumenge: 'sunday',
  lundi: 'monday', mardi: 'tuesday', mercredi: 'wednesday', jeudi: 'thursday', vendredi: 'friday', samedi: 'saturday', dimanche: 'sunday',
  dilhun: 'monday', dilhuns: 'monday', dimars: 'tuesday', dimèrcs: 'wednesday', dimercs: 'wednesday', dijaus: 'thursday', dijòus: 'thursday', dividres: 'friday', dimenge: 'sunday',
  segunda: 'monday', 'segunda-feira': 'monday', terca: 'tuesday', 'terça': 'tuesday', 'terça-feira': 'tuesday', quarta: 'wednesday', 'quarta-feira': 'wednesday',
  quinta: 'thursday', 'quinta-feira': 'thursday', sexta: 'friday', 'sexta-feira': 'friday', sabado: 'saturday', 'sábado': 'saturday', domingo: 'sunday',
  '月曜日': 'monday', '月曜': 'monday', '火曜日': 'tuesday', '火曜': 'tuesday', '水曜日': 'wednesday', '水曜': 'wednesday', '木曜日': 'thursday', '木曜': 'thursday',
  '金曜日': 'friday', '金曜': 'friday', '土曜日': 'saturday', '土曜': 'saturday', '日曜日': 'sunday', '日曜': 'sunday',
  '周一': 'monday', '周二': 'tuesday', '周三': 'wednesday', '周四': 'thursday', '周五': 'friday', '周六': 'saturday', '周日': 'sunday',
};

const MOM: Record<string, string> = {
  gener: 'jan', febrer: 'feb', 'març': 'mar', marc: 'mar', abril: 'apr', maig: 'may', juny: 'jun', juliol: 'jul', agost: 'aug', setembre: 'sep', octubre: 'oct', novembre: 'nov', desembre: 'dec',
  janvier: 'jan', 'février': 'feb', fevrier: 'feb', mars: 'mar', avril: 'apr', mai: 'may', juin: 'jun', juillet: 'jul', 'août': 'aug', aout: 'aug', septembre: 'sep', octobre: 'oct', 'décembre': 'dec', decembre: 'dec',
  'genèr': 'jan', 'heurèr': 'feb', heurer: 'feb', abriu: 'apr', junh: 'jun', julhet: 'jul', seteme: 'sep', deseme: 'dec',
  janeiro: 'jan', fevereiro: 'feb', 'março': 'mar', marco: 'mar', maio: 'may', junho: 'jun', julho: 'jul', agosto: 'aug', setembro: 'sep', outubro: 'oct', novembro: 'nov', dezembro: 'dec',
};

const alt = (o: Record<string, string>) => Object.keys(o).sort((a, b) => b.length - a.length).join('|');
const B1 = '(?<![\\p{L}\\d])';
const B2 = '(?![\\p{L}\\d])';
const DT = '(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|\\d{1,2} (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))';

const R = {
  dur: new RegExp(B1 + '(?:durant|pendant|por|durante)\\s+(\\d+(?:[.,]\\d+)?)\\s*(hores?|heures?|ores?|horas?|h|minuts?|minutes?|minutos?|min)' + B2, 'giu'),
  inn: new RegExp(B1 + '(?:d[\'’]aquí a|d[\'’]aquí|d[\'’]aciu a|d[\'’]ici|dins de|dins|dentre|dans|em|daqui a|en)\\s+(\\d+)\\s+(dies|dia|dias?|jours?|setmanes?|setmana|semaines?|semaine|semanas?)' + B2, 'giu'),
  hh: new RegExp('(?:' + B1 + '(?:a les|a la|a las|a l[\'’]|às|à|a)\\s*)?(?<![\\d:.])(\\d{1,2})\\s?[h時点](?:\\s?(\\d{1,2})分?)?' + B2, 'giu'),
  pre: new RegExp(B1 + '(?:a les|a la|a las|às|à)\\s+(?=\\d{1,2}(?::\\d{2}|\\s?[ap]m' + B2 + '))', 'giu'),
  noon: new RegExp('(?:' + B1 + '(?:a|à|ao)\\s+)?' + B1 + '(?:migdia|midi|meio-dia)' + B2, 'giu'),
  ton: new RegExp(B1 + '(?:aquesta nit|ce soir|aguesta net|hoje à noite|esta noite)' + B2, 'giu'),
  tod: new RegExp(B1 + '(?:avui|aujourd[\'’]hui|uei|hoje)' + B2, 'giu'),
  tom: new RegExp(B1 + '(?:demà|demain|deman|amanhã|amanha)' + B2, 'giu'),
  mo: new RegExp(B1 + '(?:(?:el|le|lo|dia|o)\\s+)?(\\d{1,2})(?:er|º|\\.º)?\\s+(?:de\\s+|d[\'’]\\s*)?(' + alt(MOM) + ')' + B2, 'giu'),
  wd: new RegExp(B1 + '(' + alt(WDM) + ')(?:\\s+(?:vinent|que ve|prochain|que vie|que vien|que vem|próxima))?' + B2, 'giu'),
  fr: new RegExp(B1 + '(?:de|du|des|dès|desde)\\s+(?=' + DT + ')', 'giu'),
  to: new RegExp('(' + DT + ')\\s+(?:a|à|au|até|fins a|fins al|jusqu[\'’]à|jusqu[\'’]au|enquia|enquias)\\s+(?=' + DT + ')', 'giu'),
  mon: new RegExp(B1 + 'mon' + B2, 'giu'),
};

const MO_ARR = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');

export function nz(t: string): string {
  let s = String(t);
  // Japanese / Chinese quick replacements before Latin word-boundary passes
  s = s.replace(/(\d{1,2})月(\d{1,2})日/g, (_, m, d) => ` ${d} ${MO_ARR[Math.max(0, Math.min(11, +m - 1))]} `);
  s = s.replace(/(今日|今天)/g, ' today ').replace(/(明日|明天)/g, ' tomorrow ').replace(/(昨日|昨天)/g, ' yesterday ');
  s = s.replace(/(来週|下周)/g, ' next week ').replace(/(今週|本周)/g, ' this week ').replace(/(今夜|今晩|今晚)/g, ' tonight ');
  s = s.replace(/(\d+)\s*(時間|小时)/g, ' for $1 h ').replace(/(\d+)\s*(分間|分钟|分)/g, ' for $1 min ');
  s = s.replace(/(月曜日|火曜日|水曜日|木曜日|金曜日|土曜日|日曜日|月曜|火曜|水曜|木曜|金曜|土曜|日曜|周一|周二|周三|周四|周五|周六|周日)/g, (m) => ` ${WDM[m] || m} `);

  s = s.replace(R.dur, (_m, n, u) => 'for ' + n.replace(',', '.') + ' ' + (/^m/i.test(u) ? 'min' : 'h'));
  s = s.replace(R.inn, (_m, n, u) => 'in ' + n + ' ' + (/^s/i.test(u) ? 'week' : 'day'));
  s = s.replace(R.hh, (m, h, mi) => (+h > 23 || +(mi || 0) > 59 ? m : ' at ' + pad(+h) + ':' + pad(+(mi || 0)) + ' '));
  s = s.replace(R.pre, 'at ').replace(R.noon, 'noon').replace(R.ton, 'tonight').replace(R.tod, 'today').replace(R.tom, 'tomorrow');
  s = s.replace(R.mo, (_m, d, mo) => d + ' ' + (MOM[mo.toLowerCase()] || mo)).replace(R.wd, (_m, w) => WDM[w.toLowerCase()] || w);
  s = s.replace(R.fr, 'from ').replace(R.to, '$1 to ');
  if (S.lang === 'fr') s = s.replace(R.mon, (x) => x[0] + '\u200b' + x.slice(1));
  return s;
}

const XK = {
  c: /(?<![\p{L}\d])(aniversari|cumpleanys|anivers[aá]rio|festa|casament|casamento|graduaci[óo]|felicitats|anniversaire|f[eê]te|mariage|dipl[ôo]me|f[ée]licitations|f[ée]ri[ée]|hèsta|hesta|nopcies|noces|graduacion)(?![\p{L}\d])|(誕生日|記念日|祝い|生日|纪念日|庆祝)/iu,
  t: /(?<![\p{L}\d])(tasca|entrega|acabar|preparar|termini|deures|esborrany|lliurar|t[âa]che|rendre|terminer|pr[ée]parer|[ée]ch[ée]ance|devoirs|brouillon|livrer|tèrme|terme|devers|tarefa|concluir|prazo|trabalho)(?![\p{L}\d])|(タスク|締切|提出|課題|任务|截止)/iu,
  o: /(?<![\p{L}\d])(recorda\p{L}*|recordatori|nota|notes|idea|idees|altre|altres|rappel\p{L}*|penser|pense|note|id[ée]es?|autres?|oublie\p{L}*|remembr\p{L}*|remèmbre|recòrd\p{L}*|nòtes?|idèes?|idèa|autes?|aute|lembrar|lembrete|ideia|outro)(?![\p{L}\d])|(メモ|リマインダー|忘れず|记住|备注|提醒)/iu,
};

const xk = (l: string) => (XK.c.test(l) ? 'c' : XK.t.test(l) ? 't' : XK.o.test(l) ? 'o' : '');
const WD_ARR = 'sun mon tue wed thu fri sat'.split(' ');

export interface NlpResult {
  type: 'event' | 'celebration' | 'task' | 'other';
  start: string;
  end: string;
  time: string;
  et: string;
  cal: string | null;
  rep?: string;
  title: string;
}

export function nlp(t: string, fc?: string | null): NlpResult {
  let s = ' ' + nz(t) + ' ';
  const o: any = { type: fc || null, start: null, end: null, time: '', et: '', cal: null };
  const T = tdy();
  let dur = 0;
  const ds: string[] = [];

  s = s.replace(/\bfor (\d+(?:\.\d+)?) ?(h|hr|hrs|hours?|m|min|mins|minutes?)\b/i, (_m, n, u) => {
    dur = Math.round(n * (/^h/i.test(u) ? 60 : 1));
    return ' ';
  });

  S.cals.forEach((c) => {
    const re = new RegExp('(?:@|\\b(?:for|with|amb|damb|avec|com|per a|pour|para)(?: (?:la|el|le|na|o|a))? )' + c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
    const m = s.match(re);
    if (m) {
      o.cal = c.id;
      if (m[0][0] === '@') s = s.replace(re, ' ');
    }
  });

  s = s.replace(
    /(?:\bat )?\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(?:at )?(\d{1,2}):(\d{2})\b|\bat (\d{1,2})\b|\bnoon\b/i,
    (m, h, mi, ap, h2, m2, h3) => {
      let H: number;
      let M = 0;
      if (/noon/i.test(m)) H = 12;
      else if (ap) {
        H = (+h % 12) + (/pm/i.test(ap) ? 12 : 0);
        M = +(mi || 0);
      } else if (h2) {
        H = +h2;
        M = +m2;
      } else {
        H = +h3;
        if (H >= 1 && H <= 7) H += 12;
      }
      if (H > 23 || M > 59) return m;
      o.time = pad(H) + ':' + pad(M);
      return ' ';
    }
  );

  s = s.replace(/\ball[- ]day\b/i, ' ');
  s = s.replace(
    /(?:\b(?:on|from|until|through|thru) )?(?:\b(\d{4})-(\d{2})-(\d{2})\b|\b(today|tonight|tomorrow|tmrw)\b|\bin (\d+) (day|week)s?\b|\b(?:next |this )?(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|rsday|urday)?\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)? (?:of )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\b(\d{1,2})\/(\d{1,2})\b)/gi,
    (m, y, mo, dd, w, n, u, wd, m1, d1, d2, m2, a, b) => {
      let d: Date | null = null;
      if (y) d = new Date(+y, mo - 1, +dd);
      else if (w) d = ad(T, /^tom|^tmrw/i.test(w) ? 1 : 0);
      else if (n) d = ad(T, +n * (/^w/i.test(u) ? 7 : 1));
      else if (wd) {
        const k = (WD_ARR.indexOf(wd.toLowerCase()) - T.getDay() + 7) % 7;
        d = ad(T, k || 7);
      } else if (m1 || m2) {
        d = new Date(T.getFullYear(), MO_ARR.indexOf((m1 || m2).toLowerCase()), +(d1 || d2));
        if (d < T) d.setFullYear(d.getFullYear() + 1);
      } else if (a) {
        if (+a < 1 || +a > 31 || +b < 1 || +b > 12) return m;
        d = new Date(T.getFullYear(), b - 1, +a);
        if (d < T) d.setFullYear(d.getFullYear() + 1);
      }
      if (d) ds.push(iso(d));
      return ' ';
    }
  );

  o.start = ds[0] || iso(runtimeCtx.view === 'day' ? runtimeCtx.cur : T);
  o.end = ds[1] || o.start;
  if (o.end < o.start) [o.start, o.end] = [o.end, o.start];
  const l = s.toLowerCase();
  const X = xk(l);
  if (!o.type) {
    o.type =
      /\b(birthday|bday|anniversary|party|celebrat\w*|wedding|graduation|congrats|holiday)\b/.test(l) || X === 'c'
        ? 'celebration'
        : o.end > o.start || X === 't' || /\b(task|todo|to-do|finish|submit|prepare|deadline|due|draft|homework|assignment)\b/.test(l)
        ? 'task'
        : /\b(remember|remind\w*|note|idea|other|misc)\b/.test(l) || X === 'o'
        ? 'other'
        : 'event';
  }
  let ti = s.replace(/\u200b/g, '').replace(/\s+/g, ' ').trim();
  for (let k = 0; k < 4; k++) {
    ti = ti.replace(/^(on|at|from|to|until|through|by|-|–|,|:)\s+|\s+(on|at|from|to|until|through|by|-|–|,|:)$/i, '').trim();
  }
  o.title = ti ? ti.charAt(0).toUpperCase() + ti.slice(1) : '';
  if (o.time) {
    const e = +o.time.slice(0, 2) * 60 + +o.time.slice(3) + (dur || 60);
    o.et = pad(Math.min(23, Math.floor(e / 60))) + ':' + pad(e >= 1440 ? 59 : e % 60);
  }
  return o as NlpResult;
}

const WDW = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|dilhun|dimars|dimèrcs|dimercs|dijaus|dijòus|dividres|dimenge|segunda|terça|quarta|quinta|sexta|sábado|domingo';
const RW = new RegExp('(?<![\\p{L}])(?:every|cada|chaque|tous les|tots els|toti es|toda|todo)\\s+(?=(?:' + WDW + ')(?![\\p{L}]))', 'iu');
const RE: Array<[string, RegExp]> = [
  ['d', /(?<![\p{L}])(every day|daily|cada dia|tots els dies|chaque jour|tous les jours|toti es dies|todos os dias|diariamente|毎日)(?![\p{L}])/iu],
  ['m', /(?<![\p{L}])(every month|monthly|cada mes|chaque mois|todos os meses|mensal|毎月)(?![\p{L}])/iu],
  ['y', /(?<![\p{L}])(every year|yearly|annually|cada any|chaque ann[ée]e|cada an|todos os anos|anual|毎年)(?![\p{L}])/iu],
  ['w', /(?<![\p{L}])(every week|weekly|cada setmana|chaque semaine|todas as semanas|semanal|毎週)(?![\p{L}])/iu],
];
const RU = /(?<![\p{L}\d])(?:until|fins a les|fins a la|jusqu[’']à|enquia las?|até às?)\s+(\d{1,2})(?::(\d{2}))?\s?h?(?![\p{L}\d])/iu;

export function nlpR(t: string, fc?: string | null): NlpResult {
  let s = t;
  let rep = '';
  let et = '';
  if (RW.test(s)) {
    s = s.replace(RW, '');
    rep = 'w';
  } else {
    for (const [r, x] of RE) {
      if (x.test(s)) {
        s = s.replace(x, ' ');
        rep = r;
        break;
      }
    }
  }
  const m = s.match(RU);
  if (m) {
    const h = +m[1];
    const mi = +(m[2] || 0);
    if (h < 24 && mi < 60) {
      et = pad(h) + ':' + pad(mi);
      s = s.replace(RU, ' ');
    }
  }
  const o = nlp(s, fc);
  if (rep) o.rep = rep;
  if (et && o.time && et > o.time) o.et = et;
  return o;
}

export const A = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function lev(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d = [...Array(n + 1).keys()];
  for (let i = 1; i <= m; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= n; j++) {
      const t = d[j];
      d[j] = a[i - 1] === b[j - 1] ? p : 1 + Math.min(p, d[j], d[j - 1]);
      p = t;
    }
  }
  return d[n];
}

const SWR = /^(with|when|what|the|how|many|days?|dies|dia|dias?|jours?|jour|left|until|fins|falten|per|que|quan|quand|quants|quantes|combien|avant|des|del|dels|les|els|est|are|and|for|from|upcoming|next|this|week|month|weekend|yesterday|today|tonight|tomorrow|tmrw|propers?|jusqu|enquia|has|have|tinc|tenho|quando|quantos|ate|para|com|esta|este|proxima|proximo|any|date|events?|esdeveniments?|evenements?|eventos?|cita|rdv|notes?|nota|notas|tasks?|todo|tarefas?|quin|quina|quel|quelle|qual|who|whats|show|tell|about|sobre|sur|dins|dans|time|hora|heure|ora|horas|ara|now|maintenant|agora|hour|birthday|bday|anniversar\w*|aniversari\w*|cumple\w*|(sun|mon|tues|wednes|thurs|fri|satur)day|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$/;
export const tk = (n: string) => n.split(/[^a-z0-9\p{L}]+/u).filter((w) => w.length > 1 && !/^\d+$/.test(w) && !SWR.test(w));

export const pre = (q: string) =>
  nz(q.toLowerCase())
    .replace(/(?<![\p{L}])(ahir|hier|ièr|ontem)(?![\p{L}])/gu, 'yesterday')
    .replace(/(?<![\p{L}])(cap de setmana|week-end|fim de semana)(?![\p{L}])/gu, 'weekend')
    .replace(/(?<![\p{L}])(setmanes?|semaines?|semanas?|今週|来週)(?![\p{L}])/gu, 'week')
    .replace(/(?<![\p{L}])(mes|mois|mês|meses|今月|来月)(?![\p{L}])/gu, 'month')
    .replace(/(?<![\p{L}])(vinent|propera?|prochaine?|pròplan\w*|próxim[oa]|来)(?![\p{L}])/gu, 'next')
    .replace(/(?<![\p{L}])(aquest|aquesta|cette|aguest|aguesta|este|esta|今)(?![\p{L}])/gu, 'this');

const DTR = /\b(today|tonight|tomorrow|tmrw|(sun|mon|tue|wed|thu|fri|sat)(day|sday|nesday|rsday|urday)?|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d|\d{1,2}(st|nd|rd|th)? (of )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\d{4}-\d\d-\d\d|in \d+ (day|week)s?|\d{1,2}\/\d{1,2})\b/;

export function dr(s: string): { a: string; b: string } | null {
  const T = tdy();
  let m: RegExpMatchArray | null;
  if (/\byesterday\b/.test(s)) {
    const k = iso(ad(T, -1));
    return { a: k, b: k };
  }
  if (/\bweekend\b/.test(s)) {
    const a = ad(T, (6 - T.getDay() + 7) % 7);
    return { a: iso(a), b: iso(ad(a, 1)) };
  }
  if ((m = s.match(/\b(?:(next|this) )?week\b/))) {
    const a = ad(ws(T), m[1] === 'next' ? 7 : 0);
    return { a: iso(a), b: iso(ad(a, 6)) };
  }
  if ((m = s.match(/\b(?:(next|this) )?month\b/))) {
    const a = new Date(T.getFullYear(), T.getMonth() + (m[1] === 'next' ? 1 : 0), 1);
    return { a: iso(a), b: iso(new Date(a.getFullYear(), a.getMonth() + 1, 0)) };
  }
  if (DTR.test(s)) {
    const o = nlp(s);
    return { a: o.start, b: o.end };
  }
  return null;
}

export const has2 = (s: string, t: string[]): boolean => {
  const x = A(s.toLowerCase());
  return t.some((w) => x.includes(w) || (w.length > 4 && x.split(/[^a-z0-9]+/).some((y) => y.length > 3 && lev(y, w) <= 1)));
};

export function pv(): void {
  const ai = $<HTMLInputElement>('#ai');
  const pvEl = $('#pv');
  if (!ai || !pvEl) return;
  const v = ai.value.trim();
  const exList = EXS[S.lang] || EXS.en;
  if (!v) {
    pvEl.innerHTML = exList.map((x) => `<span class="pc ex" data-x="${esc(x)}">${esc(x)}</span>`).join('');
    return;
  }
  const o = nlpR(v);
  if (!o.title) {
    pvEl.innerHTML = `<span>${tt('Keep typing...')}</span>`;
    return;
  }
  const c = S.cals.find((calItem) => calItem.id === o.cal) || ac();
  pvEl.innerHTML =
    `<span class="pc" style="border-color:${c.color}">${TY[o.type]}</span><span class="pc">${o.end > o.start ? fm(o.start) + ' – ' + fm(o.end) : fm(o.start)}</span>` +
    (o.time ? `<span class="pc">${o.time}</span>` : '') +
    `<span class="pc">${esc(c.name)}</span>`;
}
