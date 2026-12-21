# Bloksi Blast!

**Выберите язык / Choose a language:** [🇷🇺 Русский](#русский) · [🇬🇧 English](#english)

<a id="русский"></a>

## 🇷🇺 Русский

Bloksi Blast! — головоломка с блоками для браузера и Android. Интерфейс поддерживает русский и английский языки. Переключайте **RU / EN** в главном меню или откройте **Настройки** во время партии. Выбранный язык запоминается на устройстве отдельно от игрового прогресса.

### Режимы игры

- **Классика** — размещайте фигуры на поле выбранного размера, очищайте полные ряды и столбцы и набирайте очки. Можно выбрать сложность.
- **Приключение** — проходите главы и уровни на поле 9×9. У каждого уровня есть цель по цветным кристаллам и ограничение ходов. Кристаллы собираются очисткой линий и крестов, а последовательные очистки дают комбо. Расстановка поля уровня воспроизводится при повторном входе.
- **Кастом** — настройте размер и параметры поля. В редакторе фигур выберите цвет и нажмите или проведите по клеткам строго в сетке 3×3; затем сохраните фигуру в один из слотов.
- **Brick 2D / 3D** — отдельная игра с падающими фигурами, собственным рекордом и управлением. В 3D-обзоре доску можно вращать и приближать.
- **3D-обзор** — доступен из партии и позволяет осмотреть её доску, в том числе сохранённую последнюю партию.

### Управление

Перетащите фигуру из нижнего лотка на поле и отпустите над подходящими клетками. Ghost-превью показывает место установки. Заполните ряд или столбец целиком, чтобы очистить его; очистка ряда и столбца одновременно образует крест. Если фигуры из лотка больше нельзя разместить, партия заканчивается.

В Brick нажимайте влево/вправо, поворачивайте фигуру или удерживайте кнопку вниз для ускоренного спуска. Кнопка со стрелкой вниз с линией выполняет мгновенный сброс. В 3D-обзоре вращайте сцену перетаскиванием, меняйте масштаб колесом или жестом двумя пальцами. Нажмите **R** или **Сброс камеры**, чтобы вернуть начальный ракурс.

### Сохранение и совместимость

Игровой прогресс хранится в `localStorage` под ключом `bloksi:v2`. Выбор языка хранится отдельно под ключом `bloksi:language:v1` и не меняет формат сохранения игры. История и последний снимок Brick/3D-обзора используют отдельные ключи режима.

### Запуск и сборка

Для локального запуска веб-версии установите зависимости и соберите проект:

```sh
npm install
npm run build:web
```

Для подготовки Android-проекта и синхронизации веб-файлов с Capacitor:

```sh
npm run android:sync
```

APK собирается GitHub Actions при push в `main`, либо вручную во вкладке **Actions → Build Android APK → Run workflow**. Готовый APK опубликован в разделе [Releases](https://github.com/mikailovic2015/bloksi-block-puzzle/releases).

В приложении есть встроенная **Проверка игры**. Откройте **Настройки → Проверка игры**, чтобы запустить проверки игровых расчётов, сохранения, касаний, адаптивной сетки и режима Brick.

---

<a id="english"></a>

## 🇬🇧 English

Bloksi Blast! is a block puzzle for web browsers and Android. The interface is available in Russian and English. Choose either language with the **RU / EN** selector in the main menu or in **Settings** during a game. Your choice is saved separately from game progress.

### Game modes

- **Classic** — place pieces on a board of your chosen size, clear complete rows and columns, and score points. You can choose a difficulty.
- **Adventure** — play through chapters and levels on a 9×9 board. Each level has a colored-crystal goal and a move limit. Clear lines and crosses to collect crystals; consecutive clears build a combo. A level’s starting board stays the same when you re-enter it.
- **Custom** — choose board settings and edit the piece pool. Pick a color, then tap or drag across cells in the strictly limited 3×3 shape editor and save the shape to a slot.
- **Brick 2D / 3D** — a separate falling-block game with its own high score and controls. Rotate and zoom the board in its 3D view.
- **3D view** — open it from a game to inspect the current board or the saved last game.

### Controls

Drag a piece from the tray onto the board and release it over the target cells. The ghost preview shows where it will land. Fill an entire row or column to clear it; clearing a row and a column at once makes a cross. The round ends when none of the tray pieces can be placed.

In Brick, move left or right, rotate the piece, or hold the down button for a soft drop. The separate down-arrow button performs a hard drop. In the 3D view, drag to orbit and use the mouse wheel or a two-finger gesture to zoom. Press **R** or **Reset camera** to restore the starting view.

### Saves and compatibility

Game progress is stored in `localStorage` under `bloksi:v2`. The language choice uses a separate `bloksi:language:v1` key and does not change the game-save format. Brick/replay history and the last 3D-view snapshot use separate mode keys.

### Run and build

To build the web version locally, install dependencies and run:

```sh
npm install
npm run build:web
```

To prepare the Android project and sync web files with Capacitor:

```sh
npm run android:sync
```

GitHub Actions builds an APK on pushes to `main`. You can also start a build from **Actions → Build Android APK → Run workflow**. Download the APK from [Releases](https://github.com/mikailovic2015/bloksi-block-puzzle/releases).

The app includes **Game checks**. Open **Settings → Game checks** to run checks for game calculations, saves, touch input, responsive boards, and Brick mode.
