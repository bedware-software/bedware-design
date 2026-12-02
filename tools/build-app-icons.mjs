// Растровые иконки приложений и наборы трея. Запуск: npm run icons:apps (после npm run icons).
// Только macOS: растеризация — системной утилитой sips.
//
// Иконка приложения — выбор владельца, см. icons.html и tray.html:
//   brand/icons/app/<приложение>/icon.png — 1024, форма macOS (из него electron-builder делает .icns);
//   icon.ico — Windows: малые размеры (16, 24, 32) — пластина трея по пиксельной сетке, 48–256 — полный рисунок.
// Значок трея и строки меню (Runwa, Старшой) — жёлтая пластина, вариант C на tray.html:
//   brand/icons/app/<приложение>/tray/<состояние>.png и <состояние>@2x.png — строка меню macOS, 18 pt (18 и 36 px);
//   brand/icons/app/<приложение>/tray/<состояние>.ico — трей Windows: 16, 20, 24, 32, 40, 48 px (масштаб 100–300 %).
//   Состояния: Runwa — mark (знак), 1…10 и + (номер рабочего стола); Старшой — idle, recording, finishing.
// В приложения файлы копируются руками (см. README приложений).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plateColors, trayIcon } from './plate-icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHOSEN = { runwa: 'plate', vimperium: 's3', starshoy: 'plate' }; // выбор владельца: icons.html, tray.html
const ICO = [16, 24, 32, 48, 64, 128, 256];
const TRAY = { runwa: ['mark', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '+'], starshoy: ['idle', 'recording', 'finishing'] };
const TRAY_WIN = [16, 20, 24, 32, 40, 48]; // u = px / 8
const C = plateColors(JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8')));

const tmp = mkdtempSync(join(tmpdir(), 'bw-icons-'));
let n = 0;
// SVG → PNG. Без size — в родном размере SVG (пиксельная сетка значков трея).
const png = (svg, out, size) => execFileSync('sips', ['-s', 'format', 'png', ...(size ? ['-z', String(size), String(size)] : []), svg, '--out', out], { stdio: 'ignore' });
const pngOf = (svgText, size) => {
  const svg = join(tmp, `${n}.svg`), out = join(tmp, `${n++}.png`);
  writeFileSync(svg, svgText); png(svg, out, size);
  return readFileSync(out);
};

// ICO с PNG внутри: заголовок, по записи на размер, затем сами PNG.
const ico = (images) => {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size === 256 ? 0 : size, e); head.writeUInt8(size === 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
};

const plateTray = (app, state, os, u) => trayIcon({ app, state, style: 'yellow', os, u, colors: C });

for (const [app, v] of Object.entries(CHOSEN)) {
  const src = (shape, small) => join(root, 'brand/icons', `${app}-${v}-${shape}${small ? '-small' : ''}.svg`);
  const out = join(root, 'brand/icons/app', app);
  mkdirSync(out, { recursive: true });
  png(src('mac', false), join(out, 'icon.png'), 1024);
  const images = ICO.map((size) => {
    // пластина: до 32 px — значок трея Windows по пиксельной сетке (8 единиц), дальше — полный рисунок
    if (v === 'plate') return { size, data: size <= 32 ? pngOf(plateTray(app, undefined, 'win', size / 8)) : pngOf(readFileSync(src('win', false), 'utf8'), size) };
    const file = join(tmp, `${app}-${size}.png`);
    png(src('win', size <= 32), file, size);
    return { size, data: readFileSync(file) };
  });
  writeFileSync(join(out, 'icon.ico'), ico(images));
  console.log(`app icons: ${app} (${v}) → brand/icons/app/${app}/icon.png, icon.ico`);

  if (!TRAY[app]) continue;
  const dir = join(out, 'tray');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  for (const state of TRAY[app]) {
    writeFileSync(join(dir, `${state}.png`), pngOf(plateTray(app, state, 'mac', 2)));
    writeFileSync(join(dir, `${state}@2x.png`), pngOf(plateTray(app, state, 'mac', 4)));
    writeFileSync(join(dir, `${state}.ico`), ico(TRAY_WIN.map((size) => ({ size, data: pngOf(plateTray(app, state, 'win', size / 8)) }))));
  }
  console.log(`tray icons: ${app} → brand/icons/app/${app}/tray/ (${TRAY[app].length} states: .png, @2x.png, .ico)`);
}
rmSync(tmp, { recursive: true });
