const storageKey = 'bloksi:language:v1';

const translations = {
  'Рекорды': 'Records', 'Рекорд': 'Best', 'Рекорд:': 'Best:', 'Размер поля': 'Board size',
  'EN': 'EN', 'RU': 'RU', 'Язык': 'Language', 'Русский': 'Russian', 'English': 'English',
  'Классика': 'Classic', 'Приключение': 'Adventure', 'Кастом': 'Custom',
  'Обычный': 'Classic look', 'Детский': 'Kids look', 'Вид игры': 'Game appearance',
  'Звук': 'Sound', 'Вибрация': 'Vibration', 'Настройки': 'Settings', 'Готово': 'Done',
  'Как играть': 'How to play', 'Последняя партия · 3D': 'Last game · 3D',
  'Отдельная партия · объёмный обзор': 'Separate game · 3D view',
  'Настройки': 'Settings', 'Анимации и частицы': 'Animations and particles',
  'Скачать проект · ZIP': 'Download project · ZIP', 'Проверка игры': 'Game checks',
  'Сбросить прогресс': 'Reset progress', 'Сбросить прогресс?': 'Reset progress?',
  'Все рекорды, звёзды и настройки будут удалены.': 'All records, stars, and settings will be deleted.',
  'Удалить всё': 'Delete all', 'Отмена': 'Cancel', 'Понятно': 'Got it',
  'Поле': 'Board', 'Приключ.': 'Adventure', 'Кастом': 'Custom',
  'Без событий': 'No event', 'Двойной крест': 'Double cross', 'Ледяные клетки': 'Icy cells',
  'Гонка комбо': 'Combo rush', 'Прилив очков': 'Score surge', 'Редкие фигуры': 'Rare pieces',
  'Бонус за крест удвоен': 'Cross bonus is doubled',
  'Снежинки нужно очистить дважды': 'Snowflakes must be cleared twice',
  'Каждый подряд успешный ход увеличивает множитель. Пропуск сбрасывает серию.': 'Each successful move in a row increases the multiplier. A missed clear resets the streak.',
  'Золотые звёзды дают 75 очков при установке. Меняются через 3 хода.': 'Golden stars give 75 points when placed. They change every 3 moves.',
  'Каждая вторая тройка — редкие формы': 'Every second set has rare shapes',
  'Набрать очки': 'Score points', 'Очистить линии': 'Clear lines', 'Сделать крест': 'Make a cross',
  'Серия очисток': 'Clear streak', 'Собрать алмазы': 'Collect diamonds', 'Очистить столбцы': 'Clear columns',
  'Солнечная долина': 'Sunny Valley', 'Ледяные вершины': 'Icy Peaks', 'Звёздные острова': 'Star Islands',
  'Северное сияние': 'Northern Lights', 'Хрустальный лес': 'Crystal Forest', 'Праздничная деревня': 'Festive Village',
  'Морозная бухта': 'Frosty Bay', 'Звёздная ночь': 'Starry Night', 'Снежные равнины': 'Snowy Plains',
  'Полярный экспресс': 'Polar Express', 'Алмазный дворец': 'Diamond Palace', 'Новогодняя вершина': 'New Year Summit',
  'Лёгкая': 'Easy', 'Обычная': 'Normal', 'Сложная': 'Hard', 'Эксперт': 'Expert',
  'Алмаз': 'Diamond', 'Аметист': 'Amethyst', 'Цитрин': 'Citrine',
  'В основном компактные формы: проще находить место.': 'Mostly compact shapes: easier to find a place for them.',
  'Сбалансированный набор форм для обычной игры.': 'A balanced set of shapes for a standard game.',
  'Чаще приходят крупные и неудобные формы.': 'Large and awkward shapes appear more often.',
  'Преобладают большие формы с длинными сторонами.': 'Large shapes with long sides are more common.',
  'Начать игру': 'Start game', 'Играть': 'Play', 'Следующая глава →': 'Next chapter →',
  'Собери кристаллы этого уровня': 'Collect this level’s crystals', 'Карта уровней': 'Level map',
  'Цель достигнута': 'Goal reached', 'Ходы закончились': 'Moves used up', 'Нет места для фигур': 'No room for pieces',
  'Победа!': 'You win!', 'Игра окончена': 'Game over', 'Ещё раз': 'Play again', 'В меню': 'Main menu',
  'Следующий уровень': 'Next level', 'Пауза': 'Paused', 'Продолжить': 'Resume', 'Начать заново': 'Restart',
  'Рекорд': 'Best', 'Очки': 'Score', 'Линии': 'Lines', 'Ходы': 'Moves', 'Ход': 'Move',
  'Цель этого уровня · собери': 'Level goal · collect', 'Комбо ×': 'Combo ×', 'Ходов осталось:': 'Moves left:',
  'Крест! ': 'Cross! ', 'Линии: ': 'Lines: ', 'крест': 'cross', 'очистка линий': 'line clear',
  'Двойной крест! +': 'Double cross! +', 'Лёд разбит!': 'Ice broken!', 'Прилив! +': 'Surge! +',
  'Серия прервана': 'Streak ended', 'Редкие фигуры!': 'Rare pieces!', 'Собрано по видам кристаллов': 'Collected by crystal type',
  'Открыть 3D-обзор': 'Open 3D view', '3D-обзор': '3D view', '3D обзор': '3D view',
  'Режим': 'Mode', 'Размер': 'Size', 'Клетка': 'Cell', 'Назад': 'Back', 'Меню': 'Menu',
  'Новая партия': 'New game', 'Вернуться в игру': 'Return to game', 'Сброс камеры': 'Reset camera',
  'Камера сброшена': 'Camera reset', 'Текущая партия': 'Current game', 'Партия': 'Game',
  'BRICK · FALLING BLOCKS': 'BRICK · FALLING BLOCKS', 'Brick 2D / 3D': 'Brick 2D / 3D',
  'Отдельный режим с падающими фигурами, собственными правилами и рекордом.': 'A separate falling-block mode with its own rules and record.',
  'Собирай падающие фигуры и очищай горизонтальные линии.': 'Place falling pieces and clear horizontal lines.',
  'Последняя партия': 'Last game', 'линий': 'lines', 'очков': 'points',
  'Собирай кристаллы очисткой линий и крестов. Серия очисток усиливает комбо.': 'Collect crystals by clearing lines and crosses. Consecutive clears build your combo.',
  'Сетка · квадратные клетки и safe-area': 'Board · square cells and safe area',
  'Чтение и запись localStorage': 'Read and write local storage',
  'Сетки и кресты · 49 размеров': 'Boards and crosses · 49 sizes',
  'Касание · края и центр': 'Touch · edges and center', 'Крест и прилив очков': 'Cross and score surge',
  'Лёд и кристаллы': 'Ice and crystals', 'Комбо и сброс серии': 'Combo and streak reset',
  'Пулы и редкие фигуры': 'Piece pools and rare shapes', 'Ориентация и класс экрана': 'Orientation and screen class',
  'Приключение · 300 целей по алмазам': 'Adventure · 300 diamond goals',
  'Brick replay · ход, финальный снимок, bloksi:v2 не меняется': 'Brick replay · moves and final snapshot, bloksi:v2 unchanged',
  'Brick · отдельное поле и рекорд, bloksi:v2 не меняется': 'Brick · separate board and record, bloksi:v2 unchanged',
  'Масштаб Canvas · DPR ': 'Canvas scale · DPR ', 'Ошибка': 'Error',
  'ZIP сохранён в папку «Загрузки» · ': 'ZIP saved to Downloads · ',
  'Скачивание ZIP началось · ': 'ZIP download started · ', 'Не удалось собрать архив: ': 'Could not create archive: ',
  'Хранилище недоступно — прогресс только в памяти': 'Storage unavailable — progress is kept in memory only',
  'Форма должна содержать хотя бы одну клетку сетки 3×3': 'The shape must contain at least one cell in the 3×3 grid',
  'Фигура сохранена в пуле': 'Shape saved to the pool', 'Включите хотя бы одну клетку': 'Select at least one cell',
  'Такая форма уже есть среди стандартных фигур': 'This shape already exists in the standard set',
  'Слот': 'Slot', 'Редактор фигур': 'Shape editor', 'Очистить': 'Clear', 'Сохранить фигуру': 'Save shape', 'Пул фигур': 'Shape pool',
  'Фигуры будут появляться в кастомной игре.': 'Shapes will appear in custom games.',
  'Форма ограничена сеткой 3×3. Нажмите или проведите по клеткам, чтобы включить или выключить их.': 'Shapes are limited to a 3×3 grid. Tap or drag across cells to toggle them.',
  'Кастом': 'Custom', 'Ширина · 6–12': 'Width · 6–12', 'Высота · 6–12': 'Height · 6–12',
  'Заполнение': 'Fill', 'Кристаллы · +50 очков': 'Crystals · +50 points', 'Комбо-множитель': 'Combo multiplier',
  'Ходы · 0 = без лимита': 'Moves · 0 = unlimited', 'Фигуры': 'Shapes', 'Событие': 'Event',
  'Редактор фигур · 3×3': 'Shape editor · 3×3', 'Базовые': 'Basic', 'Маленькие': 'Small', 'Крупные': 'Large', 'Все': 'All',
  'Очистить': 'Clear', 'Сохранить фигуру': 'Save shape', 'Цвет ': 'Color ', 'Клетка ': 'Cell ',
  'Слот ': 'Slot ', 'Рекорд Brick:': 'Brick best:',
  'Победа': 'Win', 'Текущая партия': 'Current game', 'Орбитальный обзор 360° · колесо или pinch — масштаб · R — сброс камеры.': '360° orbit view · wheel or pinch to zoom · R resets the camera.',
  'Поле Brick': 'Brick board', 'Управление Brick': 'Brick controls', 'Влево': 'Left', 'Вправо': 'Right',
  'Повернуть': 'Rotate', 'Ускорить спуск': 'Soft drop', 'Мгновенно сбросить': 'Hard drop',
  '← → перемещение · ↑ поворот · удерживайте ▼ для soft drop · пробел / ⤓ — сброс': '← → move · ↑ rotate · hold ▼ for soft drop · space / ⤓ to hard drop',
  'Сетка 3×3': '3×3 grid', 'Сохранённые фигуры будут появляться в кастомной игре.': 'Saved shapes will appear in custom games.',
  'Готово': 'Done', 'Правила': 'Rules', 'или': 'or', 'Классика · сложность': 'Classic · difficulty',
  'Управление': 'Controls', 'Режим': 'Mode', 'Данные': 'Data', 'Установка': 'Installation',
  'Портретная и альбомная ориентация': 'Portrait and landscape orientation',
  'Язык переключается в меню или в настройках во время игры.': 'Change the language in the menu or in settings during a game.',
  'Доступно в браузере и Android-приложении.': 'Available in the browser and Android app.',
  'Скачивание проекта · ZIP': 'Download project · ZIP', 'Место для фигуры не найдено': 'No room for this piece',
  'Пустое поле': 'Empty board', 'Проверка': 'Check', 'Перезапустить': 'Restart', 'Выход': 'Exit',
  'Открыть': 'Open', 'Закрыть': 'Close', 'Включено': 'On', 'Выключено': 'Off',
  'Балансированный набор фигур': 'Balanced piece set', 'Уровень': 'Level', 'Глава': 'Chapter',
  'Собрано': 'Collected', 'из': 'of', 'Комбо': 'Combo', 'Линия': 'Line', 'Столбец': 'Column',
  'цветов': 'colors', 'цвета': 'colors', 'цвет': 'color', 'очков': 'points', 'ходов': 'moves',
  'Алмаз': 'Diamond', 'Аметист': 'Amethyst', 'Цитрин': 'Citrine',
  'алмаз': 'diamond', 'аметист': 'amethyst', 'цитрин': 'citrine',
};

const patterns = [
  [/^Глава (\d+) из (\d+) · (.+)$/, 'Chapter $1 of $2 · $3'],
  [/^Уровень (\d+)$/, 'Level $1'],
  [/^(\d+) ходов · Поле 9×9$/, '$1 moves · 9×9 board'],
  [/^(\d+) линий · (\d+) очков$/, '$1 lines · $2 points'],
  [/^Рекорд: (.+)$/, 'Best: $1'],
  [/^Рекорд Brick: (\d+)$/, 'Brick best: $1'],
  [/^Рекорд (\d+)$/, 'Best $1'],
  [/^Клетка (\d+), (\d+)$/, 'Cell $1, $2'],
  [/^Такая форма уже сохранена в слоте (\d+)$/, 'This shape is already saved in slot $1'],
  [/^Игра окончена · (\d+) очков$/, 'Game over · $1 points'],
  [/^(.+) · собраны? (\d+) из (\d+)$/, '$1 · $2 of $3 collected'],
  [/^(.+) · (\d+) ходов · (\d+) очков$/, '$1 · $2 moves · $3 points'],
  [/^(.+) · (\d+)×(\d+) · (\d+) ходов · (\d+) очков$/, '$1 · $2×$3 · $4 moves · $5 points'],
  [/^Цель этого уровня · собери$/, 'Level goal · collect'],
  [/^Комбо ×(\d+)$/, 'Combo ×$1'],
  [/^(\d+) (алмаз|аметист|цитрин)$/, '$1 $2'],
];

const inverse = Object.fromEntries(Object.entries(translations).map(([ru, en]) => [en, ru]));
const inversePatterns = [
  [/^Chapter (\d+) of (\d+) · (.+)$/, 'Глава $1 из $2 · $3'],
  [/^Level (\d+)$/, 'Уровень $1'],
  [/^(\d+) moves · 9×9 board$/, '$1 ходов · Поле 9×9'],
  [/^(\d+) lines · (\d+) points$/, '$1 линий · $2 очков'],
  [/^Best: (.+)$/, 'Рекорд: $1'], [/^Best (\d+)$/, 'Рекорд $1'],
  [/^Brick best: (\d+)$/, 'Рекорд Brick: $1'], [/^Cell (\d+), (\d+)$/, 'Клетка $1, $2'],
  [/^This shape is already saved in slot (\d+)$/, 'Такая форма уже сохранена в слоте $1'],
  [/^Game over · (\d+) points$/, 'Игра окончена · $1 очков'],
  [/^Combo ×(\d+)$/, 'Комбо ×$1'],
];

let language = 'ru';
let observer;
const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function getLanguage() { return language; }

export function setLanguage(next) {
  language = next === 'en' ? 'en' : 'ru';
  try { localStorage.setItem(storageKey, language); } catch {}
  document.documentElement.lang = language;
  translateDocument();
  return language;
}

export function toggleLanguage() { return setLanguage(language === 'ru' ? 'en' : 'ru'); }

export function initLanguage() {
  try { language = localStorage.getItem(storageKey) === 'en' ? 'en' : 'ru'; } catch { language = 'ru'; }
  document.documentElement.lang = language;
  observer?.disconnect();
  observer = new MutationObserver(records => {
    if (language !== 'en') return;
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target);
      for (const node of record.addedNodes || []) {
        if (node.nodeType === Node.ELEMENT_NODE) translateTree(node);
        else if (node.nodeType === Node.TEXT_NODE) translateNode(node);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  translateDocument();
}

function convert(text) {
  let value = text;
  const table = language === 'en' ? translations : inverse;
  const rules = language === 'en' ? patterns : inversePatterns;
  const exact = table[value.trim()];
  if (exact) return value.replace(value.trim(), exact);
  for (const [pattern, replacement] of rules) {
    if (pattern.test(value.trim())) {
      value = value.replace(value.trim(), value.trim().replace(pattern, replacement));
      break;
    }
  }
  if (language === 'en') {
    const fragments = Object.entries(translations).sort((a, b) => b[0].length - a[0].length);
    for (const [ru, en] of fragments) value = value.replace(new RegExp(escapeRegExp(ru), 'g'), en);
  } else {
    const fragments = Object.entries(inverse).sort((a, b) => b[0].length - a[0].length);
    for (const [en, ru] of fragments) value = value.replace(new RegExp(escapeRegExp(en), 'g'), ru);
  }
  value = value.replace(/(\d+) (алмаз|аметист|цитрин)/g, (_, n, name) => `${n} ${translations[name] || name}`);
  value = value.replace(/(\d+) (Diamond|Amethyst|Citrine)/g, (_, n, name) => `${n} ${inverse[name] || name}`);
  return value;
}

function translateNode(node) {
  if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) return;
  const next = convert(node.nodeValue);
  if (next !== node.nodeValue) node.nodeValue = next;
}

function translateTree(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) translateNode(walker.currentNode);
  if (root.nodeType === Node.ELEMENT_NODE) {
    for (const attr of ['aria-label', 'title', 'placeholder']) {
      if (root.hasAttribute(attr)) root.setAttribute(attr, convert(root.getAttribute(attr)));
    }
    root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(element => {
      for (const attr of ['aria-label', 'title', 'placeholder']) if (element.hasAttribute(attr)) element.setAttribute(attr, convert(element.getAttribute(attr)));
    });
  }
}

function translateDocument() {
  translateTree(document.body);
}
