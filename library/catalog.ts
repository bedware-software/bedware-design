// Библиотека компонентов: вкладки и имена всего, что не компонент (токены, иконки, бренд).
// Образцы компонентов и их имена — рядом с компонентами, в packages/ui/demo/stories.tsx.
// Имена здесь постоянные: на них ссылаются в разговорах («цвет пластины», «значок Старшого в трее, запись»).
// Новый токен, иконка или логотип без имени — сборка библиотеки падает (tools/build-library.mjs).

export interface Tab { id: string; title: string; about: string }

export const TABS: Tab[] = [
  { id: 'brand', title: 'Бренд', about: 'Логотип, названия продуктов, постеры, иллюстрации — из brand/.' },
  { id: 'foundations', title: 'Основы', about: 'Цвета, шрифты, отступы, скругления, тени и движение — всё из tokens/tokens.json. Цвета показаны в выбранной теме.' },
  { id: 'buttons', title: 'Кнопки', about: 'Кнопка, кнопка-значок, кнопка-ссылка.' },
  { id: 'inputs', title: 'Поля и выбор', about: 'Поля ввода, флажки, переключатели, сегменты, списки, ползунки.' },
  { id: 'panels', title: 'Панели и списки', about: 'Панель настроек и её заголовки, навигация, меню, строки списков и палитры.' },
  { id: 'messages', title: 'Сообщения и диалоги', about: 'Уведомления, пометка «перекрыто», всплывающие уведомления, диалоги.' },
  { id: 'marks', title: 'Метки и клавиши', about: 'Клавиши и полоса подсказок, подсказки при наведении, бейджи, метки, мелкие формы.' },
  { id: 'keyboard', title: 'Клавиатура', about: 'Навигация по форме клавишами Vim — вход @bedware/ui/vim-form.' },
  { id: 'icons', title: 'Иконки', about: 'Иконки приложений и значки трея — из brand/icons (npm run icons, npm run icons:apps).' },
]

/** Цвета: имя по-русски для каждого токена из tokens.json. */
export const COLOR_NAMES: Record<string, string> = {
  bg: 'Фон окна',
  'surface-1': 'Поверхность 1 — панели',
  'surface-2': 'Поверхность 2 — карточки и меню',
  'surface-3': 'Поверхность 3 — наведение',
  'surface-4': 'Поверхность 4 — нажатие',
  'selected-bg': 'Фон выбранной строки',
  'field-bg': 'Фон поля',
  border: 'Разделитель',
  'border-strong': 'Рамка',
  'border-hover': 'Рамка под курсором',
  yellow: 'Жёлтый',
  'yellow-hover': 'Жёлтый светлый (наведение)',
  'yellow-pressed': 'Жёлтый нажатый',
  'yellow-plate': 'Кромка жёлтой пластины',
  'yellow-deep': 'Жёлтый глубокий',
  peach: 'Персиковый',
  'on-yellow': 'Текст на жёлтом',
  plate: 'Пластина',
  'plate-edge': 'Кромка пластины',
  'plate-outline': 'Контур пластины',
  'plate-pressed': 'Пластина нажатая',
  'on-plate': 'Текст на пластине',
  accent: 'Акцент',
  'on-error': 'Текст на красном',
  'text-strong': 'Текст сильный',
  text: 'Текст',
  'text-muted': 'Текст приглушённый',
  'text-dim': 'Текст тусклый',
  error: 'Ошибка',
  'error-edge': 'Кромка ошибки',
  success: 'Успех',
  'success-edge': 'Кромка успеха',
  warning: 'Предупреждение',
  link: 'Ссылка',
  focus: 'Фокус',
  'hatch-a': 'Штриховка светлая',
  'hatch-b': 'Штриховка тёмная',
  'disabled-bg': 'Фон выключенного',
  'disabled-text': 'Текст выключенного',
  'switch-off': 'Переключатель выключенный',
}

/** Текстовые стили. */
export const TYPE_NAMES: Record<string, string> = {
  body: 'Шрифт основного текста',
  'row-title': 'Шрифт заголовка строки',
  caption: 'Шрифт подписи',
  label: 'Шрифт подписи поля',
  button: 'Шрифт кнопки',
  wordmark: 'Шрифт логотипа',
  'page-title': 'Шрифт заголовка страницы',
  'panel-title': 'Шрифт заголовка панели',
  code: 'Шрифт кода',
  kbd: 'Шрифт клавиши',
  tag: 'Шрифт метки',
}

/** Отступы, высоты, скругления, тени, движение. */
export const SIZE_NAMES: Record<string, string> = {
  'space-1': 'Отступ 4',
  'space-1-5': 'Отступ 6',
  'space-2': 'Отступ 8',
  'space-3': 'Отступ 12',
  'space-4': 'Отступ 16',
  'space-6': 'Отступ 24',
  'control-sm': 'Высота малого элемента',
  'control-md': 'Высота обычного поля',
  'control-lg': 'Высота поля палитры',
  cut: 'Срез угла',
  'radius-plate': 'Скругление пластины',
  'radius-md': 'Скругление среднее',
  'radius-lg': 'Скругление панели',
  'radius-full': 'Скругление полное',
  'shadow-popover': 'Тень всплывающего',
  'duration-fast': 'Движение быстрое',
  'duration-base': 'Движение обычное',
}

/** Приложения — для имён иконок. */
export const APP_NAMES: Record<string, string> = { runwa: 'Runwa', vimperium: 'Vimperium', starshoy: 'Старшого' }

/** Состояния значка в трее (brand/icons/app/<приложение>/tray/<состояние>.png). Цифры — номер рабочего стола. */
export const TRAY_STATES: Record<string, string> = { mark: 'знак', '+': 'новый стол', idle: 'ожидание', recording: 'запись', finishing: 'дописывает' }

/** Иконки-пластины (brand/icons/<приложение>-plate-<вид>.svg). */
export const PLATE_KINDS: Record<string, string> = { mac: 'macOS', win: 'Windows', tray: 'трей' }

/** Логотипы и постеры (brand/logo). */
export const LOGO_NAMES: Record<string, string> = {
  'bedware.svg': 'Логотип bedware',
  'bedware-software.svg': 'Логотип bedware software',
  'bedware-software-on-black.svg': 'Логотип bedware software на чёрном',
  'bedware-software-poster.svg': 'Постер bedware software',
  'bedware-software-poster.png': 'Постер bedware software, PNG',
  'runwa.svg': 'Название Runwa',
  'runwa-poster.svg': 'Постер Runwa',
  'runwa-poster.png': 'Постер Runwa, PNG',
  'vimperium.svg': 'Название Vimperium',
  'vimperium-poster.svg': 'Постер Vimperium',
  'vimperium-poster.png': 'Постер Vimperium, PNG',
  'nota.svg': 'Название Nota',
}

/** Иллюстрации и прочие картинки бренда (brand/illustrations, brand/*.png). */
export const ART_NAMES: Record<string, string> = {
  'ambassador-crossed-swords.jpg': 'Посланник со скрещёнными мечами',
  'ambassador-stormbound-peaks.jpg': 'Посланник, золотой нимб',
  'ambassador-golden-halo.jpg': 'Посланник на закате',
  'ambassador-stormlight.jpg': 'Посланник с крыльями',
  'ambassador-standing.jpg': 'Посланник в полный рост',
  'robot.png': 'Робот',
  'backdrop.png': 'Подложка постеров',
}
