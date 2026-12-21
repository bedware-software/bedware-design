export type Side = 'left' | 'right' | 'top' | 'bottom';
export interface CssRule {
    file: string;
    line: number;
    selectors: string[];
    decls: Map<string, string>;
}
export interface Whisker {
    file: string;
    /** строка правила с полосой */
    line: number;
    selector: string;
    /** что рисует полосу: `border-left: 3px solid …` */
    edge: string;
    side: Side;
    /** откуда скругление: строка и правило (может совпадать с правилом полосы) */
    radiusFile: string;
    radiusLine: number;
    radiusSelector: string;
    radius: string;
}
/** Делит строку по разделителю на верхнем уровне: вне скобок и кавычек. */
export declare function splitTop(s: string, sep: string): string[];
/** Правила CSS с объявлениями; @media и подобные раскрываются, вложенность (`&`) поддерживается. */
export declare function parseCss(source: string, file?: string): CssRule[];
/** Собирает `--переменные` из правил (для разбора `var(--bw-radius-lg)`). */
export declare function collectVars(rules: CssRule[], into?: Map<string, string>): Map<string, string>;
/** Скругления до этого порога — «почти острые углы» пластин и поля (`radius-plate`, DECISIONS «Поле ввода»):
 *  кромка 2–5px на таком углу не загибается видимо. */
export declare const SHARP_MAX_PX = 2;
/** Ищет усы в наборе правил (одного или нескольких файлов). */
export declare function findWhiskersInRules(rules: CssRule[], vars?: Map<string, string>): Whisker[];
/** Ищет усы в тексте CSS. `vars` — переменные извне (например, из tokens.css пакета). */
export declare function findWhiskers(css: string, file?: string, vars?: Map<string, string>): Whisker[];
/** CSS из `<style>` в .html, .astro, .vue, .svelte — с сохранением номеров строк. */
export declare function extractStyleBlocks(source: string): string;
export declare function formatWhisker(w: Whisker): string;
export declare const WHISKERS_RULE: string;
/** Одна строка классов: полоса с одного края (`border-l-2`, `shadow-[inset_3px_0_0_…]`) и скругление её углов. */
export declare function findWhiskersInClassList(classList: string): {
    edge: string;
    side: Side;
    radius: string;
} | null;
/** Ищет в исходнике (tsx, jsx, html, astro…) строки классов с усами: `class="…"`, `className="…"`, любые литералы. */
export declare function findWhiskersInClasses(source: string, file?: string): Whisker[];
export interface SourceFile {
    file: string;
    text: string;
}
/** Проверяет файлы приложения вместе: семейства правил собираются по всем файлам сразу.
 *  `context` — CSS, который приложение подключает, но не правит (styles.css и tokens.css пакета):
 *  из него берутся переменные и правила, а усы в отчёт попадают, только если в них участвует файл приложения. */
export declare function checkSources(files: SourceFile[], context?: SourceFile[]): Whisker[];
