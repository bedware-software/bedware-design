// Проверка «усов» (решение владельца 2026-12-11, DECISIONS.md «Усы запрещены»).
//
// «Усы» — полоса или обводка с одного края элемента со скруглёнными углами: браузер загибает её по
// скруглению, и сверху и снизу у полосы появляются «усики». Так бывает от
//   - рамки с одного края: `border-left: 3px solid …`, `border-left-width`, `border-inline-start`,
//     `border-width: 0 0 0 3px`, отдельный цвет или стиль одного края (`border-left-color`);
//   - внутренней тени с одного края: `box-shadow: inset 3px 0 0 …` (тень тоже идёт по скруглению)
// вместе со скруглением тех углов, которых касается этот край.
//
// Прямая полоса без загиба (у Notice, ChoiceCards, Nav: углы с её стороны острые) — разрешена.
// Выделять вместо полосы — заливкой (`selected-bg`, `plate` 20%), как в дизайн-системе.
//
// Проверка смотрит не только одно правило, но и семейство правил одного элемента: `.card` со
// скруглением и `.card.is-sel` с полосой — это тот же элемент, усы будут. Модуль без зависимостей
// и без Node: годится и для тестов, и для командной строки (`bw-no-whiskers`).

export type Side = 'left' | 'right' | 'top' | 'bottom'
type Corner = 'tl' | 'tr' | 'br' | 'bl'

export interface CssRule {
  file: string
  line: number
  selectors: string[]
  decls: Map<string, string>
}

export interface Whisker {
  file: string
  /** строка правила с полосой */
  line: number
  selector: string
  /** что рисует полосу: `border-left: 3px solid …` */
  edge: string
  side: Side
  /** откуда скругление: строка и правило (может совпадать с правилом полосы) */
  radiusFile: string
  radiusLine: number
  radiusSelector: string
  radius: string
}

const SIDE_CORNERS: Record<Side, Corner[]> = { left: ['tl', 'bl'], right: ['tr', 'br'], top: ['tl', 'tr'], bottom: ['bl', 'br'] }
/** Второй край, который сходится с краем `side` в углу `corner`. */
const OTHER_SIDE: Record<Corner, [Side, Side]> = { tl: ['left', 'top'], tr: ['top', 'right'], br: ['right', 'bottom'], bl: ['bottom', 'left'] }
const otherSide = (corner: Corner, side: Side): Side => OTHER_SIDE[corner].find((s) => s !== side)!
const LOGICAL: Record<string, Side> = { 'inline-start': 'left', 'inline-end': 'right', 'block-start': 'top', 'block-end': 'bottom' }
const CORNER_PROPS: Record<string, Corner> = {
  'border-top-left-radius': 'tl', 'border-top-right-radius': 'tr', 'border-bottom-right-radius': 'br', 'border-bottom-left-radius': 'bl',
  'border-start-start-radius': 'tl', 'border-start-end-radius': 'tr', 'border-end-end-radius': 'br', 'border-end-start-radius': 'bl',
}

// ---------- разбор CSS ----------

/** Делит строку по разделителю на верхнем уровне: вне скобок и кавычек. */
export function splitTop(s: string, sep: string): string[] {
  const out: string[] = []
  let depth = 0, quote = '', cur = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!
    if (quote) { cur += c; if (c === '\\') { cur += s[++i] ?? ''; continue } if (c === quote) quote = ''; continue }
    if (c === '"' || c === "'") { quote = c; cur += c; continue }
    if (c === '(' || c === '[') depth++
    else if (c === ')' || c === ']') depth--
    if (c === sep && depth === 0) { out.push(cur); cur = ''; continue }
    cur += c
  }
  out.push(cur)
  return out
}

/** Убирает комментарии, сохраняя переводы строк (номера строк остаются верными). */
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
}

const GROUPING_AT = /^@(media|supports|container|layer|scope|document|starting-style)\b/i

/** Правила CSS с объявлениями; @media и подобные раскрываются, вложенность (`&`) поддерживается. */
export function parseCss(source: string, file = '<css>'): CssRule[] {
  const css = stripComments(source)
  const rules: CssRule[] = []

  const lineAt = (pos: number) => { let n = 1; for (let k = 0; k < pos; k++) if (css.charCodeAt(k) === 10) n++; return n }

  // Читает содержимое блока от позиции после `{` до парной `}`; возвращает [тело, позиция после `}`].
  const readBlock = (from: number): [string, number] => {
    let depth = 1, quote = '', k = from
    for (; k < css.length; k++) {
      const c = css[k]
      if (quote) { if (c === '\\') { k++; continue } if (c === quote) quote = ''; continue }
      if (c === '"' || c === "'") quote = c
      else if (c === '{') depth++
      else if (c === '}') { if (--depth === 0) break }
    }
    return [css.slice(from, k), k + 1]
  }

  const resolve = (parents: string[], sel: string): string[] => {
    const own = splitTop(sel, ',').map((s) => s.trim()).filter(Boolean)
    if (!parents.length) return own
    const out: string[] = []
    for (const p of parents) for (const s of own) out.push(s.includes('&') ? s.replace(/&/g, p) : `${p} ${s}`)
    return out
  }

  // Разбирает отрезок [start, end) как список правил (или тело правила с вложенными правилами).
  const walk = (start: number, end: number, parents: string[]): Map<string, string> => {
    const decls = new Map<string, string>()
    let k = start, buf = '', bufStart = start, quote = '', paren = 0
    const flushDecl = () => {
      const d = buf.trim()
      if (d && !d.startsWith('@')) {
        const colon = d.indexOf(':')
        if (colon > 0) decls.set(d.slice(0, colon).trim().toLowerCase(), d.slice(colon + 1).replace(/!important\s*$/i, '').trim())
      }
      buf = ''
    }
    while (k < end) {
      const c = css[k]!
      if (quote) { buf += c; if (c === '\\') { buf += css[k + 1] ?? ''; k += 2; continue } if (c === quote) quote = ''; k++; continue }
      if (c === '"' || c === "'") { quote = c; buf += c; k++; continue }
      if (c === '(') paren++
      if (c === ')') paren--
      if (c === ';' && paren === 0) { flushDecl(); k++; bufStart = k; continue }
      if (c === '{' && paren === 0) {
        const prelude = buf.trim()
        const preludeStart = bufStart + (buf.length - buf.trimStart().length)
        buf = ''
        const [, after] = readBlock(k + 1)
        const bodyStart = k + 1, bodyEnd = after - 1
        if (prelude.startsWith('@')) {
          if (GROUPING_AT.test(prelude)) {
            const inner = walk(bodyStart, bodyEnd, parents)
            if (inner.size && parents.length) rules.push({ file, line: lineAt(preludeStart), selectors: parents, decls: inner })
          }
          // @keyframes, @font-face, @property и прочие — не правила элементов
        } else {
          const selectors = resolve(parents, prelude)
          const own = walk(bodyStart, bodyEnd, selectors)
          if (own.size) rules.push({ file, line: lineAt(preludeStart), selectors, decls: own })
        }
        k = after
        bufStart = k
        continue
      }
      if (!buf.trim()) bufStart = k
      buf += c
      k++
    }
    flushDecl()
    return decls
  }

  walk(0, css.length, [])
  // walk добавляет вложенные правила раньше внешнего; для отчёта порядок по строкам удобнее.
  rules.sort((a, b) => a.line - b.line)

  return rules
}

/** Собирает `--переменные` из правил (для разбора `var(--bw-radius-lg)`). */
export function collectVars(rules: CssRule[], into = new Map<string, string>()): Map<string, string> {
  for (const r of rules) for (const [p, v] of r.decls) if (p.startsWith('--')) into.set(p, v)
  return into
}

// ---------- значения ----------

function resolveVars(value: string, vars: Map<string, string>, depth = 0): string {
  if (depth > 8) return value
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (_, name: string, fallback?: string) => {
    const v = vars.get(name) ?? fallback?.trim()
    return v === undefined ? `var(${name})` : resolveVars(v, vars, depth + 1)
  })
}

/** Длина равна нулю? `null` — не знаем (неизвестная переменная, calc). */
function isZero(token: string): boolean | null {
  const t = token.trim().toLowerCase()
  if (/^[-+]?0*\.?0+(px|r?em|%|vh|vw|ch|ex|pt|cqw|cqh)?$/.test(t)) return true
  if (/^[-+]?\d*\.?\d+[a-z%]*$/.test(t)) return false
  return null
}

const BORDER_NONE = /^(none|hidden|0|0px|initial|unset|inherit|revert|revert-layer)$/i

/** Рисует ли значение `border-<side>` что-то видимое. */
function sideBorderVisible(value: string): boolean {
  const v = value.trim()
  if (BORDER_NONE.test(v)) return false
  const parts = v.split(/\s+/)
  if (parts.some((p) => /^(none|hidden)$/i.test(p))) return false
  if (parts.some((p) => isZero(p) === true)) return false
  if (parts.some((p) => /^transparent$/i.test(p)) && parts.length <= 3) return false
  return true
}

/** Четыре значения `top right bottom left` из сокращения (`border-width: 0 0 0 3px`). */
function fourValues(value: string): [string, string, string, string] | null {
  const p = splitTop(value.trim(), ' ').filter(Boolean)
  if (p.length === 1) return [p[0]!, p[0]!, p[0]!, p[0]!]
  if (p.length === 2) return [p[0]!, p[1]!, p[0]!, p[1]!]
  if (p.length === 3) return [p[0]!, p[1]!, p[2]!, p[1]!]
  if (p.length === 4) return [p[0]!, p[1]!, p[2]!, p[3]!]
  return null
}

/** Края, на которых правило рисует полосу; ключ — край, значение — объявление. */
function sideEdges(decls: Map<string, string>): Map<Side, string> {
  const out = new Map<Side, string>()
  for (const [prop, value] of decls) {
    let m = /^border-(left|right|top|bottom|inline-start|inline-end|block-start|block-end)(?:-(width|color|style))?$/.exec(prop)
    if (m) {
      const side = (LOGICAL[m[1]!] ?? m[1]) as Side
      const part = m[2]
      const visible = part === 'width' ? isZero(value) !== true && !BORDER_NONE.test(value)
        : part === 'style' ? !/^(none|hidden)$/i.test(value.trim())
        : part === 'color' ? !/^(transparent|inherit|currentcolor|initial|unset)$/i.test(value.trim())
        : sideBorderVisible(value)
      // тот же край, что и вся рамка (`border: 1px solid X; border-left: 1px solid X`), — не полоса
      const all = decls.get('border' + (part ? `-${part}` : ''))
      const same = all !== undefined && all.trim().toLowerCase() === value.trim().toLowerCase()
      if (visible && !same) out.set(side, `${prop}: ${value}`)
      continue
    }
    m = /^border-(width|style|color)$/.exec(prop)
    if (m) {
      const four = fourValues(value)
      if (!four) continue
      if (new Set(four.map((v) => v.toLowerCase())).size === 1) continue
      const sides: Side[] = ['top', 'right', 'bottom', 'left']
      // Отличается один край от остальных — это и есть полоса с одного края.
      four.forEach((v, idx) => {
        const others = four.filter((_, j) => j !== idx)
        if (others.every((o) => o.toLowerCase() !== v.toLowerCase())) {
          const visible = m![1] === 'width' ? isZero(v) !== true : m![1] === 'style' ? !/^(none|hidden)$/i.test(v) : !/^transparent$/i.test(v)
          if (visible) out.set(sides[idx]!, `${prop}: ${value}`)
        }
      })
      continue
    }
    if (prop === 'box-shadow') {
      for (const shadow of splitTop(value, ',')) {
        const tokens = splitTop(shadow.trim(), ' ').filter(Boolean)
        if (!tokens.some((t) => t.toLowerCase() === 'inset')) continue
        const lengths = tokens.filter((t) => isZero(t) !== null)
        if (lengths.length < 2) continue
        const [x, y, blur = '0'] = lengths as [string, string, string?]
        if (isZero(blur) === false) continue // размытая тень — не полоса
        const xz = isZero(x), yz = isZero(y)
        let side: Side | null = null
        if (xz === false && yz === true) side = x.trim().startsWith('-') ? 'right' : 'left'
        else if (yz === false && xz === true) side = y.trim().startsWith('-') ? 'bottom' : 'top'
        if (side) out.set(side, `box-shadow: ${shadow.trim()}`)
      }
    }
  }
  return out
}

/** Скругления до этого порога — «почти острые углы» пластин и поля (`radius-plate`, DECISIONS «Поле ввода»):
 *  кромка 2–5px на таком углу не загибается видимо. */
export const SHARP_MAX_PX = 2

interface CornerValue { text: string; px: number | null; inherit: boolean }

function toPx(token: string): number | null {
  const m = /^([-+]?\d*\.?\d+)(px|rem|em)?$/i.exec(token.trim())
  if (!m) return null
  const n = parseFloat(m[1]!)
  return m[2] && m[2].toLowerCase() !== 'px' ? n * 16 : n
}

/** Скругления углов, которые правило задаёт сам. */
function cornerRadii(decls: Map<string, string>, vars: Map<string, string>): Map<Corner, CornerValue> {
  const out = new Map<Corner, CornerValue>()
  const read = (raw: string, text: string): CornerValue => {
    const v = resolveVars(raw, vars).trim()
    if (/^inherit$/i.test(v)) return { text, px: null, inherit: true }
    if (/^(none|initial|unset|revert|revert-layer)$/i.test(v)) return { text, px: 0, inherit: false }
    // `8px 4px` у отдельного угла или после `/`: берём наибольший радиус.
    let max = 0
    for (const t of v.split(/[\s/]+/).filter(Boolean)) {
      const px = toPx(t)
      if (px === null) return { text, px: null, inherit: false }
      max = Math.max(max, px)
    }
    return { text, px: max, inherit: false }
  }
  for (const [prop, value] of decls) {
    if (prop !== 'border-radius') continue
    const [h, vv] = value.split('/')
    const four = fourValues(h!)
    const fourV = vv ? fourValues(vv) : null
    if (!four) continue
    const corners: Corner[] = ['tl', 'tr', 'br', 'bl']
    four.forEach((v, idx) => out.set(corners[idx]!, read(fourV ? `${v} ${fourV[idx]}` : v, `border-radius: ${value}`)))
  }
  for (const [prop, value] of decls) {
    const corner = CORNER_PROPS[prop]
    if (corner) out.set(corner, read(value, `${prop}: ${value}`))
  }
  return out
}

// ---------- семейства правил одного элемента ----------

interface ElementKey { tag: string; classes: Set<string>; pseudo: string }

/** Ключ элемента: последний составной селектор без псевдоклассов и атрибутов. */
function elementKey(selector: string): ElementKey {
  const parts = splitTop(selector.trim().replace(/\s*([>+~])\s*/g, ' '), ' ').filter(Boolean)
  const last = parts[parts.length - 1] ?? ''
  let pseudo = ''
  const pm = /::?(before|after|marker|backdrop|placeholder|first-line|first-letter|selection)\b/i.exec(last)
  if (pm) pseudo = pm[1]!.toLowerCase()
  // убрать :not(...), :is(...) и прочие псевдоклассы, атрибуты и псевдоэлементы
  const bare = last.replace(/::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g, '').replace(/\[[^\]]*\]/g, '')
  const classes = new Set<string>()
  for (const m of bare.matchAll(/\.([\w-]+)/g)) {
    classes.add(m[1]!)
    const base = m[1]!.split('--')[0]! // BEM-модификатор `a--b` стоит на том же элементе, что `a`
    if (base !== m[1]) classes.add(base)
  }
  for (const m of bare.matchAll(/#([\w-]+)/g)) classes.add('#' + m[1]!)
  const tag = (/^[a-z][\w-]*/i.exec(bare)?.[0] ?? '').toLowerCase()
  // звено без классов (`.title > span`): элемент узнаём по ближайшему предку с классами
  if (!classes.size) {
    for (let k = parts.length - 2; k >= 0 && !classes.size; k--) {
      const up = parts[k]!.replace(/::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g, '').replace(/\[[^\]]*\]/g, '')
      for (const m of up.matchAll(/[.#]([\w-]+)/g)) classes.add('^' + m[1]!)
    }
  }
  return { tag, classes, pseudo }
}

/** Правило `general` действует на любой элемент, к которому применимо `specific` (по последнему звену). */
function covers(general: ElementKey, specific: ElementKey): boolean {
  if (general.pseudo !== specific.pseudo) return false
  if (general.tag && general.tag !== specific.tag) return false
  if (!general.classes.size) return general.tag !== '' && general.tag === specific.tag
  return [...general.classes].every((c) => specific.classes.has(c))
}

/** Специфичность селектора: [id, классы/атрибуты/псевдоклассы, теги/псевдоэлементы]. */
function specificity(selector: string): number {
  const s = selector.replace(/:(?:not|is|has)\(/g, ' (').replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '')
  const ids = (s.match(/#[\w-]+/g) ?? []).length
  const legacy = (s.match(/(?:^|[^:]):(?:before|after)\b/g) ?? []).length // `:before` старой записью — тоже псевдоэлемент
  const pseudoEl = (s.match(/::[\w-]+/g) ?? []).length + legacy
  const cls = (s.match(/\.[\w-]+|\[[^\]]*\]/g) ?? []).length + (s.replace(/::[\w-]+/g, '').match(/:[\w-]+/g) ?? []).length - legacy
  const tags = (s.replace(/\[[^\]]*\]|\([^)]*\)/g, '').match(/(^|[\s>+~(])[a-z][\w-]*/gi) ?? []).length + pseudoEl
  return ids * 1e6 + cls * 1e3 + tags
}

interface Entry { rule: CssRule; order: number; selector: string; key: ElementKey; spec: number; corners: Map<Corner, CornerValue> }

/** Ищет усы в наборе правил (одного или нескольких файлов). */
export function findWhiskersInRules(rules: CssRule[], vars = collectVars(rules)): Whisker[] {
  const entries: Entry[] = []
  rules.forEach((rule, order) => {
    const corners = cornerRadii(rule.decls, vars)
    for (const selector of rule.selectors) entries.push({ rule, order, selector, key: elementKey(selector), spec: specificity(selector), corners })
  })
  const withRadius = entries.filter((e) => e.corners.size)

  // Скругление угла у элемента с селектором `sel`: побеждает по каскаду среди правил, которые точно на нём
  // действуют; `inherit` у псевдоэлемента берётся у хозяина. Возвращает правило и значение или null.
  const effective = (key: ElementKey, spec: number, order: number, corner: Corner, depth = 0): { e: Entry; v: CornerValue; px: number | null } | null => {
    let best: Entry | null = null
    for (const e of withRadius) {
      if (!e.corners.has(corner) || !covers(e.key, key)) continue
      const eSpec = e.spec, eOrder = e.order
      // правило уточнённее того, для кого считаем, не обязано на нём действовать — его учитываем отдельно
      if (eSpec > spec) continue
      if (!best || eSpec > best.spec || (eSpec === best.spec && eOrder >= best.order)) best = e
    }
    if (!best) return null
    const v = best.corners.get(corner)!
    if (v.inherit && key.pseudo && depth < 3) {
      const host: ElementKey = { ...key, pseudo: '' }
      const h = effective(host, spec, order, corner, depth + 1)
      return { e: best, v, px: h ? h.px : 0 }
    }
    return { e: best, v, px: v.px }
  }
  const rounded = (px: number | null) => px === null || px > SHARP_MAX_PX

  const found: Whisker[] = []
  for (const stripe of entries) {
    const edges = sideEdges(stripe.rule.decls)
    for (const [side, edge] of edges) {
      // край возвращает ту же рамку, что у всего элемента (`border: 1px solid X` в общем правиле,
      // `border-bottom: 1px solid X` в уточнении), — это целая рамка, а не полоса
      const m = /^border-[a-z-]+?(?:-(width|color|style))?: (.*)$/.exec(edge)
      if (m && entries.some((e) => {
        if (!covers(e.key, stripe.key)) return false
        const all = e.rule.decls.get('border' + (m[1] ? `-${m[1]}` : ''))
        return all !== undefined && all.trim().toLowerCase() === m[2]!.trim().toLowerCase()
      })) continue
      for (const corner of SIDE_CORNERS[side]) {
        // рамка и на соседнем крае (буква «П», уголок) — в этом углу она замкнута, хвоста нет
        if (edges.has(otherSide(corner, side))) continue
        // 1) скругление, которое точно действует на элемент с полосой
        let hit = effective(stripe.key, stripe.spec, stripe.order, corner)
        let px: number | null = hit ? hit.px : 0
        // 2) правила-уточнения того же элемента (`.card.is-big`) могут добавить скругление поверх
        if (!hit || !rounded(px)) {
          for (const e of withRadius) {
            if (e === stripe || !e.corners.has(corner) || e.spec <= stripe.spec || !covers(stripe.key, e.key)) continue
            const v = e.corners.get(corner)!
            const epx = v.inherit ? effective({ ...e.key, pseudo: '' }, e.spec, e.order, corner)?.px ?? 0 : v.px
            if (rounded(epx)) { hit = { e, v, px: epx }; px = epx; break }
          }
        }
        if (hit && rounded(px)) {
          found.push({
            file: stripe.rule.file, line: stripe.rule.line, selector: stripe.selector, edge, side,
            radiusFile: hit.e.rule.file, radiusLine: hit.e.rule.line, radiusSelector: hit.e.selector, radius: hit.v.inherit ? `inherit → ${px ?? '?'}px` : hit.v.text,
          })
          break
        }
      }
    }
  }
  return found
}

/** Ищет усы в тексте CSS. `vars` — переменные извне (например, из tokens.css пакета). */
export function findWhiskers(css: string, file = '<css>', vars?: Map<string, string>): Whisker[] {
  const rules = parseCss(css, file)
  return findWhiskersInRules(rules, collectVars(rules, new Map(vars)))
}

/** CSS из `<style>` в .html, .astro, .vue, .svelte — с сохранением номеров строк. */
export function extractStyleBlocks(source: string): string {
  let out = ''
  let last = 0
  for (const m of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const start = m.index! + m[0].indexOf('>') + 1
    out += source.slice(last, start).replace(/[^\n]/g, ' ')
    out += m[1]
    last = start + m[1]!.length
  }
  out += source.slice(last).replace(/[^\n]/g, ' ')
  return out
}

export function formatWhisker(w: Whisker): string {
  const where = w.radiusFile === w.file && w.radiusLine === w.line && w.radiusSelector === w.selector ? 'в том же правиле'
    : `${w.radiusFile === w.file ? 'строка ' : w.radiusFile + ':'}${w.radiusLine}, ${w.radiusSelector}`
  return `${w.file}:${w.line}  ${w.selector}\n    полоса с одного края (${w.side}): ${w.edge}\n    скругление: ${w.radius} (${where})`
}

export const WHISKERS_RULE = 'Усы запрещены: полоса или обводка с одного края не идёт по скруглённым углам. ' +
  'Выделяйте заливкой (selected-bg, plate 20%); прямая полоса — только при острых углах с её стороны.'

// ---------- классы Tailwind (Runwa, Vimperium) ----------

const TW_SIDE: Record<string, Side> = { l: 'left', r: 'right', t: 'top', b: 'bottom', s: 'left', e: 'right' }
const TW_CORNERS: Record<string, Corner[]> = {
  '': ['tl', 'tr', 'br', 'bl'], l: ['tl', 'bl'], r: ['tr', 'br'], t: ['tl', 'tr'], b: ['bl', 'br'], s: ['tl', 'bl'], e: ['tr', 'br'],
  tl: ['tl'], tr: ['tr'], br: ['br'], bl: ['bl'], ss: ['tl'], se: ['tr'], ee: ['br'], es: ['bl'],
}
/** Скругления Tailwind, которые не больше SHARP_MAX_PX. */
const TW_SHARP = /^(none|xs|\[(0|[0-2](\.\d+)?px)\])$/

/** Одна строка классов: полоса с одного края (`border-l-2`, `shadow-[inset_3px_0_0_…]`) и скругление её углов. */
export function findWhiskersInClassList(classList: string): { edge: string; side: Side; radius: string } | null {
  const tokens = classList.split(/\s+/).filter(Boolean).map((t) => t.replace(/^!/, '').split(':').pop()!.replace(/^!/, ''))
  const edges: { edge: string; side: Side }[] = []
  const rounded = new Map<Corner, string>()
  const hasFullBorder = tokens.some((t) => /^border(-\d+|-\[[^\]]+\])?$/.test(t))
  for (const t of tokens) {
    let m = /^border-([lrtbsexy])(?:-(\d+|\[[^\]]+\]))?$/.exec(t)
    if (m) {
      if (m[2] === '0' || /^\[0(px)?\]$/.test(m[2] ?? '')) continue
      // `border border-l` — та же рамка со всех сторон, не полоса
      if (!m[2] && hasFullBorder) continue
      const sides: Side[] = m[1] === 'x' ? ['left', 'right'] : m[1] === 'y' ? ['top', 'bottom'] : [TW_SIDE[m[1]!]!]
      for (const side of sides) edges.push({ edge: t, side })
      continue
    }
    m = /^shadow-\[inset_([^\]]+)\]$/.exec(t)
    if (m) {
      const [x = '0', y = '0', blur = '0'] = m[1]!.split('_')
      if (isZero(blur) === false) continue
      const xz = isZero(x), yz = isZero(y)
      if (xz === false && yz === true) edges.push({ edge: t, side: x.startsWith('-') ? 'right' : 'left' })
      else if (yz === false && xz === true) edges.push({ edge: t, side: y.startsWith('-') ? 'bottom' : 'top' })
      continue
    }
    m = /^rounded(?:-(tl|tr|br|bl|ss|se|ee|es|[lrtbse]))?(?:-(.+))?$/.exec(t)
    if (m) {
      if (m[2] && TW_SHARP.test(m[2])) continue
      for (const c of TW_CORNERS[m[1] ?? '']!) rounded.set(c, t)
    }
  }
  const sided = new Set(edges.map((e) => e.side))
  for (const { edge, side } of edges) {
    const r = SIDE_CORNERS[side].filter((c) => !sided.has(otherSide(c, side))).map((c) => rounded.get(c)).find(Boolean)
    if (r) return { edge, side, radius: r }
  }
  return null
}

/** Ищет в исходнике (tsx, jsx, html, astro…) строки классов с усами: `class="…"`, `className="…"`, любые литералы. */
export function findWhiskersInClasses(source: string, file = '<source>'): Whisker[] {
  const found: Whisker[] = []
  const lineAt = (pos: number) => source.slice(0, pos).split('\n').length
  for (const m of source.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.){0,2000})\1/g)) {
    const text = m[2]!
    if (!/\bborder-[lrtbse]\b|shadow-\[inset/.test(text) || !/\brounded\b/.test(text)) continue
    const hit = findWhiskersInClassList(text.replace(/\$\{[^}]*\}/g, ' '))
    if (!hit) continue
    const line = lineAt(m.index!)
    found.push({ file, line, selector: text.length > 80 ? text.slice(0, 77) + '…' : text, edge: hit.edge, side: hit.side, radiusFile: file, radiusLine: line, radiusSelector: text, radius: hit.radius })
  }
  return found
}

// ---------- проверка набора файлов ----------

export interface SourceFile { file: string; text: string }

const STYLE_EXT = /\.(css|scss|pcss|postcss)$/i
const MARKUP_EXT = /\.(html?|astro|vue|svelte)$/i
const SCRIPT_EXT = /\.(tsx|jsx|ts|js|mjs|cjs)$/i

/** Проверяет файлы приложения вместе: семейства правил собираются по всем файлам сразу.
 *  `context` — CSS, который приложение подключает, но не правит (styles.css и tokens.css пакета):
 *  из него берутся переменные и правила, а усы в отчёт попадают, только если в них участвует файл приложения. */
export function checkSources(files: SourceFile[], context: SourceFile[] = []): Whisker[] {
  const own = new Set(files.map((f) => f.file))
  const rules: CssRule[] = []
  const found: Whisker[] = []
  for (const f of [...context, ...files]) {
    const isOwn = own.has(f.file)
    if (STYLE_EXT.test(f.file)) rules.push(...parseCss(f.text, f.file))
    else if (MARKUP_EXT.test(f.file)) {
      rules.push(...parseCss(extractStyleBlocks(f.text), f.file))
      if (isOwn) found.push(...findWhiskersInClasses(f.text, f.file))
    } else if (SCRIPT_EXT.test(f.file) && isOwn) found.push(...findWhiskersInClasses(f.text, f.file))
  }
  const vars = collectVars(rules)
  for (const w of findWhiskersInRules(rules, vars)) {
    if (!own.has(w.file) && !own.has(w.radiusFile)) continue
    found.push(w)
  }
  return found
}
