# MONOLITH SYSTEMS — 3D PC Builder & Virtual Desktop

**[English](#english) · [Русский](#русский)**

**Live Demo (GitHub Pages):** https://zyeeyz.github.io/monolith-pc-3d/

---

## English

Interactive 3D PC & desk configurator built with **Three.js**, featuring 420+ real-world hardware components at realistic retail prices, compatibility checks, a buy-once economy, virtual desktop (`MONOLITH OS 4.0`), Python + SQLite3 backend, and a built-in **RU / EN** language switcher.

### Features

- **Real-Time 3D Desk & PC Tower:** PC case (with hinged glass side panel), motherboard, CPU, air coolers & AIO liquid coolers (with live temperature LCD), GPU, RAM, SSD, PSU, fans, cables, flat/curved monitors, mechanical keyboards, mice, and cloth/glass/RGB mousepads.
- **14 Categories & 420+ Real Components:** real-world models only (Intel, AMD, NVIDIA, ASUS ROG, MSI, Gigabyte, Lian Li, Corsair, Fractal Design, NZXT, Noctua, Samsung, Logitech, Razer, Wooting, Artisan, Wallhack, etc.).
- **Smart Compatibility Checks:** automatic validation of CPU/motherboard sockets (`AM4`, `AM5`, `LGA1700`, `LGA1851`, `sTR5`), PSU wattage headroom, and CPU thermal throttling.
- **Buy-Once Economy:** starter PC + 25,000 ₽, background crypto mining, Aim mini-game & streams, spare part resale (70% refund), and a full **Reset** button.
- **MONOLITH OS 4.0:** benchmark with live chart, overclocking slider (`+0%..+20%`), RGB lighting sync, full system specs, and global leaderboard.
- **Desktop & Mobile Ready:** responsive UI and locally bundled Three.js with zero external CDN dependencies, plus **RU / EN** language switching.

### Local Run (Python + SQLite Backend)

```bash
python server.py
```

Open `http://localhost:8080` in your browser. Profiles, balance, inventory, and leaderboard entries are persisted in `monolith.db` (REST API: `/api/health`, `/api/profile`, `/api/leaderboard`, `/api/reset`).

On GitHub Pages, the app runs seamlessly offline using `localStorage`.

---

## Русский

Интерактивный 3D-симулятор сборки компьютера и рабочего места на базе **Three.js** с 420+ реальными комплектующими по розничным ценам (₽), проверкой совместимости, экономикой, виртуальной ОС, бэкендом Python + SQLite3 и переключателем языка **RU / EN**.

### Возможности

- **3D-сцена рабочего стола и ПК в реальном времени:** корпус (с открывающимся стеклом), материнская плата, процессор, башенные кулеры и СЖО (с LCD-экраном температуры), видеокарта, ОЗУ, SSD, БП, вентиляторы, кабели, монитор (плоский / изогнутый), клавиатура, мышь и коврик (тканевый, стеклянный, с RGB-подсветкой).
- **14 категорий и 420+ реальных комплектующих:** только реально существующие модели (Intel, AMD, NVIDIA, ASUS ROG, MSI, Gigabyte, Lian Li, Corsair, Fractal Design, NZXT, Noctua, Samsung, Logitech, Razer, Wooting, Artisan, Wallhack и др.) с актуальными розничными ценами.
- **Проверка совместимости:** автоматическая проверка сокета (`AM4`, `AM5`, `LGA1700`, `LGA1851`, `sTR5`), мощности блока питания и перегрева CPU.
- **Экономика «купил один раз»:** стартовый ПК + 25 000 ₽, заработок через майнинг (работает и в фоне), мини-игру Аим и стримы, продажа лишних деталей за 70% цены и кнопка полного сброса прогресса.
- **Виртуальная система MONOLITH OS 4.0:** бенчмарк с графиком, разгон (`+0%..+20%`), управление RGB-подсветкой, спецификации сборки и таблица лидеров.
- **ПК и смартфоны:** адаптивный интерфейс, встроенный Three.js без внешних CDN и переключение языка **RU / EN**.

### Локальный запуск с бэкендом (Python + SQLite)

```bash
python server.py
```

Откройте `http://localhost:8080` в браузере. Профиль, баланс, инвентарь и рейтинг сборок сохраняются в базе данных `monolith.db` (REST API: `/api/health`, `/api/profile`, `/api/leaderboard`, `/api/reset`).

На GitHub Pages сайт автоматически работает в автономном режиме с сохранением в `localStorage`.

### Структура проекта

- `index.html` — разметка интерфейса, 3D-сцены и виртуальной ОС
- `style.css` — адаптивные стили (десктоп и мобильные устройства)
- `parts.js` — каталог реальных комплектующих (14 категорий) и расчёт характеристик/совместимости
- `app.js` — 3D-рендер (Three.js), экономика, майнинг, игры, бенчмарк, i18n (RU/EN) и синхронизация с бэкендом
- `server.py` — HTTP-сервер и SQLite3 API
- `three.module.js`, `OrbitControls.js`, `RoomEnvironment.js` — локальные модули Three.js
