// Образцы компонентов — один источник на три места: страница-витрина ui.html (живые), библиотека
// компонентов (library/, npm run library) и превью дизайн-системы (статичный HTML).
// Каждый образец назван: имя по-русски («Кнопка малая»), код («<Button size="sm">») и постоянный
// якорь «<компонент>.<id>» («Button.sm»). Имена и id не менять без нужды: на них ссылаются в разговорах.
// Вёрстка образцов — классы .line и .cap, их даёт страница.
import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  Badge, Button, Checkbox, Toast, ColorSwatch, Count, Dot, HelpText, IconPlate, Label, ChoiceCards, ColorField, CommandRow, ConfirmDialog, Field, FormDialog, GroupTitle, Hint, HintBar, HintButton, HotkeyButton, IconButton, InputField, Kbd, LinkButton,
  ListRow, Menu, MenuHeader, UrlLine, Chips, MenuItem, MenuSeparator, Nav, NavGroup, NavItem, Notice, OverrideNote, PageHeader, Panel, PanelFooter, PanelHeader, PanelRow, ResultRow, RowTitle, SectionTitle, Segmented, Select, SelectList,
  Progress, Slider, Switch, Tag, Textarea, Tip, Tooltip, TreeDrop, TreeEmpty, TreeGroup, TreeList, TreeNewRow, TreeRow, TreeSection,
} from '../src'
import { VimFormContext, VimFormHintBar, VimModeLabel, VimFormKeysHelp, VimFormLabels, VimSectionLetter, VimSelect, VimSettingsHintBar, VimSettingsKeysHelp, useVimFormKeys, useVimSettingsKeys, vimFormKeymap, type VimFormTexts } from '../src/vim-form'

const Line = ({ cap, children }: { cap: string; children: ReactNode }) => (
  <div className="line"><span className="cap">{cap}</span>{children}</div>
)

const svg = (d: ReactNode, size = 14) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const icons = {
  search: (s?: number) => svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, s),
  command: (s?: number) => svg(<path d="M9 6v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3H6a3 3 0 1 1 3-3" />, s),
  window: (s?: number) => svg(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></>, s),
  folder: (s?: number) => svg(<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />, s),
  terminal: (s?: number) => svg(<><path d="m5 8 4 4-4 4" /><path d="M12 16h7" /></>, s),
  pencil: (s?: number) => svg(<path d="M4 20h4L19 9l-4-4L4 16z" />, s),
  trash: (s?: number) => svg(<><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="m6 7 1 13h10l1-13" /></>, s),
  plus: (s?: number) => svg(<path d="M12 5v14M5 12h14" />, s),
  sound: (s?: number) => svg(<><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 9a4 4 0 0 1 0 6" /></>, s),
  sun: (s?: number) => svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" /></>, s),
  moon: (s?: number) => svg(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />, s),
  x: (s?: number) => svg(<path d="M18 6 6 18M6 6l12 12" />, s),
  back: (s?: number) => svg(<path d="m15 18-6-6 6-6" />, s),
  reload: (s?: number) => svg(<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" />, s),
  pin: (s?: number) => svg(<path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4Z" />, s),
  alert: (s?: number) => svg(<><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></>, s),
  gear: (s?: number) => svg(<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>, s),
  keys: (s?: number) => svg(<><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></>, s),
  globe: (s?: number) => svg(<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></>, s),
  user: (s?: number) => svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>, s),
  key: (s?: number) => svg(<><circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2" /></>, s),
  file: (s?: number) => svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>, s),
  monitor: (s?: number) => svg(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>, s),
}

/** Образец: одна строка витрины. Имя (`title`) и якорь (`<компонент>.<id>`) постоянные: на них ссылаются в разговорах. */
export interface Sample {
  /** Постоянный id внутри компонента, латиницей: якорь образца — `Button.sm`. */
  id: string
  /** Имя по-русски, как его называют: «Кнопка малая». */
  title: string
  /** Короткая подпись слева на витрине ui.html и в превью дизайн-системы. */
  cap: string
  /** Как это пишут в приложении. */
  code: string
  Demo: () => ReactNode
  /** Без строки .line с подписью: образец сам себе вёрстка (панель, меню, диалог). */
  bare?: boolean
  /** Только на живых страницах: в статичное превью дизайн-системы не попадает. */
  live?: boolean
  /** В библиотеке — на всю ширину. */
  wide?: boolean
}

const s = (id: string, title: string, cap: string, code: string, Demo: () => ReactNode, more: Partial<Sample> = {}): Sample => ({ id, title, cap, code, Demo, ...more })
const bare = (id: string, title: string, code: string, Demo: () => ReactNode, more: Partial<Sample> = {}): Sample => s(id, title, '', code, Demo, { bare: true, ...more })

// ——— Кнопки ———

const buttonSamples: Sample[] = [
  s('variants', 'Кнопки: основная, вторичная, текстовая, опасная', 'обычные', '<Button variant="primary" | (вторичная — без variant) | "ghost" | "danger">',
    () => <><Button variant="primary">Сохранить</Button><Button>Изменить</Button><Button variant="ghost">Отмена</Button><Button variant="danger">Удалить</Button></>),
  s('keys', 'Кнопка с клавишей и со значком', 'с клавишей', '<Button keys="↵"> · <Button icon={…}>',
    () => <><Button variant="primary" keys="↵">Сохранить</Button><Button variant="ghost" keys="esc">Отмена</Button><Button icon={icons.plus(13)}>Добавить</Button><Button variant="danger" icon={icons.trash(13)} keys="d">Удалить</Button></>),
  s('disabled', 'Кнопка выключенная', 'выключены', '<Button disabled>',
    () => <><Button variant="primary" disabled>Сохранить</Button><Button disabled>Изменить</Button><Button variant="ghost" disabled>Отмена</Button><Button variant="danger" disabled>Удалить</Button></>),
  s('sm', 'Кнопка малая', 'малые · 24', '<Button size="sm">',
    () => <><Button size="sm" variant="primary">Сохранить</Button><Button size="sm">Изменить</Button><Button size="sm" variant="ghost">Отмена</Button><Button size="sm" variant="danger">Удалить</Button><Button size="sm" disabled>Недоступно</Button></>),
  s('quiet-danger', 'Кнопка тихая красная', 'тихая красная', '<Button variant="quiet-danger">',
    () => <><Button>Изменить</Button><Button variant="quiet-danger">Удалить</Button><Button variant="quiet-danger" icon={icons.trash(13)}>Очистить всё</Button><Button size="sm" variant="quiet-danger">Удалить</Button></>),
  s('danger-bare', 'Кнопка красная без рамки', 'красная без рамки', '<Button variant="danger-bare">',
    () => <><Button>Изменить</Button><Button variant="danger-bare">Снять</Button><Button variant="danger-bare" icon={icons.trash(13)}>Удалить</Button><Button size="sm" variant="danger-bare">Снять</Button><Button size="sm" variant="danger-bare" disabled>Снять</Button></>),
  s('link', 'Кнопка-ссылка', 'ссылка', '<LinkButton> · <LinkButton mono>',
    () => <><LinkButton>Вернуть по умолчанию</LinkButton><LinkButton mono>~/Library/Application Support/Runwa</LinkButton><LinkButton disabled>Недоступно</LinkButton></>),
]

const iconButtonSamples: Sample[] = [
  s('md', 'Кнопка-значок обычная', '28 · обычные', '<IconButton label="…"> · pressed · danger · disabled', () => {
    const [pinned, setPinned] = useState(true)
    return <><IconButton label="Изменить">{icons.pencil()}</IconButton><IconButton label="Закрепить" pressed={pinned} onClick={() => setPinned(!pinned)}>{icons.pin()}</IconButton><IconButton label="Удалить" danger>{icons.trash()}</IconButton><IconButton label="Обновить" disabled>{icons.reload()}</IconButton></>
  }),
  s('panel', 'Кнопка-значок панели', '32 · панель', '<IconButton size={32}>',
    () => <span style={{ display: 'inline-flex', gap: 2 }}><IconButton size={32} label="Назад">{icons.back(16)}</IconButton><IconButton size={32} label="Обновить">{icons.reload(16)}</IconButton><IconButton size={32} label="Закрепить" pressed>{icons.pin(16)}</IconButton></span>),
  s('bare', 'Кнопка шапки без рамки', '32 · без рамки, шапка', '<IconButton bare size={32}> · <Button variant="bare">',
    () => <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Button variant="bare" icon={icons.folder(14)}>Work</Button><IconButton bare size={32} label="Назад">{icons.back(16)}</IconButton><IconButton bare size={32} label="Обновить" pressed>{icons.reload(16)}</IconButton><IconButton bare size={32} label="Расширения">{icons.window(16)}<Count>3</Count></IconButton><IconButton bare size={32} label="Обновить" disabled>{icons.reload(16)}</IconButton></span>),
  s('on-plate', 'Кнопка без рамки на жёлтой пластине', 'на пластине', '<div className="bw-plate-area"><IconButton bare>',
    () => <span className="bw-plate-area" style={{ display: 'inline-flex', gap: 2, padding: 4 }}><IconButton bare size={32} label="Назад">{icons.back(16)}</IconButton><IconButton bare size={32} label="Обновить">{icons.reload(16)}</IconButton><IconButton bare size={32} label="Закрепить">{icons.pin(16)}</IconButton></span>),
  s('sm', 'Кнопка-значок малая', '24 и 20', '<IconButton size={24}> · <IconButton size={20}>',
    () => <><IconButton size={24} label="Изменить">{icons.pencil(13)}</IconButton><IconButton size={24} label="Закрыть" danger>{icons.x(13)}</IconButton><IconButton size={20} label="Изменить">{icons.pencil(12)}</IconButton><IconButton size={20} label="Удалить" danger>{icons.trash(12)}</IconButton></>),
  s('in-row', 'Кнопка-значок в строке', 'в строке', '<IconButton danger label="Убрать из списка">',
    () => <span className="bw-row__title" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>ktalk.exe <IconButton label="Убрать из списка" danger>{icons.x()}</IconButton></span>),
]

// ——— Поля и выбор ———

const fieldSamples: Sample[] = [
  s('box', 'Поле-коробка без input', 'не input', '<div className="bw-field bw-field--box bw-field--sm"> · bw-field--auto',
    () => <div className="bw-field bw-field--box bw-field--sm grow" tabIndex={0}><span className="bw-field__side">{icons.search(13)}</span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>bedware.software/runwa</span></div>),
  s('empty', 'Поле пустое', 'пустое', '<InputField placeholder="…">', () => <InputField placeholder="например, ktalk.exe" boxClassName="grow" />),
  s('mono', 'Поле моноширинное', 'моно', '<InputField mono>', () => <InputField mono defaultValue="ktalk.exe" boxClassName="grow" />),
  s('error', 'Поле с ошибкой', 'ошибка', '<Field label="…" error="…">', () => {
    const [name, setName] = useState('Открыть проект')
    return <div className="grow"><Field label="Название" value={name} onChange={(e) => setName(e.target.value)} error={name.trim() === 'Открыть проект' ? 'Команда с таким названием уже есть.' : undefined} /></div>
  }),
  s('disabled', 'Поле выключенное', 'выключено', '<InputField disabled>', () => <InputField defaultValue="недоступно" disabled boxClassName="grow" />),
  s('sm', 'Поле малое, поиск', '32 · поиск', '<InputField size="sm" leading={…} trailing={<Kbd on="field">}>',
    () => <InputField size="sm" placeholder="Поиск на странице" leading={icons.search()} trailing={<Kbd on="field">/</Kbd>} boxClassName="grow" />),
  s('md', 'Поле обычное, форма', '36 · форма', '<InputField>', () => <InputField placeholder="Обычное поле" boxClassName="grow" />),
  s('lg', 'Поле большое, палитра', '40 · палитра', '<InputField size="lg">',
    () => <InputField size="lg" placeholder="Введите команду…" leading={icons.command(16)} trailing={<><Kbd on="field">⌘</Kbd><Kbd on="field">K</Kbd></>} boxClassName="grow" />),
]

const textareaSamples: Sample[] = [
  s('plain', 'Многострочное поле обычное', 'обычное', '<Textarea>', () => <Textarea placeholder="Заметка к команде" className="grow" />),
  s('mono', 'Многострочное поле моноширинное', 'моно', '<Textarea mono>', () => {
    const [text, setText] = useState('- keys: [e]\n  shell: open ~')
    return <Textarea mono value={text} onChange={(e) => setText(e.target.value)} className="grow" />
  }),
  s('error', 'Многострочное поле с ошибкой', 'ошибка', '<Textarea invalid>', () => <Textarea mono invalid defaultValue={'- keys: [capslok]'} className="grow" />),
  s('disabled', 'Многострочное поле выключенное', 'выключено', '<Textarea disabled>', () => <Textarea disabled defaultValue="Недоступно" className="grow" />),
]

const checkboxSamples: Sample[] = [
  s('states', 'Флажок: выключен, включён, частично', 'состояния', '<Checkbox checked={false | true | "mixed"}>',
    () => <><Checkbox aria-label="Выключен" checked={false} onChange={() => {}} /><Checkbox aria-label="Включён" checked onChange={() => {}} /><Checkbox aria-label="Частично" checked="mixed" onChange={() => {}} /></>),
  s('disabled', 'Флажок недоступный', 'недоступен', '<Checkbox disabled>',
    () => <><Checkbox aria-label="Недоступен" checked={false} onChange={() => {}} disabled /><Checkbox aria-label="Недоступен, включён" checked onChange={() => {}} disabled /></>),
  s('label', 'Флажок с подписью', 'с подписью', '<Checkbox label="…" description="…">', () => {
    const [a, setA] = useState(true)
    return <Checkbox checked={a} onChange={setA} label="Запускать при входе" description="Стартовать вместе с системой." />
  }),
  s('mixed', 'Флажок «частично»', 'частично', '<Checkbox checked="mixed">', () => {
    const [b, setB] = useState<boolean | 'mixed'>('mixed')
    return <Checkbox checked={b} onChange={setB} label="Все модули" />
  }),
  s('caption', 'Подпись к настройке и строка под формой', 'подпись', '<Label description="…"> · <HelpText> · <HelpText error>',
    () => <div><Label description="Что показывать в списке окон.">Порядок окон</Label><Segmented size="sm" label="Порядок окон" value="recent" onChange={() => {}} options={[{ value: 'recent', label: 'Недавние' }, { value: 'name', label: 'По имени' }]} /><HelpText>Подсказка под формой целиком.</HelpText><HelpText error>Ошибка формы целиком.</HelpText></div>),
]

const choiceSamples: Sample[] = [
  bare('cards', 'Карточки-выбор', '<ChoiceCards options={[{ value, title, description, disabled }]}>', () => {
    const [mode, setMode] = useState('sun')
    return (
      <ChoiceCards label="Режим тёмной темы" value={mode} onChange={setMode} style={{ maxWidth: 560 }} options={[
        { value: 'time', title: 'По расписанию', description: 'С 21:00 до 7:00' },
        { value: 'sun', title: 'По солнцу', description: 'От заката до рассвета' },
        { value: 'manual', title: 'Вручную', description: 'Только по клавише' },
        { value: 'off', title: 'Недоступно', description: 'Нет разрешения', disabled: true },
      ]} />
    )
  }, { wide: true }),
]

const colorHotkeySamples: Sample[] = [
  s('color', 'Поле цвета', 'цвет', '<ColorField value="#ffde5d">', () => {
    const [color, setColor] = useState('#ffde5d')
    return <><ColorField value={color} onChange={setColor} boxClassName="grow" aria-label="Цвет" /><ColorField value="#ffde" onChange={() => {}} boxClassName="grow" aria-label="Цвет с ошибкой" /></>
  }),
  s('hotkey', 'Кнопка сочетания клавиш', 'сочетание', '<HotkeyButton keys={["⌥", "Space"]}>',
    () => <><HotkeyButton emptyLabel="Задать…" /><HotkeyButton keys={['⌥', 'Space']} setLabel="Изменить" /></>),
  s('recording', 'Кнопка сочетания: запись и занято', 'запись', '<HotkeyButton recording> · <HotkeyButton invalid>',
    () => <><HotkeyButton recording recordingLabel="Нажмите сочетание…" /><HotkeyButton invalid keys={['⌘', 'Q']} invalidLabel="Занято" /></>),
  s('live', 'Кнопка сочетания живая', 'живое', '<HotkeyButton recording={…} onClick={…}>', () => {
    const [rec, setRec] = useState(false)
    return <><HotkeyButton keys={['⌥', 'Space']} recording={rec} onClick={() => setRec(!rec)} setLabel="Изменить" recordingLabel="Нажмите сочетание…" /><IconButton label="Очистить" danger>{icons.x()}</IconButton></>
  }),
]

const sliderSamples: Sample[] = [
  s('plain', 'Ползунок', 'обычный', '<Slider mark={50}>', () => {
    const [a, setA] = useState(40)
    return <><Slider label="Яркость" value={a} onChange={setA} mark={50} onDoubleClick={() => setA(50)} title="Двойной щелчок — вернуть по умолчанию" /><span className="cap" style={{ width: 'auto' }}>{a}%</span></>
  }),
  s('step', 'Ползунок с шагом', 'с шагом', '<Slider min={0} max={2} step={0.25}>', () => {
    const [b, setB] = useState(1.25)
    return <><Slider label="Свечение" min={0} max={2} step={0.25} value={b} onChange={setB} mark={1} boxClassName="grow" /><span className="cap" style={{ width: 'auto' }}>{b.toFixed(2)}×</span></>
  }),
  s('disabled', 'Ползунок недоступный', 'недоступен', '<Slider disabled>', () => <Slider label="Недоступно" value={60} onChange={() => {}} disabled />),
  s('progress', 'Полоса прогресса', 'прогресс', '<Progress value={40}>',
    () => <><Progress label="Загрузка" value={40} style={{ width: 220 }} /><Progress label="Готово" value={100} style={{ width: 120 }} /></>),
  s('paused', 'Полоса прогресса на паузе', 'пауза', '<Progress paused>', () => <Progress label="Загрузка на паузе" value={40} paused style={{ width: 220 }} />),
  s('error', 'Полоса прогресса с ошибкой', 'ошибка', '<Progress error>', () => <Progress label="Ошибка загрузки" value={65} error style={{ width: 220 }} />),
  s('unknown', 'Полоса прогресса без доли', 'неизвестно', '<Progress> (без value)', () => <Progress label="Подготовка" style={{ width: 220 }} />),
]

const ENGINES = [
  { value: 'ddg', label: 'DuckDuckGo' }, { value: 'google', label: 'Google' }, { value: 'kagi', label: 'Kagi' },
  { value: 'brave', label: 'Brave Search' }, { value: 'bing', label: 'Bing', disabled: true }, { value: 'yandex', label: 'Яндекс' },
]

const selectSamples: Sample[] = [
  s('closed', 'Выпадающий список закрытый', 'закрыт', '<Select options={…}> · <Select disabled>', () => {
    const [engine, setEngine] = useState('ddg')
    return <><Select label="Поисковая система" value={engine} onChange={setEngine} options={ENGINES} style={{ width: 200 }} /><Select label="Недоступно" value="ddg" onChange={() => {}} options={ENGINES} disabled style={{ width: 160 }} /></>
  }),
  s('open', 'Выпадающий список открытый', 'открыт', '<SelectList options={…} active={…}>', () => {
    const [engine, setEngine] = useState('ddg')
    return <SelectList label="Поисковая система" options={ENGINES} value={engine} active={ENGINES.findIndex((o) => o.value === engine)} onPick={(i) => { if (!ENGINES[i].disabled) setEngine(ENGINES[i].value) }} style={{ position: 'static', zIndex: 'auto', width: 200 }} />
  }),
]

const urlLineSamples: Sample[] = [
  bare('command', 'Адресная строка линией', '<UrlLine> · <input className="bw-urlline__input">', () => (
    <UrlLine style={{ maxWidth: 520 }}>
      <IconButton bare label="Сайт">{icons.window(14)}</IconButton>
      <input className="bw-urlline__input" defaultValue="https://bedware.software/runwa" aria-label="Адрес" />
      <VimModeLabel mode="command" />
      <IconButton bare label="Обновить">{icons.reload(14)}</IconButton>
    </UrlLine>
  )),
  bare('insert', 'Адресная строка линией в режиме INSERT', '<UrlLine mode="insert">', () => (
    <UrlLine mode="insert" style={{ maxWidth: 520 }}>
      <IconButton bare label="Сайт">{icons.window(14)}</IconButton>
      <input className="bw-urlline__input" defaultValue="bedware.software" aria-label="Адрес" />
      <VimModeLabel mode="insert" />
      <IconButton bare label="Обновить">{icons.reload(14)}</IconButton>
    </UrlLine>
  )),
]

const chipsSamples: Sample[] = [
  s('text', 'Фишки', 'несколько', '<Chips value={[…]} options={[{ value, label }]} onChange={…}>', () => {
    const [by, setBy] = useState<string[]>(['title', 'address'])
    return <Chips label="Искать вкладки по" value={by} onChange={setBy} keepTitle="Хотя бы один остаётся" options={[{ value: 'title', label: 'Title' }, { value: 'address', label: 'Address' }, { value: 'text', label: 'Text' }]} />
  }),
  s('last', 'Фишки: последняя не выключается', 'последняя', '<Chips min={1}>', () => {
    const [by, setBy] = useState<string[]>(['folder'])
    return <Chips label="Искать закладки по" value={by} onChange={setBy} options={[{ value: 'title', label: 'Title' }, { value: 'address', label: 'Address' }, { value: 'folder', label: 'Folder' }]} />
  }),
  s('disabled', 'Фишки выключенные', 'выключены', '<Chips disabled>',
    () => <Chips label="Недоступно" disabled value={['title']} onChange={() => {}} options={[{ value: 'title', label: 'Title' }, { value: 'address', label: 'Address' }]} />),
]

const segmentedSamples: Sample[] = [
  s('text', 'Сегменты', 'текст', '<Segmented options={[{ value, label }]}>', () => {
    const [density, setDensity] = useState('normal')
    return <Segmented label="Плотность" value={density} onChange={setDensity} options={[{ value: 'compact', label: 'Плотно' }, { value: 'normal', label: 'Обычно' }, { value: 'roomy', label: 'Свободно' }]} />
  }),
  s('icons', 'Сегменты со значками', 'со значком', '<Segmented options={[{ value, label, icon }]}>', () => {
    const [theme, setTheme] = useState('dark')
    return <Segmented label="Тема" value={theme} onChange={setTheme} options={[{ value: 'dark', label: 'Тёмная', icon: icons.moon() }, { value: 'light', label: 'Светлая', icon: icons.sun() }, { value: 'system', label: 'Как в системе', icon: icons.monitor() }]} />
  }),
  s('sm', 'Сегменты малые', 'малые · 28', '<Segmented size="sm">', () => {
    const [density, setDensity] = useState('normal')
    return <Segmented size="sm" label="Сортировка" value={density} onChange={setDensity} options={[{ value: 'compact', label: 'Имя' }, { value: 'normal', label: 'Дата' }, { value: 'roomy', label: 'Размер' }]} />
  }),
  s('wrap', 'Сегменты с переносом', 'с переносом', '<Segmented wrap>', () => {
    const [engine, setEngine] = useState('ddg')
    return <div style={{ maxWidth: 300 }}><Segmented wrap label="Поиск" value={engine} onChange={setEngine} options={['ddg:DuckDuckGo', 'google:Google', 'kagi:Kagi', 'brave:Brave', 'yandex:Яндекс'].map((x) => ({ value: x.split(':')[0], label: x.split(':')[1] }))} /></div>
  }),
]

const switchSamples: Sample[] = [
  s('xs', 'Переключатель малый', '28×16', '<Switch size="xs">', () => {
    const [a, setA] = useState(true)
    const [b, setB] = useState(false)
    return <><Switch size="xs" checked={a} onChange={setA} label="Включён, малый" /><Switch size="xs" checked={b} onChange={setB} label="Выключен, малый" /></>
  }),
  s('sm', 'Переключатель обычный', '36×20', '<Switch>', () => {
    const [a, setA] = useState(true)
    const [b, setB] = useState(false)
    return <><Switch checked={a} onChange={setA} label="Включён" /><Switch checked={b} onChange={setB} label="Выключен" /></>
  }),
  s('md', 'Переключатель большой', '44×24', '<Switch size="md">', () => {
    const [c, setC] = useState(true)
    const [d, setD] = useState(false)
    return <><Switch size="md" checked={c} onChange={setC} label="Включён, большой" /><Switch size="md" checked={d} onChange={setD} label="Выключен, большой" /></>
  }),
  s('disabled', 'Переключатель недоступный', 'недоступен', '<Switch disabled>',
    () => <><Switch checked onChange={() => {}} label="Недоступен, включён" disabled /><Switch checked={false} onChange={() => {}} label="Недоступен, выключен" disabled /></>),
]

// ——— Панели и списки ———

const panelSamples: Sample[] = [
  bare('settings', 'Панель настроек', '<Panel><PanelHeader number="01"> <PanelRow selected> <PanelFooter>', () => {
    const [on, setOn] = useState(true)
    const [selected, setSelected] = useState(1)
    return (
      <Panel style={{ maxWidth: 520 }}>
        <PanelHeader number="01" title="Запуск" description="Как приложение стартует вместе с системой." />
        <PanelRow title="Запускать при входе" description="Стартовать автоматически." selected={selected === 0} onClick={() => setSelected(0)}>
          <Switch checked={on} onChange={setOn} label="Запускать при входе" />
        </PanelRow>
        <PanelRow title={<>Выбранная строка <Tag>new</Tag></>} description="Так выглядит выделение в списке." selected={selected === 1} onClick={() => setSelected(1)}>
          <Button>Изменить</Button>
        </PanelRow>
        <PanelRow title="Разрешение" description="Статус показывает бейдж." selected={selected === 2} onClick={() => setSelected(2)}>
          <Badge tone="success">выдано</Badge>
        </PanelRow>
        <PanelFooter><Button variant="danger" style={{ marginRight: 'auto' }}>Удалить</Button><Button variant="ghost" keys="esc">Отмена</Button><Button variant="primary" keys="↵">Сохранить</Button></PanelFooter>
      </Panel>
    )
  }),
]

const sectionSamples: Sample[] = [
  bare('page', 'Заголовок страницы настроек', '<PageHeader number="03" title="…" description="…">',
    () => <PageHeader number="03" title="Оформление" description="Тема, фон светлой темы и вид режима Vim." />),
  bare('section', 'Заголовок раздела', '<SectionTitle title="…" description="…">',
    () => <><SectionTitle title="Переключение окон" description="Какие окна показывать и в каком порядке." /><Panel><PanelRow title="Только текущий рабочий стол" description="Окна с других столов скрыты."><Switch checked onChange={() => {}} label="Только текущий рабочий стол" /></PanelRow></Panel></>),
  bare('subsection', 'Заголовок подраздела с кнопкой', '<SectionTitle level={2} side={…}>',
    () => <><SectionTitle level={2} title="Исключения" side={<Button size="sm" icon={icons.plus(12)}>Добавить</Button>} style={{ marginTop: 20 }} /><Panel><PanelRow title="ktalk.exe"><IconButton label="Убрать" danger>{icons.x()}</IconButton></PanelRow></Panel></>),
  bare('danger', 'Заголовок опасной зоны', '<SectionTitle danger>',
    () => <SectionTitle danger title="Опасная зона" description="Эти действия нельзя отменить." style={{ marginTop: 20 }} />),
]

const navSamples: Sample[] = [
  bare('settings', 'Боковая навигация настроек', '<Nav><NavGroup> <NavItem icon current side off>', () => {
    const [at, setAt] = useState('windows')
    const [on, setOn] = useState<Record<string, boolean>>({ windows: true, keys: false })
    const sw = (id: string) => <Switch size="xs" checked={on[id]} onChange={(v) => setOn({ ...on, [id]: v })} onClick={(e) => e.stopPropagation()} label="Модуль включён" />
    return (
      <Nav style={{ width: 220 }} aria-label="Разделы настроек">
        <NavGroup>Общее</NavGroup>
        <NavItem icon={icons.gear()} current={at === 'general'} onClick={() => setAt('general')}>Основные</NavItem>
        <NavItem icon={icons.moon()} current={at === 'look'} onClick={() => setAt('look')}>Оформление</NavItem>
        <NavGroup>Модули</NavGroup>
        <NavItem icon={icons.window()} current={at === 'windows'} onClick={() => setAt('windows')} side={sw('windows')}>Переключение окон</NavItem>
        <NavItem icon={icons.keys()} current={at === 'keys'} onClick={() => setAt('keys')} side={sw('keys')} off={!on.keys}>Клавиатура</NavItem>
      </Nav>
    )
  }),
]

const menuSamples: Sample[] = [
  bare('workspaces', 'Меню с заголовком и клавишами', '<Menu><MenuHeader> <MenuItem icon keys selected> <MenuSeparator>', () => {
    const [at, setAt] = useState(0)
    return (
      <Menu style={{ width: 240 }}>
        <MenuHeader>Рабочие области</MenuHeader>
        {['Работа', 'Личное', 'Учёба'].map((name, i) => (
          <MenuItem key={name} icon={icons.window(12)} keys={[String(i + 1)]} selected={at === i} onClick={() => setAt(i)}>{name}</MenuItem>
        ))}
        <MenuSeparator />
        <MenuItem icon={icons.plus(12)} keys={['n']}>Новая область…</MenuItem>
      </Menu>
    )
  }),
  bare('context', 'Контекстное меню', '<MenuItem disabled> · <MenuItem danger>', () => (
    <Menu style={{ width: 240 }}>
      <MenuItem icon={icons.pencil()} keys={['r']}>Переименовать</MenuItem>
      <MenuItem icon={icons.folder()} keys={['⌘', 'O']}>Показать в папке</MenuItem>
      <MenuItem icon={icons.terminal()} disabled>Открыть в терминале</MenuItem>
      <MenuSeparator />
      <MenuItem icon={icons.trash()} keys={['d']} danger>Удалить</MenuItem>
    </Menu>
  )),
  bare('profiles', 'Меню профилей: текущий, с действиями, подменю', '<MenuItem current> · <MenuItem actions={…}> · <MenuItem submenu> · <MenuItem accent>', () => (
    <Menu style={{ width: 240 }}>
      <MenuHeader>Профили</MenuHeader>
      <MenuItem icon={icons.folder()} current>Работа</MenuItem>
      <MenuItem icon={icons.folder()} selected actionsShown="active" actions={<><IconButton size={20} label="Переименовать">{icons.pencil(12)}</IconButton><IconButton size={20} label="Удалить" danger>{icons.trash(12)}</IconButton></>}>Личное</MenuItem>
      <MenuItem icon={icons.folder()} submenu>Перенести в…</MenuItem>
      <MenuSeparator />
      <MenuItem icon={icons.plus()} keys={['n']} accent>Новый профиль…</MenuItem>
    </Menu>
  )),
]

// ——— Дерево сайдбара ———

/** Фавиконка вкладки для образцов: буква на цветном квадрате. */
const fav = (bg: string, letter: string) => <span style={{ width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 3, background: bg, color: '#fff', font: '700 9px/1 var(--bw-font-sans)' }}>{letter}</span>
const sidebarBox: CSSProperties = { width: 270, paddingBottom: 2, background: 'var(--bw-surface-1)', border: '1px solid var(--bw-border)', backgroundImage: 'linear-gradient(var(--bw-border), var(--bw-border))', backgroundSize: '1px 100%', backgroundPosition: '32px 0', backgroundRepeat: 'no-repeat' }
const closeTab = <IconButton size={24} label="Закрыть вкладку">{icons.x(12)}</IconButton>
const groupSide = <><IconButton size={24} label="Добавить вкладку">{icons.plus(12)}</IconButton><IconButton size={24} label="Закрыть группу">{icons.x(12)}</IconButton></>

const treeSamples: Sample[] = [
  bare('sidebar', 'Сайдбар: вкладки и группы', '<TreeList gutter> · <TreeGroup name count color expanded onPillClick onHeadClick current marks side> · <TreeRow rowKey icon current picked shown side> · <TreeNewRow keys>', () => {
    const [open, setOpen] = useState(true)
    const [cur, setCur] = useState('d')
    const [picked, setPicked] = useState<string[]>([])
    const tab = (k: string, bg: string, l: string, title: string) => (
      <TreeRow key={k} rowKey={k} icon={fav(bg, l)} side={closeTab} current={cur === k} picked={picked.includes(k)}
        onClick={(e) => { if (e.ctrlKey || e.metaKey) setPicked((p) => p.includes(k) ? p.filter((x) => x !== k) : [...p, k]); else { setCur(k); setPicked([]) } }}>{title}</TreeRow>
    )
    return (
      <TreeList gutter={33} aria-label="Вкладки" style={sidebarBox}>
        {tab('a', '#0b57d0', 'M', 'Inbox — mail')}
        <TreeGroup name="Работа" count={3} color={'#5681B8'} expanded={open} rowKey="s" current={cur === 's'} picked={picked.includes('s')}
          onPillClick={() => setOpen(!open)} onHeadClick={() => { setCur('s'); setPicked([]) }} side={groupSide}>
          {tab('d', '#24292f', 'G', 'bedware-design — GitHub')}
          {tab('f', '#6b4fbb', 'C', 'Coolify')}
          {tab('g', '#2f9e44', 'K', 'Kuma — status')}
        </TreeGroup>
        <TreeGroup name="Чтение" count={4} color={'#7FB87F'} rowKey="h" marks={icons.sound(12)} side={groupSide} />
        <TreeRow rowKey="j" icon={fav('#c4302b', 'Y')} side={closeTab} shown>YouTube — во второй панели</TreeRow>
        <TreeNewRow icon={icons.plus(14)} keys={['Ctrl', 'T']}>New Tab</TreeNewRow>
      </TreeList>
    )
  }),
  bare('drag', 'Перетаскивание и переименование', '<TreeRow ghost> · <TreeDrop> · <TreeGroup dropTarget> · <TreeGroup rename>', () => {
    const [name, setName] = useState('Работа')
    return (
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <TreeList gutter={33} aria-label="Перетаскивание" style={sidebarBox}>
          <TreeGroup name="Работа" count={3} color={'#5681B8'} expanded rowKey="s">
            <TreeRow rowKey="d" icon={fav('#24292f', 'G')} current>bedware-design — GitHub</TreeRow>
            <TreeRow rowKey="f" icon={fav('#6b4fbb', 'C')} ghost>Coolify</TreeRow>
            <TreeDrop />
            <TreeRow rowKey="g" icon={fav('#2f9e44', 'K')}>Kuma — status</TreeRow>
          </TreeGroup>
          <TreeGroup name="Чтение" count={4} color={'#7FB87F'} rowKey="h" dropTarget />
        </TreeList>
        <TreeList gutter={33} aria-label="Переименование" style={sidebarBox}>
          <TreeGroup name={name} count={3} color={'#5681B8'} rowKey="s" rename={{ value: name, onChange: (e) => setName(e.target.value), onFocus: (e) => e.target.select() }} />
          <TreeGroup name="Чтение" count={4} color={'#7FB87F'} rowKey="h" />
        </TreeList>
      </div>
    )
  }),
  bare('compact', 'Плотный сайдбар', '<TreeList density="compact">', () => (
    <TreeList gutter={29} density="compact" aria-label="Плотный сайдбар" style={{ ...sidebarBox, backgroundPosition: '28px 0' }}>
      <TreeRow rowKey="a" icon={fav('#0b57d0', 'M')}>Inbox — mail</TreeRow>
      <TreeGroup name="Работа" count={2} color={'#5681B8'} expanded rowKey="s">
        <TreeRow rowKey="d" icon={fav('#24292f', 'G')} current>bedware-design — GitHub</TreeRow>
        <TreeRow rowKey="f" icon={fav('#6b4fbb', 'C')}>Coolify</TreeRow>
      </TreeGroup>
      <TreeNewRow icon={icons.plus(14)} keys={['Ctrl', 'T']}>New Tab</TreeNewRow>
    </TreeList>
  )),
  bare('bookshelf', 'Bookshelf: крупнее, без колонки меток', '<TreeList size="lg">', () => (
    <TreeList size="lg" aria-label="Bookshelf" style={{ width: 360, border: '1px solid var(--bw-border)', background: 'var(--bw-surface-1)' }}>
      <TreeGroup name="Рецепты" count={2} color={'#D08866'} expanded>
        <TreeRow icon={fav('#e8590c', 'B')}>Борщ — классический</TreeRow>
        <TreeRow icon={fav('#e8590c', 'P')}>Пельмени</TreeRow>
      </TreeGroup>
      <TreeGroup name="Статьи" count={12} color={'#8E81C9'} />
    </TreeList>
  )),
  bare('shelf', 'Bookshelf: раздел, пустая строка, архив', '<TreeSection title count expanded onHeadClick current dropTarget> · <TreeEmpty dropTarget> · <TreeRow muted>', () => {
    const [open, setOpen] = useState(true)
    const [cur, setCur] = useState('')
    const shelfBox: CSSProperties = { width: 360, border: '1px solid var(--bw-border)', background: 'var(--bw-surface-1)' }
    return (
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <TreeList size="lg" aria-label="Bookshelf" style={shelfBox}>
          <GroupTitle>To Read</GroupTitle>
          <TreeEmpty>Every reading is in a group</TreeEmpty>
          <TreeGroup name="Чтение" count={0} color={'#7FB87F'} expanded>
            <TreeEmpty>Drop readings here</TreeEmpty>
          </TreeGroup>
          <TreeSection title="Archive" count={2} expanded={open} current={cur === 'archive'} style={{ marginTop: 16 }}
            onHeadClick={() => { setCur('archive'); setOpen(!open) }}>
            <TreeRow icon={fav('#24292f', 'G')} muted current={cur === 'a'} onClick={() => setCur('a')}>tokio-rs/axum — README</TreeRow>
            <TreeRow icon={fav('#b7410e', 'R')} muted current={cur === 'b'} onClick={() => setCur('b')}>The Rust Book — Ownership</TreeRow>
          </TreeSection>
        </TreeList>
        <TreeList size="lg" aria-label="Bookshelf: тащат строку" style={shelfBox}>
          <GroupTitle>To Read</GroupTitle>
          <TreeEmpty dropTarget>Drop here to take it out of its group</TreeEmpty>
          <TreeGroup name="Работа" count={2} color={'#5681B8'} expanded>
            <TreeRow icon={fav('#6b4fbb', 'C')} ghost>Coolify — deploy notes</TreeRow>
            <TreeRow icon={fav('#2f9e44', 'K')}>Uptime Kuma</TreeRow>
          </TreeGroup>
          <TreeSection title="Archive" count={12} dropTarget style={{ marginTop: 16 }} />
        </TreeList>
      </div>
    )
  }),
]

const listRowSamples: Sample[] = [
  bare('list', 'Плотный список с заголовками групп', '<GroupTitle> · <ListRow icon note selected side>', () => {
    const [at, setAt] = useState(1)
    const rows = [
      { icon: icons.window(16), label: 'bedware — пакет компонентов', note: 'localhost' },
      { icon: icons.folder(16), label: 'Загрузки', note: '12 файлов' },
      { icon: icons.terminal(16), label: 'Очень длинное название вкладки, которое не помещается в строку', note: 'вчера' },
    ]
    return (
      <div className="bw-menu" role="listbox" aria-label="Список" style={{ width: 340 }}>
        <GroupTitle>Вкладки</GroupTitle>
        {rows.map((row, i) => <ListRow key={row.label} icon={row.icon} note={row.note} selected={at === i} onClick={() => setAt(i)}>{row.label}</ListRow>)}
        <GroupTitle>Команды</GroupTitle>
        <ListRow icon={icons.command(16)} side={<IconButton size={24} label="Убрать" danger>{icons.x(13)}</IconButton>}>Открыть проект</ListRow>
      </div>
    )
  }),
  bare('two', 'Строка в две строки', '<ListRow icon subtitle expanded side selected>', () => {
    const [at, setAt] = useState(1)
    const [open, setOpen] = useState<number | null>(0)
    const rows = [
      { name: 'GitHub', login: 'bedware', host: 'github.com' },
      { name: 'Coolify', login: 'admin@bedware.software', host: 'coolify.bedware.software' },
      { name: 'Очень длинное название сайта, которое не помещается в строку', login: 'someone.with.a.long.login@example.org', host: 'accounts.example.org' },
    ]
    const side = <><IconButton size={24} label="Скопировать логин">{icons.user(12)}</IconButton><IconButton size={24} label="Скопировать пароль">{icons.key(12)}</IconButton><IconButton size={24} label="Изменить">{icons.pencil(12)}</IconButton><IconButton size={24} label="Удалить" danger>{icons.trash(12)}</IconButton></>
    return (
      <div role="listbox" aria-label="Сохранённые пароли" style={{ width: 460, border: '1px solid var(--bw-border)', background: 'var(--bw-surface-1)' }}>
        {rows.map((row, i) => (
          <div key={row.name} style={i ? { borderTop: '1px solid var(--bw-border)' } : undefined}>
            <ListRow icon={icons.globe(14)} subtitle={`${row.login} · ${row.host}`} expanded={open === i} selected={at === i} side={side}
              onClick={() => { setAt(i); setOpen(open === i ? null : i) }}>{row.name}</ListRow>
            {open === i && <div style={{ margin: '0 8px 12px 56px', padding: '6px 12px', background: 'var(--bw-surface-2)', border: '1px solid var(--bw-border)', font: '400 13px/20px var(--bw-font-sans)' }}>https://{row.host}</div>}
          </div>
        ))}
      </div>
    )
  }),
  s('title', 'Заголовок строки, который открывает', 'заголовок', '<RowTitle> · <RowTitle disabled> · <RowTitle gone>',
    () => <><RowTitle title="Открыть annual-report-2026.pdf">annual-report-2026.pdf</RowTitle><RowTitle disabled>vimperium-setup.zip</RowTitle><RowTitle gone>old-invoice.pdf</RowTitle><RowTitle size="sm">Малый, 13px</RowTitle></>),
]

const RESULTS = [
  { title: 'Терминал', subtitle: 'Приложение · открыто 2 окна', icon: icons.terminal(18), alias: 'term' },
  { title: 'Открыть проект bedware-design', subtitle: 'Команда пользователя', icon: icons.folder(18), note: 'VS Code' },
  { title: 'Настройки Runwa', subtitle: 'Модули, клавиши, разрешения', icon: icons.window(18) },
]
const COMMANDS = [
  { label: 'Новая вкладка', rowKey: 'a', keys: ['t'] },
  { label: 'Закрыть вкладку', rowKey: 's', keys: ['x'] },
  { label: 'Разделить окно справа', rowKey: 'd', keys: ['⌘', '\\'] },
  { label: 'Найти на странице', rowKey: 'f', keys: ['/'] },
]

const paletteSamples: Sample[] = [
  bare('results', 'Палитра со строками результатов', '<ResultRow icon title subtitle alias note numberHint selected>', () => {
    const [r, setR] = useState(0)
    return (
      <div className="bw-menu" style={{ width: 400 }}>
        <div style={{ padding: '10px 16px' }}><InputField size="lg" placeholder="Что запустить?" leading={icons.search(16)} /></div>
        <MenuSeparator />
        <div role="listbox" aria-label="Результаты" style={{ padding: '4px 0' }}>
          {RESULTS.map((item, i) => <ResultRow key={item.title} {...item} numberHint={i + 1} selected={r === i} onClick={() => setR(i)} />)}
        </div>
        <HintBar><Hint label="Запустить" keys={['↵']} /><Hint label="Действия" keys={['⌘', 'K']} /><Hint label="Закрыть" keys={['Esc']} /></HintBar>
      </div>
    )
  }),
  bare('commands', 'Палитра команд с клавишами строк', '<CommandRow rowKey="a" keys={…}> (метка строки — <RowKey>)', () => {
    const [c, setC] = useState(1)
    return (
      <div className="bw-menu" style={{ width: 360 }}>
        <div style={{ padding: '10px 16px' }}><InputField size="lg" placeholder="Команда…" leading={icons.command(16)} /></div>
        <MenuSeparator />
        <div role="listbox" aria-label="Команды" style={{ padding: '4px 0' }}>
          {COMMANDS.map((item, i) => <CommandRow key={item.label} rowKey={item.rowKey} keys={item.keys} selected={c === i} onClick={() => setC(i)}>{item.label}</CommandRow>)}
        </div>
        <HintBar><Hint label="Выполнить" keys={['↵']} /><Hint label="Клавиши" keys={['?']} /></HintBar>
      </div>
    )
  }),
]

// ——— Сообщения и диалоги ———

const noticeSamples: Sample[] = [
  bare('error', 'Уведомление об ошибке', '<Notice icon title>', () => <Notice icon={icons.alert(15)} title="Не удалось прочитать правила">Строка 14: неизвестная клавиша «capslok».</Notice>),
  bare('warning', 'Уведомление-предупреждение с кнопкой', '<Notice tone="warning" side={<Button size="sm">}>',
    () => <Notice tone="warning" icon={icons.alert(15)} title="Нужно разрешение" side={<Button size="sm">Открыть настройки</Button>}>Разрешите Runwa управлять компьютером.</Notice>),
  bare('flush', 'Уведомление вплотную к панели', '<Notice flush> последним в <Panel>', () => (
    <Panel>
      <PanelRow title="Список исключений" description="Окна этих приложений не показываются." />
      <Notice flush icon={icons.alert(15)} side={<Button size="sm">Повторить</Button>}>Не удалось сохранить список.</Notice>
    </Panel>
  )),
]

const shield = svg(<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z" />, 16)
const overrideSamples: Sample[] = [
  bare('success', 'Пометка «усилено»', '<OverrideNote tone="success" label="Vimperium superpowers" icon={…}>', () => (
    <PanelRow title="Use Vimperium password manager" description="Save and fill passwords for websites.">
      <Switch checked onChange={() => {}} label="Use Vimperium password manager" />
      <OverrideNote tone="success" by="extension" label="Vimperium superpowers" icon={shield}>Bitwarden</OverrideNote>
    </PanelRow>
  )),
  bare('action', 'Пометка «перекрыто» с действием', '<OverrideNote by="extension" icon={…} action={<Button size="sm">}>', () => (
    <PanelRow title="Use Vimperium password manager" description="Save and fill passwords for websites.">
      <Switch checked={false} onChange={() => {}} label="Use Vimperium password manager" disabled />
      <OverrideNote by="extension" icon={shield} action={<Button size="sm">Manage</Button>}>Bitwarden</OverrideNote>
    </PanelRow>
  )),
  bare('plain', 'Пометка «перекрыто» без действия', '<OverrideNote by="extension" icon={…}>', () => (
    <PanelRow title="Offer to save passwords" description="Ask after a website sign-in or password change.">
      <Switch checked onChange={() => {}} label="Offer to save passwords" disabled />
      <OverrideNote by="extension" icon={shield}>Bitwarden</OverrideNote>
    </PanelRow>
  )),
  bare('remapper', 'Пометка «перекрыто» ремаппером', '<OverrideNote by="remapper"><Kbd>…</Kbd></OverrideNote>', () => (
    <PanelRow title="Open palette" description="Shows the command palette over any window.">
      <span style={{ display: 'inline-flex', gap: 4 }}><Kbd>Alt</Kbd><Kbd>Space</Kbd></span>
      <OverrideNote by="remapper"><Kbd>Left Shift</Kbd>tap</OverrideNote>
    </PanelRow>
  )),
]

const mic = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="1" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
const TOAST_LOOKS = [['plate', 'пластина', 'Тост-пластина'], ['bar', 'полоса', 'Тост-полоса'], ['tag', 'ярлык', 'Тост-ярлык'], ['line', 'черта', 'Тост-черта']] as const
const toastSamples: Sample[] = TOAST_LOOKS.map(([look, cap, title]) => s(look, title, cap, `<Toast look="${look}"> · state="recording" | "waiting" · tone="success" | "error" · title`, () => (
  <>
    <Toast look={look}>Work · Coding</Toast>
    <Toast look={look} icon={mic} state="recording">Listening…</Toast>
    <Toast look={look} state="waiting">Transcribing…</Toast>
    <Toast look={look} title="Сборка">Готово за 74 с</Toast>
    <Toast look={look} tone="success" title="Keyboard Remap">Rules reloaded</Toast>
    <Toast look={look} tone="error" title="Groq">No API key</Toast>
  </>
)))

const HINTS = <><Hint label="Да" keys={['y']} /><Hint label="Нет" keys={['n', 'Esc']} /></>
const nothing = () => {}

const confirmSamples: Sample[] = [
  bare('destructive', 'Диалог подтверждения опасный', '<ConfirmDialog> (tone="destructive" по умолчанию)',
    () => <ConfirmDialog open placement="inline" title="Удалить рабочую область «Учёба»?" message="Закроются 14 вкладок. Это действие нельзя отменить." confirmLabel="Да, удалить" cancelLabel="Отмена" hints={HINTS} onConfirm={nothing} onCancel={nothing} />),
  bare('primary', 'Диалог подтверждения обычный', '<ConfirmDialog tone="primary">',
    () => <ConfirmDialog open placement="inline" tone="primary" title="Перезапустить, чтобы обновить?" message="Вкладки и окна восстановятся после запуска." confirmLabel="Перезапустить" cancelLabel="Позже" hints={HINTS} onConfirm={nothing} onCancel={nothing} />),
  s('live', 'Диалог подтверждения поверх окна', 'поверх окна', '<ConfirmDialog open={…}> (placement="overlay" по умолчанию)', () => {
    const [open, setOpen] = useState<null | 'destructive' | 'primary'>(null)
    const [last, setLast] = useState('')
    const done = (what: string) => { setLast(what); setOpen(null) }
    return (
      <>
        <Button variant="danger" onClick={() => setOpen('destructive')}>Открыть опасный</Button>
        <Button onClick={() => setOpen('primary')}>Открыть обычный</Button>
        {last && <span className="cap" style={{ width: 'auto' }}>ответ: {last}</span>}
        <ConfirmDialog
          open={open !== null}
          tone={open ?? 'destructive'}
          title={open === 'primary' ? 'Перезапустить, чтобы обновить?' : 'Удалить рабочую область «Учёба»?'}
          message={open === 'primary' ? 'Вкладки и окна восстановятся после запуска.' : 'Закроются 14 вкладок. Это действие нельзя отменить.'}
          confirmLabel={open === 'primary' ? 'Перезапустить' : 'Да, удалить'}
          cancelLabel="Отмена"
          hints={HINTS}
          onConfirm={() => done('да')}
          onCancel={() => done('нет')}
        />
      </>
    )
  }, { live: true }),
]

const formDialogSamples: Sample[] = [
  bare('form', 'Диалог с формой', '<FormDialog title description actions hints><Field>…</FormDialog>', () => (
    <FormDialog open placement="inline" width={380} title="Новая команда" description="Команды пользователя" onSubmit={nothing} onCancel={nothing}
      actions={<><Button variant="ghost">Отмена</Button><Button variant="primary" type="submit" keys="↵">Создать</Button></>}
      hints={<><Hint label="Создать" keys={['↵']} /><Hint label="Отмена" keys={['Esc']} /></>}>
      <Field label="Название" defaultValue="Открыть проект" />
      <Field label="Команда" mono defaultValue="code ~/Development" />
    </FormDialog>
  )),
  bare('error', 'Диалог с формой и ошибкой', '<FormDialog mark="@" note="…" noteError>', () => (
    <FormDialog open placement="inline" width={380} mark="@" title="Алиас" description="Терминал" note="Такой алиас уже есть" noteError onSubmit={nothing} onCancel={nothing}
      actions={<><Button variant="ghost">Отмена</Button><Button variant="primary" type="submit" disabled>Сохранить</Button></>}>
      <Field label="Короткое имя" mono defaultValue="term" invalid />
    </FormDialog>
  )),
  s('live', 'Диалог с формой поверх окна', 'поверх окна', '<FormDialog open={…}> (placement="overlay" по умолчанию)', () => {
    const [open, setOpen] = useState(false)
    const [name, setName] = useState('')
    return (
      <>
        <Button onClick={() => setOpen(true)}>Открыть диалог</Button>
        <FormDialog open={open} title="Новая команда" description="Команды пользователя" onSubmit={() => setOpen(false)} onCancel={() => setOpen(false)}
          actions={<><Button variant="ghost" onClick={() => setOpen(false)}>Отмена</Button><Button variant="primary" type="submit" keys="↵" disabled={!name}>Создать</Button></>}
          hints={<><Hint label="Создать" keys={['↵']} /><Hint label="Отмена" keys={['Esc']} /></>}>
          <Field label="Название" value={name} onChange={(e) => setName(e.target.value)} placeholder="Открыть проект" />
        </FormDialog>
      </>
    )
  }, { live: true }),
]

// ——— Метки и клавиши ———

const kbdSamples: Sample[] = [
  s('plain', 'Клавиша', 'обычные', '<Kbd>', () => <><Kbd>esc</Kbd><Kbd>↵</Kbd><Kbd>⌘</Kbd><Kbd>K</Kbd><Kbd>Ctrl</Kbd><Kbd>gg</Kbd></>),
  s('field', 'Клавиша на поле', 'на поле', '<Kbd on="field">', () => <InputField size="sm" placeholder="Поиск" trailing={<Kbd on="field">/</Kbd>} boxClassName="grow" />),
  s('button', 'Клавиша на кнопке', 'на кнопке', '<Button keys="↵"> · keys={["⌘", "S"]}',
    () => <><Button variant="primary" keys="↵">Сохранить</Button><Button keys={['⌘', 'S']}>Сохранить как</Button><Button variant="danger" keys="d">Удалить</Button></>),
  s('hintbar', 'Полоса подсказок', 'полоса', '<HintBar><Hint label="…" keys={[…]} /></HintBar>',
    () => <div className="grow frame"><HintBar><Hint label="Открыть" keys={['↵']} /><Hint label="Вниз / вверх" keys={['j', 'k']} /><Hint label="Закрыть" keys={['Esc']} /><Hint label="Все клавиши" keys={['?']} /></HintBar></div>),
  s('hintbutton', 'Подсказка-кнопка', 'кнопка', '<HintButton icon label keys onClick>',
    () => <div className="grow frame"><HintBar><Hint label="Открыть здесь" keys={['↵']} /><HintButton icon={icons.globe(12)} label="Открыть в Firefox" keys={['Ctrl', '↵']} title="Передать ссылку другому браузеру" /><Hint label="Закрыть" keys={['Esc']} /></HintBar></div>),
]

const tooltipSamples: Sample[] = [
  s('look', 'Подсказка с клавишей и без', 'вид', '<Tip keys={["r"]}> · <Tip>', () => <><Tip keys={['r']}>Обновить страницу</Tip><Tip>Закрепить вкладку</Tip></>),
  s('long', 'Подсказка длинная', 'длинная', '<Tip style={{ whiteSpace: "normal" }}>',
    () => <Tip style={{ whiteSpace: 'normal' }}>Окна этого приложения не показываются в переключателе, пока оно в списке исключений.</Tip>),
  s('live', 'Подсказка при наведении', 'живая', '<Tooltip content="…" keys={…} side="top">',
    () => <><Tooltip content="Обновить страницу" keys={['r']}><IconButton label="Обновить" title="">{icons.reload()}</IconButton></Tooltip><Tooltip content="Сверху, если есть место" side="top"><Button>Наведите</Button></Tooltip></>),
]

const badgeSamples: Sample[] = [
  s('tones', 'Бейджи: пять тонов', 'тона', '<Badge tone="accent" | "success" | "warning" | "error">',
    () => <><Badge>local</Badge><Badge tone="accent">global</Badge><Badge tone="success">granted</Badge><Badge tone="warning">overridden</Badge><Badge tone="error">not granted</Badge></>),
  s('in-row', 'Бейдж в строке', 'в строке', '<Badge tone="accent"> в заголовке строки',
    () => <span className="bw-row__title" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Открыть палитру <Badge tone="accent">global</Badge></span>),
  s('plain', 'Бейдж «как написано»', 'как написано', '<Badge plain>', () => <><Badge plain>it-search</Badge><Badge plain tone="accent">open_module</Badge></>),
]

const tagSamples: Sample[] = [
  s('tags', 'Метка', 'метки', '<Tag> · <Tag straight>',
    () => <><Tag>new</Tag><Tag>beta</Tag><Tag>v1.4</Tag><Tag straight>global</Tag><span className="bw-row__title">Палитра команд <Tag>new</Tag></span></>),
]

const GROUP_COLORS = ['#7AAFAF', '#9C9C9C', '#5681B8', '#D08866', '#C4A140', '#B488C9', '#8E81C9', '#BD5E94', '#7FB87F', '#D6A87F', '#C46161', '#7FA8D6']

const marksSamples: Sample[] = [
  s('count', 'Счётчик на кнопке', 'счётчик', '<Count> · tone="success" | "muted" | "error"',
    () => <><IconButton size={32} label="Расширения">{icons.window(16)}<Count>3</Count></IconButton><IconButton size={32} label="Расширения">{icons.window(16)}<Count>12</Count></IconButton><IconButton size={32} label="Загрузки">{icons.folder(16)}<Count tone="success">✓</Count></IconButton><IconButton size={32} label="Загрузки">{icons.folder(16)}<Count tone="muted">2</Count></IconButton><Count tone="error">!</Count></>),
  s('plate', 'Значок на пластине', 'значок', '<IconPlate size="sm" | "lg" tone="error" | "neutral">',
    () => <><IconPlate size="sm">{icons.gear(16)}</IconPlate><IconPlate>{icons.keys(18)}</IconPlate><IconPlate tone="error">{icons.alert(18)}</IconPlate><IconPlate tone="neutral">{icons.folder(18)}</IconPlate><IconPlate size="lg" tone="error">{icons.alert(26)}</IconPlate></>),
  s('swatch', 'Образцы цвета', 'цвета', '<ColorSwatch color="#…" selected>', () => {
    const [color, setColor] = useState(4)
    return <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6, width: 150 }}>{GROUP_COLORS.map((c, i) => <ColorSwatch key={c} color={c} label={c} selected={color === i} onClick={() => setColor(i)} />)}</span>
  }),
  s('dot', 'Точки', 'точки', '<Dot> · <Dot size="md" tone="accent">',
    () => <><span style={{ display: 'grid', gap: 4, font: '12px/16px var(--bw-font-sans)' }}>{['Читать историю', 'Менять вкладки'].map((t) => <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Dot />{t}</span>)}</span><Kbd style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Dot size="md" tone="accent" />CMD</Kbd></>),
  s('scrollbars', 'Полосы прокрутки', 'прокрутка', 'className="bw-scrollbars"',
    () => <div className="bw-scrollbars frame" style={{ width: 200, height: 96, overflowY: 'scroll', padding: '6px 10px', font: '12px/20px var(--bw-font-sans)', color: 'var(--bw-text-muted)' }}>{['Работа', 'Личное', 'Учёба', 'Архив', 'Черновики', 'Заметки', 'Проекты', 'Прочее'].map((t) => <div key={t}>{t}</div>)}</div>),
]

// Навигация по форме с клавиатуры (@bedware/ui/vim-form). Клавиши читаются со всего окна, поэтому
// на витрине они включаются переключателем: иначе образец забирал бы клавиши у всей страницы.
const VIM_KEYMAP = vimFormKeymap({ omit: ['filter', 'row-copy'] })
const VIM_TEXTS: Partial<VimFormTexts> = {
  navigate: 'Ходить', section: 'Раздел', goTo: 'Перейти', close: 'Выключить', keys: 'Клавиши', commandMode: 'Режим команд', pick: 'Выбрать',
  switch: 'Переключить', choose: 'Выбрать', list: 'Список', slide: 'Двигать', byTen: 'На десять', type: 'Печатать', press: 'Нажать',
  button: 'Кнопка', remove: 'Удалить', edit: 'Изменить', helpTitle: 'Клавиши формы', helpClose: 'Закрыть таблицу клавиш', goToLabel: 'Перейти к элементу по его метке',
}
const VIM_COMMAND_TEXTS: Record<string, string> = {
  'cursor-down': 'Следующий элемент', 'cursor-up': 'Предыдущий элемент', 'cursor-first': 'Первый элемент', 'cursor-last': 'Последний элемент',
  'half-page-down': 'Полстраницы вниз', 'half-page-up': 'Полстраницы вверх', 'section-next': 'Следующий раздел', 'section-prev': 'Предыдущий раздел',
  'value-next': 'Следующий вариант · включить · ползунок вправо · следующая кнопка строки', 'value-prev': 'Предыдущий вариант · выключить · ползунок влево · предыдущая кнопка строки',
  'value-next-big': 'Ползунок вправо на десять', 'value-prev-big': 'Ползунок влево на десять', activate: 'Нажать · открыть список · печатать в поле', toggle: 'Переключить или нажать',
  'insert-mode': 'Печатать в поле', 'row-remove': 'Удалить строку', 'row-edit': 'Изменить строку', help: 'Все клавиши',
}
const VIM_SECTIONS = [{ id: 'general', label: 'Основные', icon: icons.gear }, { id: 'commands', label: 'Команды', icon: icons.terminal }] as const
const vimRow: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, font: '13px/16px var(--bw-font-sans)', color: 'var(--bw-text)' }

/** Настройки раздела образца — общие для обоих образцов ниже. */
function VimDemoSection({ section, setLast }: { section: string; setLast: (what: string) => void }) {
  const [autostart, setAutostart] = useState(true)
  const [theme, setTheme] = useState('dark')
  const [engine, setEngine] = useState('ddg')
  const [name, setName] = useState('Runwa')
  const [opacity, setOpacity] = useState(80)
  const [commands, setCommands] = useState(['Открыть проект', 'Новая заметка', 'Запустить сборку'])
  return (
    <>
      {section === 'general' ? (
        <>
          <div style={vimRow}>Запускать при входе<Switch data-vim-item="general:autostart" checked={autostart} onChange={setAutostart} label="Запускать при входе" /></div>
          <div style={vimRow}>Тема<Segmented data-vim-item="general:theme" size="sm" label="Тема" value={theme} onChange={setTheme} options={[{ value: 'dark', label: 'Тёмная' }, { value: 'light', label: 'Светлая' }, { value: 'system', label: 'Как в системе' }]} /></div>
          <div style={vimRow}>Поиск<VimSelect vimItem="general:engine" label="Поисковая система" value={engine} onChange={setEngine} options={ENGINES} /></div>
          <div style={vimRow}>Имя<span style={{ width: 200 }}><InputField data-vim-item="general:name" size="sm" value={name} onChange={(e) => setName(e.target.value)} aria-label="Имя" /></span></div>
          <div style={vimRow}>Прозрачность<Slider data-vim-item="general:opacity" label="Прозрачность" value={opacity} onChange={setOpacity} /></div>
          <div style={vimRow}><span /><Button data-vim-item="general:reset" onClick={() => { setAutostart(true); setTheme('dark'); setEngine('ddg'); setName('Runwa'); setOpacity(80); setLast('вернуть по умолчанию') }}>Вернуть по умолчанию</Button></div>
        </>
      ) : (
        <>
          {commands.map((command) => (
            <div key={command} data-vim-item={`command:${command}`} data-vim-kind="row" style={{ ...vimRow, padding: '4px 8px' }}>
              {command}
              <span style={{ display: 'inline-flex', gap: 4 }}>
                <IconButton size={24} data-vim-cell="edit" label="Изменить" onClick={() => setLast(`изменить «${command}»`)}>{icons.pencil(13)}</IconButton>
                <IconButton size={24} danger data-vim-cell="remove" label="Удалить" onClick={() => { setCommands(commands.filter((c) => c !== command)); setLast(`удалить «${command}»`) }}>{icons.trash(13)}</IconButton>
              </span>
            </div>
          ))}
          <div style={vimRow}><span /><Button data-vim-item="commands:add" icon={icons.plus(13)} onClick={() => { setCommands([...commands, `Команда ${commands.length + 1}`]); setLast('добавить') }}>Добавить</Button></div>
        </>
      )}
    </>
  )
}

function VimFormDemo() {
  const [on, setOn] = useState(false)
  const [section, setSection] = useState<(typeof VIM_SECTIONS)[number]['id']>('general')
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const [last, setLast] = useState('')
  const vim = useVimFormKeys({
    enabled: on,
    keymap: VIM_KEYMAP,
    root,
    scrollRoot: scroller,
    resetKey: section,
    onCommand: (command) => {
      if (command !== 'section-next' && command !== 'section-prev') return false
      const at = VIM_SECTIONS.findIndex((s) => s.id === section)
      setSection(VIM_SECTIONS[(at + (command === 'section-next' ? 1 : VIM_SECTIONS.length - 1)) % VIM_SECTIONS.length].id)
      return true
    },
    onEscape: () => setOn(false),
  })
  return (
    <>
      <Line cap="клавиши"><Switch checked={on} onChange={setOn} label="Клавиши Vim в форме" /><span className="cap" style={{ width: 'auto' }}>{on ? 'включены для всей страницы — Esc выключает' : 'включите и ходите: j k, J K, h l, Enter, i, буквы меток, ?'}</span>{last && <span className="cap" style={{ width: 'auto' }}>нажато: {last}</span>}</Line>
      <VimFormContext.Provider value={on ? vim.form : null}>
        <div data-vim-form className="frame" style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: 330, maxWidth: 640, background: 'var(--bw-surface-2)' }}>
          <div ref={setRoot} style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            <Nav aria-label="Разделы" style={{ width: 160, flex: 'none', padding: 8, borderRight: '1px solid var(--bw-border)' }}>
              {VIM_SECTIONS.map((s) => (
                <NavItem key={s.id} data-vim-item={`nav:${s.id}`} data-vim-nowalk icon={s.icon()} current={section === s.id} onClick={() => setSection(s.id)}>{s.label}</NavItem>
              ))}
            </Nav>
            <div ref={setScroller} className="bw-scrollbars" style={{ position: 'relative', flex: 1, minWidth: 0, overflowY: 'auto', padding: 16, display: 'grid', gap: 14, alignContent: 'start' }}>
              <VimDemoSection section={section} setLast={setLast} />
            </div>
          </div>
          {vim.mode
            ? <VimFormHintBar form={vim.form} keymap={vim.keymap} mode={vim.mode} firstLabel={vim.labels[0]} texts={VIM_TEXTS} />
            : <HintBar><span>Клавиши выключены: форма как обычная, Tab ходит по элементам</span></HintBar>}
          {vim.helpOpen && <VimFormKeysHelp keymap={vim.keymap} commands={Object.keys(VIM_COMMAND_TEXTS)} commandLabels={VIM_COMMAND_TEXTS} firstLabel={vim.labels[0]} texts={VIM_TEXTS} onClose={() => vim.setHelpOpen(false)} />}
          <VimFormLabels form={vim.form} labels={vim.labels} mode={vim.mode} pending={vim.pending} />
        </div>
      </VimFormContext.Provider>
    </>
  )
}

// Окно настроек в два места (useVimSettingsKeys): сначала список разделов с буквами, Enter или буква
// входит в раздел; в разделе j/k прокручивают, ↓/↑ водят курсор по меткам на видимом; Esc — назад.
const VIM_SETTINGS_SECTIONS = VIM_SECTIONS.map((s) => ({ id: s.id, name: s.label === 'Основные' ? 'General' : 'Commands' }))
const VIM_SETTINGS_TEXTS: Partial<VimFormTexts> = { ...VIM_TEXTS, close: 'Выключить', scroll: 'Прокрутка', intoSection: 'Войти', sections: 'К разделам', sectionLetterHelp: 'Войти в раздел по его букве', backToSectionsHelp: 'Esc — назад к списку разделов.' }

function VimSettingsDemo() {
  const [on, setOn] = useState(false)
  const [section, setSection] = useState<string>('general')
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const [last, setLast] = useState('')
  const vim = useVimSettingsKeys({
    enabled: on,
    root: scroller,
    scrollRoot: scroller,
    sections: VIM_SETTINGS_SECTIONS,
    current: section,
    onSection: setSection,
    escapeLeavesField: true,
    onEscape: () => setOn(false),
  })
  return (
    <>
      <Line cap="клавиши"><Switch checked={on} onChange={setOn} label="Клавиши Vim в настройках" /><span className="cap" style={{ width: 'auto' }}>{on ? 'список: ↓ ↑, Enter, буква раздела; в разделе j k — прокрутка, ↓ ↑ — курсор, Esc — назад' : 'включите: сначала список разделов, потом раздел'}</span>{last && <span className="cap" style={{ width: 'auto' }}>нажато: {last}</span>}</Line>
      <VimFormContext.Provider value={on ? vim.form : null}>
        <div data-vim-form className="frame" style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: 330, maxWidth: 640, background: 'var(--bw-surface-2)' }}>
          <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            <Nav aria-label="Разделы" style={{ width: 160, flex: 'none', padding: 8, borderRight: '1px solid var(--bw-border)' }}>
              {VIM_SECTIONS.map((s, i) => (
                <NavItem key={s.id} icon={s.icon()} current={section === s.id} onClick={() => setSection(s.id)}>
                  {s.label}
                  {vim.zone === 'list' && <VimSectionLetter label={vim.sectionLabels[i]} mode={vim.mode} pending={vim.pending} />}
                </NavItem>
              ))}
            </Nav>
            <div ref={setScroller} className="bw-scrollbars" style={{ position: 'relative', flex: 1, minWidth: 0, overflowY: 'auto', padding: 16, display: 'grid', gap: 14, alignContent: 'start' }}>
              <VimDemoSection section={section} setLast={setLast} />
            </div>
          </div>
          {vim.mode
            ? <VimSettingsHintBar vim={vim} texts={VIM_SETTINGS_TEXTS} escapeLeavesField />
            : <HintBar><span>Клавиши выключены: форма как обычная, Tab ходит по элементам</span></HintBar>}
          <VimSettingsKeysHelp vim={vim} commandLabels={{ ...VIM_COMMAND_TEXTS, 'section-open': 'Войти в раздел', 'scroll-down': 'Прокрутить вниз', 'scroll-up': 'Прокрутить вверх', 'scroll-half-down': 'Полстраницы вниз', 'scroll-half-up': 'Полстраницы вверх', 'scroll-top': 'В начало', 'scroll-bottom': 'В конец' }} texts={VIM_SETTINGS_TEXTS} />
          <VimFormLabels form={vim.form} labels={vim.labels} mode={vim.mode} pending={vim.pending} />
        </div>
      </VimFormContext.Provider>
    </>
  )
}

const vimFormSamples: Sample[] = [
  s('mode', 'Метка режима Vim', 'режим', '<VimModeLabel mode="command" | "insert" indicator="outline">',
    () => <><VimModeLabel mode="command" /><VimModeLabel mode="command" indicator="outline" /><VimModeLabel mode="insert" /></>),
  bare('settings', 'Форма настроек с клавишами Vim', 'useVimFormKeys · <VimFormLabels> · <VimFormHintBar> · <VimFormKeysHelp> · <VimSelect> · data-vim-item',
    VimFormDemo, { wide: true }),
  bare('settings-sections', 'Окно настроек: список разделов и раздел', 'useVimSettingsKeys · <VimSectionLetter> · <VimSettingsHintBar> · <VimSettingsKeysHelp> · <VimFormLabels>',
    VimSettingsDemo, { wide: true }),
]

export interface Story {
  /** Имя компонента и папки в дизайн-системе; первая часть якоря образца. */
  name: string
  /** Заголовок на витрине. */
  title: string
  /** Группа карточек в дизайн-системе. */
  group: string
  /** Вкладка библиотеки (library/tabs.ts). */
  tab: string
  /** Высота карточки превью в дизайн-системе. */
  height: number
  subtitle: string
  /** Что из `@bedware/ui` и `@bedware/ui/vim-form` здесь показано: по этому списку проверяется полнота библиотеки. */
  covers: string[]
  /** Общая обёртка образцов (ширина, сетка, панель). */
  wrap?: (children: ReactNode) => ReactNode
  samples: Sample[]
}

const maxWidth = (w: number) => (children: ReactNode) => <div style={{ maxWidth: w }}>{children}</div>
const topLine = (children: ReactNode) => <div className="line" style={{ alignItems: 'flex-start' }}>{children}</div>

export const stories: Story[] = [
  { name: 'Button', title: 'Кнопка', group: 'Действия', tab: 'buttons', height: 320, subtitle: 'Основная, вторичная, текстовая, опасная; с клавишей и значком; малая, тихая красная, ссылка', covers: ['Button', 'LinkButton'], samples: buttonSamples },
  { name: 'IconButton', title: 'Кнопка-значок', group: 'Действия', tab: 'buttons', height: 280, subtitle: 'Четыре размера, включённая, удаление, выключенная, без рамки для шапки', covers: ['IconButton'], samples: iconButtonSamples },
  { name: 'Field', title: 'Поле ввода', group: 'Формы', tab: 'inputs', height: 440, subtitle: 'Три высоты, моноширинное, ошибка, выключенное, значок и клавиша', covers: ['InputField', 'Field'], wrap: maxWidth(440), samples: fieldSamples },
  { name: 'Textarea', title: 'Многострочное поле', group: 'Формы', tab: 'inputs', height: 420, subtitle: 'Растёт по содержимому; моноширинное, ошибка, выключенное', covers: ['Textarea'], wrap: maxWidth(440), samples: textareaSamples },
  { name: 'Checkbox', title: 'Флажок и подписи', group: 'Формы', tab: 'inputs', height: 335, subtitle: 'Включён, выключен, частично, недоступен, с подписью; подпись с описанием и строка под формой', covers: ['Checkbox', 'Label', 'HelpText'], samples: checkboxSamples },
  { name: 'ChoiceCards', title: 'Карточки-выбор', group: 'Формы', tab: 'inputs', height: 130, subtitle: 'Один вариант из нескольких с описанием', covers: ['ChoiceCards'], samples: choiceSamples },
  { name: 'ColorHotkey', title: 'Поле цвета и запись сочетания', group: 'Формы', tab: 'inputs', height: 235, subtitle: 'Образец в поле; сочетание клавиш кнопкой: не задано, задано, запись, занято', covers: ['ColorField', 'HotkeyButton'], samples: colorHotkeySamples },
  { name: 'Slider', title: 'Ползунок и полоса прогресса', group: 'Формы', tab: 'inputs', height: 320, subtitle: 'Бегунок-пластина, риска значения по умолчанию; прогресс со штриховкой: доля, пауза, ошибка, размер неизвестен', covers: ['Slider', 'Progress'], samples: sliderSamples },
  { name: 'Select', title: 'Выпадающий список', group: 'Формы', tab: 'inputs', height: 260, subtitle: 'Кнопка-поле и список с клавиатурой', covers: ['Select', 'SelectList'], samples: selectSamples },
  { name: 'UrlLine', title: 'Адресная строка линией', group: 'Формы', tab: 'inputs', height: 150, subtitle: 'Без рамки, линия под строкой; INSERT: в тёмной — жёлтая линия, в светлой — вся строка пластиной', covers: ['UrlLine'], wrap: (c) => <div style={{ display: 'grid', gap: 18 }}>{c}</div>, samples: urlLineSamples },
  { name: 'Segmented', title: 'Сегменты', group: 'Формы', tab: 'inputs', height: 235, subtitle: 'Один выбор из нескольких кнопок', covers: ['Segmented'], samples: segmentedSamples },
  { name: 'Chips', title: 'Фишки', group: 'Формы', tab: 'inputs', height: 190, subtitle: 'Несколько выборов из нескольких: подложка с рамкой, включённая — пластина, последняя не выключается', covers: ['Chips'], samples: chipsSamples },
  { name: 'Switch', title: 'Переключатель', group: 'Формы', tab: 'inputs', height: 180, subtitle: 'Три размера, включён, выключен, недоступен', covers: ['Switch'], samples: switchSamples },
  { name: 'VimForm', title: 'Навигация по форме с клавиатуры', group: 'Формы', tab: 'keyboard', height: 860, subtitle: 'Клавиши Vim в настройках: курсор-кольцо, буквенные метки, режимы COMMAND и INSERT, полоса подсказок, таблица клавиш; окно настроек в два места — список разделов и раздел', covers: ['VimFormLabels', 'VimFormHintBar', 'VimFormCursorHints', 'VimFormKeysHelp', 'KeysHelp', 'VimSelect', 'VimSectionLetter', 'VimSettingsHintBar', 'VimSettingsKeysHelp', 'VimModeLabel'], samples: vimFormSamples },
  { name: 'Panel', title: 'Панель', group: 'Контейнеры', tab: 'panels', height: 350, subtitle: 'Шапка с плашкой, строки, выбранная строка, подвал', covers: ['Panel', 'PanelHeader', 'PanelRow', 'PanelFooter'], samples: panelSamples },
  { name: 'Menu', title: 'Меню', group: 'Контейнеры', tab: 'panels', height: 195, subtitle: 'Заголовок, значки, клавиши, разделитель, опасный и выключенный пункт; текущий, с действиями, подменю, акцентный', covers: ['Menu', 'MenuHeader', 'MenuItem', 'MenuSeparator'], wrap: topLine, samples: menuSamples },
  { name: 'Nav', title: 'Боковая навигация', group: 'Контейнеры', tab: 'panels', height: 240, subtitle: 'Пункты настроек, подписи групп, переключатель модуля', covers: ['Nav', 'NavGroup', 'NavItem'], samples: navSamples },
  { name: 'Section', title: 'Заголовок раздела', group: 'Контейнеры', tab: 'panels', height: 330, subtitle: 'Над панелью без номера: раздел, подраздел, опасный', covers: ['SectionTitle', 'PageHeader'], wrap: maxWidth(440), samples: sectionSamples },
  { name: 'Notice', title: 'Уведомление', group: 'Контейнеры', tab: 'messages', height: 290, subtitle: 'Ошибка, предупреждение, вплотную к панели', covers: ['Notice'], wrap: (c) => <div style={{ maxWidth: 480, display: 'grid', gap: 12 }}>{c}</div>, samples: noticeSamples },
  { name: 'OverrideNote', title: 'Пометка «перекрыто»', group: 'Контейнеры', tab: 'messages', height: 270, subtitle: 'Настройку задаёт кто-то снаружи: кто, чем, действие', covers: ['OverrideNote'], wrap: (c) => <Panel style={{ maxWidth: 560 }}>{c}</Panel>, samples: overrideSamples },
  { name: 'Toast', title: 'Всплывающее уведомление', group: 'Контейнеры', tab: 'messages', height: 420, subtitle: 'Четыре вида: пластина, полоса, ярлык, черта; запись, ожидание, успех, ошибка', covers: ['Toast'], wrap: (c) => <div style={{ display: 'grid', gap: 18 }}>{c}</div>, samples: toastSamples },
  { name: 'FormDialog', title: 'Диалог с формой', group: 'Контейнеры', tab: 'messages', height: 330, subtitle: 'Шапка с плашкой, поля, кнопки, полоса подсказок', covers: ['FormDialog'], wrap: topLine, samples: formDialogSamples },
  { name: 'ListRow', title: 'Плотная строка и заголовок группы', group: 'Контейнеры', tab: 'panels', height: 560, subtitle: 'Строка 32px со значком и пояснением; строка в две строки с плиткой; заголовок, который открывает; ярлык группы', covers: ['ListRow', 'GroupTitle', 'RowTitle'], samples: listRowSamples },
  { name: 'Tree', title: 'Дерево сайдбара', group: 'Контейнеры', tab: 'panels', height: 960, subtitle: 'Вкладки и группы: пилюля со счётчиком, направляющая, текущая и выделенные, перетаскивание, переименование, строка New Tab; разделы, пустая строка и архив Bookshelf', covers: ['TreeList', 'TreeRow', 'TreeGroup', 'TreeSection', 'TreeEmpty', 'TreeDrop', 'TreeNewRow'], samples: treeSamples },
  { name: 'Tooltip', title: 'Подсказка при наведении', group: 'Метки', tab: 'marks', height: 180, subtitle: 'Маленькая пластина, с клавишей и без', covers: ['Tooltip', 'Tip'], samples: tooltipSamples },
  { name: 'ConfirmDialog', title: 'Диалог подтверждения', group: 'Контейнеры', tab: 'messages', height: 410, subtitle: 'Сообщение 14px, кнопки, полоса подсказок', covers: ['ConfirmDialog'], wrap: topLine, samples: confirmSamples },
  { name: 'PaletteRows', title: 'Строки палитры', group: 'Контейнеры', tab: 'panels', height: 330, subtitle: 'Высокая со значком и плотная с клавишей', covers: ['ResultRow', 'CommandRow', 'RowKey'], wrap: topLine, samples: paletteSamples },
  { name: 'Kbd', title: 'Клавиша и полоса подсказок', group: 'Метки', tab: 'marks', height: 265, subtitle: 'Обычная, на поле, на кнопке; полоса подсказок; подсказка-кнопка', covers: ['Kbd', 'Hint', 'HintButton', 'HintBar'], samples: kbdSamples },
  { name: 'Marks', title: 'Мелкие формы', group: 'Метки', tab: 'marks', height: 330, subtitle: 'Счётчик на кнопке, значок на пластине, образец цвета, точка, полоса прокрутки — без кругов', covers: ['Count', 'IconPlate', 'ColorSwatch', 'Dot'], samples: marksSamples },
  { name: 'Badge', title: 'Бейдж', group: 'Метки', tab: 'marks', height: 135, subtitle: 'Статусы: пять тонов', covers: ['Badge'], samples: badgeSamples },
  { name: 'Tag', title: 'Метка', group: 'Метки', tab: 'marks', height: 80, subtitle: 'Наклонная метка-пластина', covers: ['Tag'], samples: tagSamples },
]

/** Один образец так, как он стоит на витрине: строка с подписью слева или сам по себе. */
export function SampleBody({ sample }: { sample: Sample }) {
  const { Demo } = sample
  return sample.bare ? <Demo /> : <Line cap={sample.cap}><Demo /></Line>
}

/** Все образцы компонента: витрина ui.html (`live`) и превью дизайн-системы (без живых). */
export function StoryBody({ story, live = false }: { story: Story; live?: boolean }) {
  const body = story.samples.filter((x) => !x.live).map((x) => <SampleBody key={x.id} sample={x} />)
  return (
    <>
      {story.wrap ? story.wrap(body) : body}
      {live && story.samples.filter((x) => x.live).map((x) => <SampleBody key={x.id} sample={x} />)}
    </>
  )
}
