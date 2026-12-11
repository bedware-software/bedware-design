#!/usr/bin/env node

// packages/ui/bin/no-whiskers.mjs
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// packages/ui/src/lint/whiskers.ts
var SIDE_CORNERS = { left: ["tl", "bl"], right: ["tr", "br"], top: ["tl", "tr"], bottom: ["bl", "br"] };
var OTHER_SIDE = { tl: ["left", "top"], tr: ["top", "right"], br: ["right", "bottom"], bl: ["bottom", "left"] };
var otherSide = (corner, side) => OTHER_SIDE[corner].find((s) => s !== side);
var LOGICAL = { "inline-start": "left", "inline-end": "right", "block-start": "top", "block-end": "bottom" };
var CORNER_PROPS = {
  "border-top-left-radius": "tl",
  "border-top-right-radius": "tr",
  "border-bottom-right-radius": "br",
  "border-bottom-left-radius": "bl",
  "border-start-start-radius": "tl",
  "border-start-end-radius": "tr",
  "border-end-end-radius": "br",
  "border-end-start-radius": "bl"
};
function splitTop(s, sep) {
  const out = [];
  let depth = 0, quote = "", cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === "\\") {
        cur += s[++i] ?? "";
        continue;
      }
      if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      cur += c;
      continue;
    }
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    if (c === sep && depth === 0) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out;
}
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}
var GROUPING_AT = /^@(media|supports|container|layer|scope|document|starting-style)\b/i;
function parseCss(source, file = "<css>") {
  const css = stripComments(source);
  const rules = [];
  const lineAt = (pos) => {
    let n = 1;
    for (let k = 0; k < pos; k++) if (css.charCodeAt(k) === 10) n++;
    return n;
  };
  const readBlock = (from) => {
    let depth = 1, quote = "", k = from;
    for (; k < css.length; k++) {
      const c = css[k];
      if (quote) {
        if (c === "\\") {
          k++;
          continue;
        }
        if (c === quote) quote = "";
        continue;
      }
      if (c === '"' || c === "'") quote = c;
      else if (c === "{") depth++;
      else if (c === "}") {
        if (--depth === 0) break;
      }
    }
    return [css.slice(from, k), k + 1];
  };
  const resolve = (parents, sel) => {
    const own = splitTop(sel, ",").map((s) => s.trim()).filter(Boolean);
    if (!parents.length) return own;
    const out = [];
    for (const p of parents) for (const s of own) out.push(s.includes("&") ? s.replace(/&/g, p) : `${p} ${s}`);
    return out;
  };
  const walk2 = (start, end, parents) => {
    const decls = /* @__PURE__ */ new Map();
    let k = start, buf = "", bufStart = start, quote = "", paren = 0;
    const flushDecl = () => {
      const d = buf.trim();
      if (d && !d.startsWith("@")) {
        const colon = d.indexOf(":");
        if (colon > 0) decls.set(d.slice(0, colon).trim().toLowerCase(), d.slice(colon + 1).replace(/!important\s*$/i, "").trim());
      }
      buf = "";
    };
    while (k < end) {
      const c = css[k];
      if (quote) {
        buf += c;
        if (c === "\\") {
          buf += css[k + 1] ?? "";
          k += 2;
          continue;
        }
        if (c === quote) quote = "";
        k++;
        continue;
      }
      if (c === '"' || c === "'") {
        quote = c;
        buf += c;
        k++;
        continue;
      }
      if (c === "(") paren++;
      if (c === ")") paren--;
      if (c === ";" && paren === 0) {
        flushDecl();
        k++;
        bufStart = k;
        continue;
      }
      if (c === "{" && paren === 0) {
        const prelude = buf.trim();
        const preludeStart = bufStart + (buf.length - buf.trimStart().length);
        buf = "";
        const [, after] = readBlock(k + 1);
        const bodyStart = k + 1, bodyEnd = after - 1;
        if (prelude.startsWith("@")) {
          if (GROUPING_AT.test(prelude)) {
            const inner = walk2(bodyStart, bodyEnd, parents);
            if (inner.size && parents.length) rules.push({ file, line: lineAt(preludeStart), selectors: parents, decls: inner });
          }
        } else {
          const selectors = resolve(parents, prelude);
          const own = walk2(bodyStart, bodyEnd, selectors);
          if (own.size) rules.push({ file, line: lineAt(preludeStart), selectors, decls: own });
        }
        k = after;
        bufStart = k;
        continue;
      }
      if (!buf.trim()) bufStart = k;
      buf += c;
      k++;
    }
    flushDecl();
    return decls;
  };
  walk2(0, css.length, []);
  rules.sort((a, b) => a.line - b.line);
  return rules;
}
function collectVars(rules, into = /* @__PURE__ */ new Map()) {
  for (const r of rules) for (const [p, v] of r.decls) if (p.startsWith("--")) into.set(p, v);
  return into;
}
function resolveVars(value, vars, depth = 0) {
  if (depth > 8) return value;
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (_, name, fallback) => {
    const v = vars.get(name) ?? fallback?.trim();
    return v === void 0 ? `var(${name})` : resolveVars(v, vars, depth + 1);
  });
}
function isZero(token) {
  const t = token.trim().toLowerCase();
  if (/^[-+]?0*\.?0+(px|r?em|%|vh|vw|ch|ex|pt|cqw|cqh)?$/.test(t)) return true;
  if (/^[-+]?\d*\.?\d+[a-z%]*$/.test(t)) return false;
  return null;
}
var BORDER_NONE = /^(none|hidden|0|0px|initial|unset|inherit|revert|revert-layer)$/i;
function sideBorderVisible(value) {
  const v = value.trim();
  if (BORDER_NONE.test(v)) return false;
  const parts = v.split(/\s+/);
  if (parts.some((p) => /^(none|hidden)$/i.test(p))) return false;
  if (parts.some((p) => isZero(p) === true)) return false;
  if (parts.some((p) => /^transparent$/i.test(p)) && parts.length <= 3) return false;
  return true;
}
function fourValues(value) {
  const p = splitTop(value.trim(), " ").filter(Boolean);
  if (p.length === 1) return [p[0], p[0], p[0], p[0]];
  if (p.length === 2) return [p[0], p[1], p[0], p[1]];
  if (p.length === 3) return [p[0], p[1], p[2], p[1]];
  if (p.length === 4) return [p[0], p[1], p[2], p[3]];
  return null;
}
function sideEdges(decls) {
  const out = /* @__PURE__ */ new Map();
  for (const [prop, value] of decls) {
    let m = /^border-(left|right|top|bottom|inline-start|inline-end|block-start|block-end)(?:-(width|color|style))?$/.exec(prop);
    if (m) {
      const side = LOGICAL[m[1]] ?? m[1];
      const part = m[2];
      const visible = part === "width" ? isZero(value) !== true && !BORDER_NONE.test(value) : part === "style" ? !/^(none|hidden)$/i.test(value.trim()) : part === "color" ? !/^(transparent|inherit|currentcolor|initial|unset)$/i.test(value.trim()) : sideBorderVisible(value);
      const all = decls.get("border" + (part ? `-${part}` : ""));
      const same = all !== void 0 && all.trim().toLowerCase() === value.trim().toLowerCase();
      if (visible && !same) out.set(side, `${prop}: ${value}`);
      continue;
    }
    m = /^border-(width|style|color)$/.exec(prop);
    if (m) {
      const four = fourValues(value);
      if (!four) continue;
      if (new Set(four.map((v) => v.toLowerCase())).size === 1) continue;
      const sides = ["top", "right", "bottom", "left"];
      four.forEach((v, idx) => {
        const others = four.filter((_, j) => j !== idx);
        if (others.every((o) => o.toLowerCase() !== v.toLowerCase())) {
          const visible = m[1] === "width" ? isZero(v) !== true : m[1] === "style" ? !/^(none|hidden)$/i.test(v) : !/^transparent$/i.test(v);
          if (visible) out.set(sides[idx], `${prop}: ${value}`);
        }
      });
      continue;
    }
    if (prop === "box-shadow") {
      for (const shadow of splitTop(value, ",")) {
        const tokens = splitTop(shadow.trim(), " ").filter(Boolean);
        if (!tokens.some((t) => t.toLowerCase() === "inset")) continue;
        const lengths = tokens.filter((t) => isZero(t) !== null);
        if (lengths.length < 2) continue;
        const [x, y, blur = "0"] = lengths;
        if (isZero(blur) === false) continue;
        const xz = isZero(x), yz = isZero(y);
        let side = null;
        if (xz === false && yz === true) side = x.trim().startsWith("-") ? "right" : "left";
        else if (yz === false && xz === true) side = y.trim().startsWith("-") ? "bottom" : "top";
        if (side) out.set(side, `box-shadow: ${shadow.trim()}`);
      }
    }
  }
  return out;
}
var SHARP_MAX_PX = 2;
function toPx(token) {
  const m = /^([-+]?\d*\.?\d+)(px|rem|em)?$/i.exec(token.trim());
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] && m[2].toLowerCase() !== "px" ? n * 16 : n;
}
function cornerRadii(decls, vars) {
  const out = /* @__PURE__ */ new Map();
  const read = (raw, text) => {
    const v = resolveVars(raw, vars).trim();
    if (/^inherit$/i.test(v)) return { text, px: null, inherit: true };
    if (/^(none|initial|unset|revert|revert-layer)$/i.test(v)) return { text, px: 0, inherit: false };
    let max = 0;
    for (const t of v.split(/[\s/]+/).filter(Boolean)) {
      const px = toPx(t);
      if (px === null) return { text, px: null, inherit: false };
      max = Math.max(max, px);
    }
    return { text, px: max, inherit: false };
  };
  for (const [prop, value] of decls) {
    if (prop !== "border-radius") continue;
    const [h, vv] = value.split("/");
    const four = fourValues(h);
    const fourV = vv ? fourValues(vv) : null;
    if (!four) continue;
    const corners = ["tl", "tr", "br", "bl"];
    four.forEach((v, idx) => out.set(corners[idx], read(fourV ? `${v} ${fourV[idx]}` : v, `border-radius: ${value}`)));
  }
  for (const [prop, value] of decls) {
    const corner = CORNER_PROPS[prop];
    if (corner) out.set(corner, read(value, `${prop}: ${value}`));
  }
  return out;
}
function elementKey(selector) {
  const parts = splitTop(selector.trim().replace(/\s*([>+~])\s*/g, " "), " ").filter(Boolean);
  const last = parts[parts.length - 1] ?? "";
  let pseudo = "";
  const pm = /::?(before|after|marker|backdrop|placeholder|first-line|first-letter|selection)\b/i.exec(last);
  if (pm) pseudo = pm[1].toLowerCase();
  const bare = last.replace(/::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g, "").replace(/\[[^\]]*\]/g, "");
  const classes = /* @__PURE__ */ new Set();
  for (const m of bare.matchAll(/\.([\w-]+)/g)) {
    classes.add(m[1]);
    const base = m[1].split("--")[0];
    if (base !== m[1]) classes.add(base);
  }
  for (const m of bare.matchAll(/#([\w-]+)/g)) classes.add("#" + m[1]);
  const tag = (/^[a-z][\w-]*/i.exec(bare)?.[0] ?? "").toLowerCase();
  if (!classes.size) {
    for (let k = parts.length - 2; k >= 0 && !classes.size; k--) {
      const up = parts[k].replace(/::?[\w-]+(\((?:[^()]|\([^()]*\))*\))?/g, "").replace(/\[[^\]]*\]/g, "");
      for (const m of up.matchAll(/[.#]([\w-]+)/g)) classes.add("^" + m[1]);
    }
  }
  return { tag, classes, pseudo };
}
function covers(general, specific) {
  if (general.pseudo !== specific.pseudo) return false;
  if (general.tag && general.tag !== specific.tag) return false;
  if (!general.classes.size) return general.tag !== "" && general.tag === specific.tag;
  return [...general.classes].every((c) => specific.classes.has(c));
}
function specificity(selector) {
  const s = selector.replace(/:(?:not|is|has)\(/g, " (").replace(/:where\((?:[^()]|\([^()]*\))*\)/g, "");
  const ids = (s.match(/#[\w-]+/g) ?? []).length;
  const legacy = (s.match(/(?:^|[^:]):(?:before|after)\b/g) ?? []).length;
  const pseudoEl = (s.match(/::[\w-]+/g) ?? []).length + legacy;
  const cls = (s.match(/\.[\w-]+|\[[^\]]*\]/g) ?? []).length + (s.replace(/::[\w-]+/g, "").match(/:[\w-]+/g) ?? []).length - legacy;
  const tags = (s.replace(/\[[^\]]*\]|\([^)]*\)/g, "").match(/(^|[\s>+~(])[a-z][\w-]*/gi) ?? []).length + pseudoEl;
  return ids * 1e6 + cls * 1e3 + tags;
}
function findWhiskersInRules(rules, vars = collectVars(rules)) {
  const entries = [];
  rules.forEach((rule, order) => {
    const corners = cornerRadii(rule.decls, vars);
    for (const selector of rule.selectors) entries.push({ rule, order, selector, key: elementKey(selector), spec: specificity(selector), corners });
  });
  const withRadius = entries.filter((e) => e.corners.size);
  const effective = (key, spec, order, corner, depth = 0) => {
    let best = null;
    for (const e of withRadius) {
      if (!e.corners.has(corner) || !covers(e.key, key)) continue;
      const eSpec = e.spec, eOrder = e.order;
      if (eSpec > spec) continue;
      if (!best || eSpec > best.spec || eSpec === best.spec && eOrder >= best.order) best = e;
    }
    if (!best) return null;
    const v = best.corners.get(corner);
    if (v.inherit && key.pseudo && depth < 3) {
      const host = { ...key, pseudo: "" };
      const h = effective(host, spec, order, corner, depth + 1);
      return { e: best, v, px: h ? h.px : 0 };
    }
    return { e: best, v, px: v.px };
  };
  const rounded = (px) => px === null || px > SHARP_MAX_PX;
  const found2 = [];
  for (const stripe of entries) {
    const edges = sideEdges(stripe.rule.decls);
    for (const [side, edge] of edges) {
      const m = /^border-[a-z-]+?(?:-(width|color|style))?: (.*)$/.exec(edge);
      if (m && entries.some((e) => {
        if (!covers(e.key, stripe.key)) return false;
        const all = e.rule.decls.get("border" + (m[1] ? `-${m[1]}` : ""));
        return all !== void 0 && all.trim().toLowerCase() === m[2].trim().toLowerCase();
      })) continue;
      for (const corner of SIDE_CORNERS[side]) {
        if (edges.has(otherSide(corner, side))) continue;
        let hit = effective(stripe.key, stripe.spec, stripe.order, corner);
        let px = hit ? hit.px : 0;
        if (!hit || !rounded(px)) {
          for (const e of withRadius) {
            if (e === stripe || !e.corners.has(corner) || e.spec <= stripe.spec || !covers(stripe.key, e.key)) continue;
            const v = e.corners.get(corner);
            const epx = v.inherit ? effective({ ...e.key, pseudo: "" }, e.spec, e.order, corner)?.px ?? 0 : v.px;
            if (rounded(epx)) {
              hit = { e, v, px: epx };
              px = epx;
              break;
            }
          }
        }
        if (hit && rounded(px)) {
          found2.push({
            file: stripe.rule.file,
            line: stripe.rule.line,
            selector: stripe.selector,
            edge,
            side,
            radiusFile: hit.e.rule.file,
            radiusLine: hit.e.rule.line,
            radiusSelector: hit.e.selector,
            radius: hit.v.inherit ? `inherit \u2192 ${px ?? "?"}px` : hit.v.text
          });
          break;
        }
      }
    }
  }
  return found2;
}
function extractStyleBlocks(source) {
  let out = "";
  let last = 0;
  for (const m of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const start = m.index + m[0].indexOf(">") + 1;
    out += source.slice(last, start).replace(/[^\n]/g, " ");
    out += m[1];
    last = start + m[1].length;
  }
  out += source.slice(last).replace(/[^\n]/g, " ");
  return out;
}
function formatWhisker(w) {
  const where = w.radiusFile === w.file && w.radiusLine === w.line && w.radiusSelector === w.selector ? "\u0432 \u0442\u043E\u043C \u0436\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u0435" : `${w.radiusFile === w.file ? "\u0441\u0442\u0440\u043E\u043A\u0430 " : w.radiusFile + ":"}${w.radiusLine}, ${w.radiusSelector}`;
  return `${w.file}:${w.line}  ${w.selector}
    \u043F\u043E\u043B\u043E\u0441\u0430 \u0441 \u043E\u0434\u043D\u043E\u0433\u043E \u043A\u0440\u0430\u044F (${w.side}): ${w.edge}
    \u0441\u043A\u0440\u0443\u0433\u043B\u0435\u043D\u0438\u0435: ${w.radius} (${where})`;
}
var WHISKERS_RULE = "\u0423\u0441\u044B \u0437\u0430\u043F\u0440\u0435\u0449\u0435\u043D\u044B: \u043F\u043E\u043B\u043E\u0441\u0430 \u0438\u043B\u0438 \u043E\u0431\u0432\u043E\u0434\u043A\u0430 \u0441 \u043E\u0434\u043D\u043E\u0433\u043E \u043A\u0440\u0430\u044F \u043D\u0435 \u0438\u0434\u0451\u0442 \u043F\u043E \u0441\u043A\u0440\u0443\u0433\u043B\u0451\u043D\u043D\u044B\u043C \u0443\u0433\u043B\u0430\u043C. \u0412\u044B\u0434\u0435\u043B\u044F\u0439\u0442\u0435 \u0437\u0430\u043B\u0438\u0432\u043A\u043E\u0439 (selected-bg, plate 20%); \u043F\u0440\u044F\u043C\u0430\u044F \u043F\u043E\u043B\u043E\u0441\u0430 \u2014 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0438 \u043E\u0441\u0442\u0440\u044B\u0445 \u0443\u0433\u043B\u0430\u0445 \u0441 \u0435\u0451 \u0441\u0442\u043E\u0440\u043E\u043D\u044B.";
var TW_SIDE = { l: "left", r: "right", t: "top", b: "bottom", s: "left", e: "right" };
var TW_CORNERS = {
  "": ["tl", "tr", "br", "bl"],
  l: ["tl", "bl"],
  r: ["tr", "br"],
  t: ["tl", "tr"],
  b: ["bl", "br"],
  s: ["tl", "bl"],
  e: ["tr", "br"],
  tl: ["tl"],
  tr: ["tr"],
  br: ["br"],
  bl: ["bl"],
  ss: ["tl"],
  se: ["tr"],
  ee: ["br"],
  es: ["bl"]
};
var TW_SHARP = /^(none|xs|\[(0|[0-2](\.\d+)?px)\])$/;
function findWhiskersInClassList(classList) {
  const tokens = classList.split(/\s+/).filter(Boolean).map((t) => t.replace(/^!/, "").split(":").pop().replace(/^!/, ""));
  const edges = [];
  const rounded = /* @__PURE__ */ new Map();
  const hasFullBorder = tokens.some((t) => /^border(-\d+|-\[[^\]]+\])?$/.test(t));
  for (const t of tokens) {
    let m = /^border-([lrtbsexy])(?:-(\d+|\[[^\]]+\]))?$/.exec(t);
    if (m) {
      if (m[2] === "0" || /^\[0(px)?\]$/.test(m[2] ?? "")) continue;
      if (!m[2] && hasFullBorder) continue;
      const sides = m[1] === "x" ? ["left", "right"] : m[1] === "y" ? ["top", "bottom"] : [TW_SIDE[m[1]]];
      for (const side of sides) edges.push({ edge: t, side });
      continue;
    }
    m = /^shadow-\[inset_([^\]]+)\]$/.exec(t);
    if (m) {
      const [x = "0", y = "0", blur = "0"] = m[1].split("_");
      if (isZero(blur) === false) continue;
      const xz = isZero(x), yz = isZero(y);
      if (xz === false && yz === true) edges.push({ edge: t, side: x.startsWith("-") ? "right" : "left" });
      else if (yz === false && xz === true) edges.push({ edge: t, side: y.startsWith("-") ? "bottom" : "top" });
      continue;
    }
    m = /^rounded(?:-(tl|tr|br|bl|ss|se|ee|es|[lrtbse]))?(?:-(.+))?$/.exec(t);
    if (m) {
      if (m[2] && TW_SHARP.test(m[2])) continue;
      for (const c of TW_CORNERS[m[1] ?? ""]) rounded.set(c, t);
    }
  }
  const sided = new Set(edges.map((e) => e.side));
  for (const { edge, side } of edges) {
    const r = SIDE_CORNERS[side].filter((c) => !sided.has(otherSide(c, side))).map((c) => rounded.get(c)).find(Boolean);
    if (r) return { edge, side, radius: r };
  }
  return null;
}
function findWhiskersInClasses(source, file = "<source>") {
  const found2 = [];
  const lineAt = (pos) => source.slice(0, pos).split("\n").length;
  for (const m of source.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.){0,2000})\1/g)) {
    const text = m[2];
    if (!/\bborder-[lrtbse]\b|shadow-\[inset/.test(text) || !/\brounded\b/.test(text)) continue;
    const hit = findWhiskersInClassList(text.replace(/\$\{[^}]*\}/g, " "));
    if (!hit) continue;
    const line = lineAt(m.index);
    found2.push({ file, line, selector: text.length > 80 ? text.slice(0, 77) + "\u2026" : text, edge: hit.edge, side: hit.side, radiusFile: file, radiusLine: line, radiusSelector: text, radius: hit.radius });
  }
  return found2;
}
var STYLE_EXT = /\.(css|scss|pcss|postcss)$/i;
var MARKUP_EXT = /\.(html?|astro|vue|svelte)$/i;
var SCRIPT_EXT = /\.(tsx|jsx|ts|js|mjs|cjs)$/i;
function checkSources(files2, context2 = []) {
  const own = new Set(files2.map((f) => f.file));
  const rules = [];
  const found2 = [];
  for (const f of [...context2, ...files2]) {
    const isOwn = own.has(f.file);
    if (STYLE_EXT.test(f.file)) rules.push(...parseCss(f.text, f.file));
    else if (MARKUP_EXT.test(f.file)) {
      rules.push(...parseCss(extractStyleBlocks(f.text), f.file));
      if (isOwn) found2.push(...findWhiskersInClasses(f.text, f.file));
    } else if (SCRIPT_EXT.test(f.file) && isOwn) found2.push(...findWhiskersInClasses(f.text, f.file));
  }
  const vars = collectVars(rules);
  for (const w of findWhiskersInRules(rules, vars)) {
    if (!own.has(w.file) && !own.has(w.radiusFile)) continue;
    found2.push(w);
  }
  return found2;
}

// packages/ui/bin/no-whiskers.mjs
var SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", "dist", "build", "out", "release", "coverage", ".git", ".astro", ".next", ".svelte-kit", ".vite", ".turbo", ".cache"]);
var EXT = /\.(css|scss|pcss|postcss|html?|astro|vue|svelte|tsx|jsx|ts|js|mjs|cjs)$/i;
var args = process.argv.slice(2);
if (args.includes("-h") || args.includes("--help")) {
  console.log("bw-no-whiskers [\u043F\u0430\u043F\u043A\u0438 \u0438 \u0444\u0430\u0439\u043B\u044B\u2026]\n\n" + WHISKERS_RULE);
  process.exit(0);
}
var roots = args.length ? args : [existsSync("src") ? "src" : "."];
var files = [];
var walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const name of readdirSync(p)) {
      if (SKIP_DIRS.has(name) || name.startsWith(".") && name !== ".") continue;
      walk(join(p, name));
    }
  } else if (EXT.test(p) && !/\.(min|d)\.[a-z]+$/i.test(p)) {
    files.push({ file: relative(process.cwd(), p).replaceAll("\\", "/"), text: readFileSync(p, "utf8") });
  }
};
for (const r of roots) {
  if (!existsSync(r)) {
    console.error(`bw-no-whiskers: \u043D\u0435\u0442 \u0442\u0430\u043A\u043E\u0433\u043E \u043F\u0443\u0442\u0438: ${r}`);
    process.exit(2);
  }
  walk(r);
}
var dist = join(dirname(fileURLToPath(import.meta.url)), "..");
var context = ["tokens.css", "styles.css"].map((n) => join(dist, n)).filter((p) => existsSync(p)).map((p) => ({ file: "@bedware/ui/" + p.split(/[\\/]/).pop(), text: readFileSync(p, "utf8") })).filter((c) => !files.some((f) => f.text === c.text));
var found = checkSources(files, context);
if (!found.length) {
  console.log(`bw-no-whiskers: \u0443\u0441\u043E\u0432 \u043D\u0435\u0442 (${files.length} \u0444\u0430\u0439\u043B\u043E\u0432)`);
  process.exit(0);
}
console.error(found.map(formatWhisker).join("\n\n"));
console.error(`
bw-no-whiskers: \u0443\u0441\u044B \u2014 ${found.length}. ${WHISKERS_RULE}`);
process.exit(1);
