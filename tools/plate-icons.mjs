// Иконки-пластины для трея Windows и строки меню macOS: общий знак семьи приложений bedware.
// Чистые функции без node: модуль читают и страница tray.html (варианты), и сборщик tools/build-icons.mjs.
// Всё рисуется в единицах u на целочисленной сетке и округляется до пикселей — края чёткие в 16, 18, 24, 32 и 36 px.
//
// Пластина — как у кнопки бренда: срезы слева вверху и справа внизу, снизу кромка.
//   macOS: пластина 9×7 единиц + кромка 1 в квадрате 9×9; u = 2 → 18 px (@1x, 18 pt), u = 4 → 36 px (@2x).
//   Windows: пластина 8×6 + кромка 1 в квадрате 8×8; u = 2 → 16 px (100 %), 3 → 24 px (150 %), 4 → 32 px (200 %).
// Стили:
//   silhouette — шаблон macOS: пластина сплошная, знак вырезан, кромка полупрозрачная;
//   outline    — шаблон macOS: контур пластины, кромка — утолщённый низ, знак сплошной;
//   yellow     — цвет: жёлтая пластина, тёмная кромка, чёрный знак (как основная кнопка).
// Знаки: runwa — шеврон и курсор-блок (знак B); starshoy — волна из пяти столбиков; цифры рабочего стола Runwa — 3×5.

export const GRID = { mac: { w: 9, h: 7, box: 9 }, win: { w: 8, h: 6, box: 8 } };
const CUT = 2, EDGE = 1;

// Цвета из tokens/tokens.json (передаётся разобранный JSON).
export const plateColors = (tokens) => {
  const get = (n) => {
    let v = tokens.color.tokens.find((c) => c.name === n).value;
    if (typeof v === 'object') v = v.dark;
    const ref = /^\{(.+)\}$/.exec(v);
    return ref ? get(ref[1]) : v;
  };
  return { plate: get('yellow'), edge: get('yellow-plate'), ink: get('on-yellow'), rec: get('error'), recEdge: get('error-edge'), bg: get('bg'), rim: get('border') };
};

const plateShape = (w, h, c = CUT) => [[c, 0], [w, 0], [w, h - c], [w - c, h], [0, h], [0, c]];
const edgeBand = (w, h, c = CUT, e = EDGE) => [[0, h], [w - c, h], [w, h - c], [w, h - c + e], [w - c, h + e], [0, h + e]];
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// Внутренний край контура: отступ t от сторон и срезов, снизу — t + кромка.
// Наружный контур — пластина вместе с кромкой: срез справа внизу идёт по x + y = w + h + EDGE − c.
const plateInner = (w, h, t, c = CUT) => {
  const a = c + t * Math.SQRT2 - t; // срез слева вверху, сдвинутый внутрь на t
  const b = w + h + EDGE - c - t * Math.SQRT2; // срез справа внизу, сдвинутый внутрь на t
  return [[a, t], [w - t, t], [w - t, b - (w - t)], [b - (h - t), h - t], [t, h - t], [t, a]];
};

// Цифры 3×5 — по клеткам, без кругов.
const DIGITS = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'], '+': ['...', '.#.', '###', '.#.', '...'],
};
// Цифры одним многоугольником на клетку-ряд: соседние клетки в ряду сливаются.
const digits = (text, x0, y0, s) => {
  const out = [];
  [...text].forEach((ch, i) => DIGITS[ch].forEach((row, r) => {
    for (let c = 0; c < 3; c++) {
      if (row[c] !== '#') continue;
      let run = 1; while (row[c + run] === '#') run++;
      out.push(rect(x0 + (i * 4 + c) * s, y0 + r * s, run * s, s));
      c += run - 1;
    }
  }));
  return out;
};

// Знак внутри пластины w×h (в единицах). Возвращает список многоугольников.
export const mark = (app, state, w, h) => {
  const cy = h / 2;
  if (app === 'runwa') {
    if (state && state !== 'mark') { // номер рабочего стола: '2', '10', '+'
      const n = state.length, s = w >= 9 ? 1 : 0.9, tw = (n * 4 - 1) * s;
      return digits(state, (w - tw) / 2, cy - 2.5 * s, s);
    }
    const [x0, cw, t, top, ch] = w >= 9 ? [1.5, 3, 1.3, 1, 5] : [1.2, 2.6, 1.2, 1, 4];
    const chev = [[x0, top], [x0 + t, top], [x0 + cw, top + ch / 2], [x0 + t, top + ch], [x0, top + ch], [x0 + cw - t, top + ch / 2]];
    const bx = x0 + cw + 0.8;
    return [chev, rect(bx, top + ch - 1, w - 1.5 - bx, 1)];
  }
  // starshoy
  if (state === 'finishing') return [0, 1, 2].map((i) => rect((w - 5) / 2 + i * 2, cy - 0.5, 1, 1));
  const bw = (w - 2) / 7, gap = bw / 2, x0 = (w - (5 * bw + 4 * gap)) / 2, full = h - 2;
  return [0.4, 0.75, 1, 0.75, 0.4].map((k, i) => rect(x0 + i * (bw + gap), cy - (full * k) / 2, bw, full * k));
};

const pts = (a, u, dx, dy) => a.map(([x, y]) => `${Math.round((x + dx) * u)},${Math.round((y + dy) * u)}`).join(' ');
const poly = (a, u, dx, dy, attrs) => `<polygon points="${pts(a, u, dx, dy)}" ${attrs}/>`;

// Значок трея: { app: 'runwa'|'starshoy', state, style, os: 'mac'|'win', u, colors }.
// state: runwa — 'mark' | '2' | '10' | '+'; starshoy — 'idle' | 'recording' | 'finishing'.
// Шаблонные стили рисуются чёрным (tint) с прозрачностью: macOS перекрашивает их сама; tint — для показа на странице.
export const trayIcon = ({ app, state = app === 'runwa' ? 'mark' : 'idle', style, os, u, colors: C, tint = '#000' }) => {
  const { w, h, box } = GRID[os];
  const dx = (box - w) / 2, dy = (box - (h + EDGE)) / 2, N = box * u;
  const m = mark(app, state, w, h);
  const rec = app === 'starshoy' && state === 'recording';
  const id = `k${app[0]}${os[0]}${u}${style[0]}${state}`.replace(/\W/g, '');
  let body;
  // в записи шаблонные стили меняются местами: сплошная ↔ контур — состояние видно и без цвета
  const s = rec && style === 'silhouette' ? 'outline' : rec && style === 'outline' ? 'silhouette' : style;
  if (s === 'yellow') {
    const [fill, edge] = rec ? [C.rec, C.recEdge] : [C.plate, C.edge];
    body = poly(edgeBand(w, h), u, dx, dy, `fill="${edge}"`) + poly(plateShape(w, h), u, dx, dy, `fill="${fill}"`) + m.map((p) => poly(p, u, dx, dy, `fill="${C.ink}"`)).join('');
  } else if (s === 'silhouette') {
    body = `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${N}" height="${N}"><rect width="${N}" height="${N}" fill="#fff"/>${m.map((p) => poly(p, u, dx, dy, 'fill="#000"')).join('')}</mask>` +
      poly(plateShape(w, h), u, dx, dy, `fill="${tint}" mask="url(#${id})"`) + poly(edgeBand(w, h), u, dx, dy, `fill="${tint}" fill-opacity=".45"`);
  } else { // outline
    const t = Math.max(1 / u, 0.5); // 1 px на @1x, 2 px на @2x
    const outer = [[CUT, 0], [w, 0], [w, h - CUT + EDGE], [w - CUT, h + EDGE], [0, h + EDGE], [0, CUT]];
    const inner = plateInner(w, h, t);
    body = `<path fill="${tint}" fill-rule="evenodd" d="M${pts(outer, u, dx, dy).replace(/ /g, ' L')} Z M${pts(inner, u, dx, dy).replace(/ /g, ' L')} Z"/>` +
      m.map((p) => poly(p, u, dx, dy, `fill="${tint}"`)).join('');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="${N}" height="${N}">${body}</svg>`;
};

// Иконка приложения на пластине. shape: 'mac' — пластина на чёрной плитке macOS (824 в поле 1024);
// 'win' — сама пластина с кромкой, без плитки (углы прозрачные).
export const plateAppIcon = ({ app, shape, colors: C }) => {
  const head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">';
  const [w, h] = [9, 7];
  const m = mark(app, app === 'runwa' ? 'mark' : 'idle', w, h);
  const draw = (u, dx, dy) => poly(edgeBand(w, h), u, dx, dy, `fill="${C.edge}"`) + poly(plateShape(w, h), u, dx, dy, `fill="${C.plate}"`) + m.map((p) => poly(p, u, dx, dy, `fill="${C.ink}"`)).join('');
  if (shape === 'mac') {
    const u = 72, ox = (1024 - w * u) / 2 / u, oy = (1024 - (h + EDGE) * u) / 2 / u; // пластина 648×504 на плитке 824
    return `${head}<rect x="100" y="100" width="824" height="824" rx="185" fill="${C.bg}"/>${draw(u, ox, oy)}<rect x="103" y="103" width="818" height="818" rx="182" fill="none" stroke="${C.rim}" stroke-width="6"/></svg>\n`;
  }
  const u = 1024 / w, oy = (1024 - (h + EDGE) * u) / 2 / u;
  return `${head}${draw(u, 0, oy)}</svg>\n`;
};
