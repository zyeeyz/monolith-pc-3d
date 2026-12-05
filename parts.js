// MONOLITH SYSTEMS — Ultimate World PC & Peripherals Catalog (14 categories, 297 real components)

export const CATEGORIES = [
  { id: 'case', label: 'Корпус', short: 'Корпус' },
  { id: 'mobo', label: 'Материнская плата', short: 'Плата' },
  { id: 'cpu', label: 'Процессор', short: 'CPU' },
  { id: 'cooler', label: 'Охлаждение', short: 'Кулер' },
  { id: 'gpu', label: 'Видеокарта', short: 'GPU' },
  { id: 'ram', label: 'Оперативная память', short: 'RAM' },
  { id: 'ssd', label: 'Накопитель SSD', short: 'SSD' },
  { id: 'psu', label: 'Блок питания', short: 'БП' },
  { id: 'fans', label: 'Вентиляторы', short: 'Вент.' },
  { id: 'cables', label: 'Кабели', short: 'Кабели' },
  { id: 'monitor', label: 'Монитор', short: 'Монитор' },
  { id: 'keyboard', label: 'Клавиатура', short: 'Клава' },
  { id: 'mouse', label: 'Мышка', short: 'Мышь' },
  { id: 'mousepad', label: 'Коврик', short: 'Коврик' },
];

export const PARTS = {
  case: [
    { id: 'matrexx-30', name: 'DeepCool Matrexx 30', desc: 'Mini-Tower · Закалённое стекло · ATX/mATX', price: 3490, color: 0x1b1d22, accent: 0x2a2d36, woodFront: false, glassFront: false, airflow: 78, watts: 6 },
    { id: 'deepcool-cc560', name: 'DeepCool CC560 V2', desc: 'Mid-Tower · 4 предустановленных вентилятора · Стекло', price: 5490, color: 0x181a20, accent: 0x334155, woodFront: false, glassFront: false, airflow: 82, watts: 8 },
    { id: 'zalman-n4', name: 'Zalman N4 Rev.1', desc: 'Mid-Tower · Фронтальная сетка · 6 вентиляторов', price: 5990, color: 0x181b22, accent: 0x333947, woodFront: false, glassFront: false, airflow: 84, watts: 8 },
    { id: 'montech-903', name: 'Montech AIR 903 MAX', desc: 'Mid-Tower · Сетчатый фронт · 3×140мм ARGB', price: 8990, color: 0x161920, accent: 0x475569, woodFront: false, glassFront: false, airflow: 89, watts: 10 },
    { id: 'corsair-4000d', name: 'Corsair 4000D Airflow', desc: 'Mid-Tower · Перфорированная стальная панель', price: 11990, color: 0x1a1d24, accent: 0x475569, woodFront: false, glassFront: false, airflow: 90, watts: 10 },
    { id: 'bequiet-500dx', name: 'be quiet! Pure Base 500DX', desc: 'Тихий корпус с фронтальной LED-полосой', price: 12900, color: 0x15171c, accent: 0x2e323d, woodFront: false, glassFront: false, airflow: 90, watts: 12 },
    { id: 'nzxt-h5', name: 'NZXT H5 Flow Matte White', desc: 'Белый минимализм с нижним обдувом GPU', price: 11500, color: 0xe6eaf0, accent: 0x94a3b8, woodFront: false, glassFront: false, airflow: 91, watts: 10 },
    { id: 'fractal-north', name: 'Fractal Design North Charcoal', desc: 'Графит + натуральные рейки из грецкого ореха', price: 16200, color: 0x1d1f24, accent: 0x7a5033, woodFront: true, glassFront: false, airflow: 92, watts: 12 },
    { id: 'define-7xl', name: 'Fractal Design Define 7 XL', desc: 'Шумоизолированный титановый Full-Tower', price: 23900, color: 0x181a20, accent: 0x475569, woodFront: false, glassFront: false, airflow: 92, watts: 14 },
    { id: 'lancool-216', name: 'Lian Li Lancool 216 RGB', desc: 'Mid-Tower · 2×160мм фронтальный обдув', price: 11990, color: 0x15181e, accent: 0x64748b, woodFront: false, glassFront: false, airflow: 93, watts: 12 },
    { id: 'nzxt-h7-flow', name: 'NZXT H7 Flow 2024', desc: 'Mid-Tower · Перфорированный металл + нижний обдув', price: 15990, color: 0x14171d, accent: 0x475569, woodFront: false, glassFront: false, airflow: 94, watts: 12 },
    { id: 'lianli-black', name: 'Lian Li O11 Vision Black', desc: 'Mid-Tower · Панорамное закалённое стекло с 3 сторон', price: 16990, color: 0x14161b, accent: 0x2a2e38, woodFront: false, glassFront: true, airflow: 94, watts: 14 },
    { id: 'tower-600', name: 'Thermaltake The Tower 600', desc: 'Восьмиугольная вертикальная витрина', price: 19900, color: 0x1c2026, accent: 0x64748b, woodFront: false, glassFront: true, airflow: 94, watts: 15 },
    { id: 'nzxt-white', name: 'NZXT H9 Flow White', desc: 'Белоснежный двухкамерный панорамный аквариум', price: 17500, color: 0xe8ebf0, accent: 0xcbd2dc, woodFront: false, glassFront: true, airflow: 95, watts: 14 },
    { id: 'shadow-base-800', name: 'be quiet! Shadow Base 800 FX', desc: 'Full-Tower · Тихий сетчатый корпус под 420мм СЖО', price: 21990, color: 0x14161b, accent: 0x38bdf8, woodFront: false, glassFront: false, airflow: 96, watts: 14 },
    { id: 'lianli-evo-xl', name: 'Lian Li O11 Dynamic EVO XL', desc: 'Огромный выставочный корпус под 3 радиатора', price: 25900, color: 0x111318, accent: 0x3b4252, woodFront: false, glassFront: true, airflow: 97, watts: 16 },
    { id: 'corsair-7000d', name: 'Corsair 7000D Airflow Full-Tower', desc: 'Огромный корпус под 420мм радиаторы', price: 26900, color: 0x14171e, accent: 0x64748b, woodFront: false, glassFront: false, airflow: 98, watts: 16 },
    { id: 'phanteks-nv9', name: 'Phanteks NV9 Showcase', desc: 'Большой выставочный корпус со светодиодной рамкой', price: 27900, color: 0x121318, accent: 0xd97757, woodFront: false, glassFront: true, airflow: 98, watts: 18 },
    { id: 'rog-hyperion', name: 'ASUS ROG Hyperion GR701', desc: 'Флагманский алюминиевый корпус с X-рамой', price: 34900, color: 0x12141a, accent: 0x3a4152, woodFront: false, glassFront: false, airflow: 98, watts: 20 },
    { id: 'hyte-y70', name: 'HYTE Y70 Touch Infinite', desc: 'Премиум панорама с угловым стеклом', price: 38900, color: 0xf1f5f9, accent: 0x1e293b, woodFront: false, glassFront: true, airflow: 99, watts: 22 },
    { id: 'fractal-torrent', name: 'Fractal Design Torrent RGB', desc: 'Открытая решётка и 180мм фронтальный обдув', price: 24900, color: 0x16181e, accent: 0x38bdf8, woodFront: false, glassFront: false, airflow: 100, watts: 18 },
    { id: 'cosmos-c700m', name: 'Cooler Master Cosmos C700M', desc: 'Легендарный Full-Tower с алюминиевыми дугами', price: 49900, color: 0x181a20, accent: 0x94a3b8, woodFront: false, glassFront: true, airflow: 101, watts: 22 },
    { id: 'inwin-925', name: 'InWin 925 Full-Tower', desc: '4мм фрезерованный анодированный алюминий', price: 59900, color: 0x101216, accent: 0xd97757, woodFront: false, glassFront: true, airflow: 102, watts: 24 },
  ],

  mobo: [
    { id: 'giga-a520m', name: 'Gigabyte A520M K V2', desc: 'AM4 · Компактная бюджетная плата mATX', price: 6290, socket: 'AM4', pcbColor: 0x1a1c22, heatsinkColor: 0x2b2f3a, rgbAccent: false, watts: 18 },
    { id: 'msi-a520m', name: 'MSI A520M-A PRO', desc: 'AM4 · Базовая бюджетная плата', price: 6900, socket: 'AM4', pcbColor: 0x1a1c22, heatsinkColor: 0x2a2d36, rgbAccent: false, watts: 20 },
    { id: 'msi-b550m', name: 'MSI B550M PRO-VDH', desc: 'AM4 · DDR4 · Отличная база для Ryzen 5000', price: 10900, socket: 'AM4', pcbColor: 0x1a1c22, heatsinkColor: 0x333842, rgbAccent: false, watts: 24 },
    { id: 'msi-b760m', name: 'MSI PRO B760M-P', desc: 'LGA1700 · Надёжная база под Intel 12/13/14 Gen', price: 11900, socket: 'LGA1700', pcbColor: 0x1a1d24, heatsinkColor: 0x3a404d, rgbAccent: false, watts: 25 },
    { id: 'tuf-b550', name: 'ASUS TUF Gaming B550-Plus', desc: 'AM4 · Усиленный VRM для 5700X3D', price: 15900, socket: 'AM4', pcbColor: 0x17191f, heatsinkColor: 0x3b3f4a, rgbAccent: true, watts: 28 },
    { id: 'asrock-b650m', name: 'ASRock B650M Pro RS', desc: 'AM5 · DDR5 · Белая бюджетная база под Ryzen 7000/9000', price: 15900, socket: 'AM5', pcbColor: 0x1c2028, heatsinkColor: 0xcbd5e1, rgbAccent: false, watts: 26 },
    { id: 'asus-b650m-a', name: 'ASUS Prime B650M-A WiFi II', desc: 'AM5 · DDR5 · Wi-Fi 6 · Надёжная база', price: 17990, socket: 'AM5', pcbColor: 0x1b1e26, heatsinkColor: 0x94a3b8, rgbAccent: false, watts: 26 },
    { id: 'b760-aorus', name: 'Gigabyte B760 AORUS Elite AX', desc: 'LGA1700 · DDR5 · Wi-Fi 6E · Мощный VRM', price: 19900, socket: 'LGA1700', pcbColor: 0x161920, heatsinkColor: 0x343b48, rgbAccent: true, watts: 28 },
    { id: 'msi-b650-plus', name: 'MSI B650 Gaming Plus WiFi', desc: 'AM5 · DDR5 · ATX · Усиленный VRM', price: 20990, socket: 'AM5', pcbColor: 0x161920, heatsinkColor: 0x333a47, rgbAccent: false, watts: 28 },
    { id: 'b650-aorus', name: 'Gigabyte B650 AORUS Elite AX', desc: 'AM5 · DDR5 · Оптимальная плата под Ryzen 7000/9000', price: 22900, socket: 'AM5', pcbColor: 0x171920, heatsinkColor: 0x343844, rgbAccent: true, watts: 30 },
    { id: 'x670e-tomahawk', name: 'MSI MAG X670E Tomahawk WiFi', desc: 'AM5 · PCIe 5.0 · 4 слота M.2 NVMe', price: 32900, socket: 'AM5', pcbColor: 0x15181e, heatsinkColor: 0x2c323e, rgbAccent: false, watts: 32 },
    { id: 'msi-z790-white', name: 'MSI MPG Z790 Edge Ti Max', desc: 'LGA1700 · Белые радиаторы · DDR5 · Wi-Fi 7', price: 36900, socket: 'LGA1700', pcbColor: 0x1c2026, heatsinkColor: 0xdce2ea, rgbAccent: true, watts: 32 },
    { id: 'giga-x870-aorus', name: 'Gigabyte X870 AORUS Elite WiFi7', desc: 'AM5 · PCIe 5.0 · Wi-Fi 7 · USB4', price: 37990, socket: 'AM5', pcbColor: 0x151820, heatsinkColor: 0x343b48, rgbAccent: true, watts: 34 },
    { id: 'strix-z790', name: 'ASUS ROG Strix Z790-F Gaming', desc: 'LGA1700 · 16+1 фаз · Премиум аудио + RGB', price: 41900, socket: 'LGA1700', pcbColor: 0x14161c, heatsinkColor: 0x292d38, rgbAccent: true, watts: 34 },
    { id: 'rog-x670e', name: 'ASUS ROG Crosshair X870E Hero', desc: 'AM5 · Флагман DDR5 8400+ · PCIe 5.0', price: 52500, socket: 'AM5', pcbColor: 0x14151a, heatsinkColor: 0x2a2d36, rgbAccent: true, watts: 36 },
    { id: 'rog-z790', name: 'ASUS ROG Maximus Z790 Hero', desc: 'LGA1700 · 20+1 фаз VRM · PCIe 5.0', price: 54900, socket: 'LGA1700', pcbColor: 0x15171c, heatsinkColor: 0x262a33, rgbAccent: true, watts: 35 },
    { id: 'msi-z890-carbon', name: 'MSI MPG Z890 Carbon WiFi', desc: 'LGA1851 · 20 фаз VRM · Wi-Fi 7 · Карбоновый стиль', price: 54990, socket: 'LGA1851', pcbColor: 0x12141a, heatsinkColor: 0x2d3340, rgbAccent: true, watts: 36 },
    { id: 'proart-x870e', name: 'ASUS ProArt X870E-Creator WiFi', desc: 'AM5 · Строгий чёрно-золотой дизайн · 10G LAN + USB4', price: 56900, socket: 'AM5', pcbColor: 0x111216, heatsinkColor: 0xd4b47c, rgbAccent: false, watts: 36 },
    { id: 'rog-z890', name: 'ASUS ROG Maximus Z890 Hero', desc: 'LGA1851 · Новейшая платформа Intel Core Ultra', price: 69900, socket: 'LGA1851', pcbColor: 0x13161e, heatsinkColor: 0x2c3242, rgbAccent: true, watts: 38 },
    { id: 'ws-trx50', name: 'ASUS Pro WS TRX50-SAGE WiFi', desc: 'sTR5 · Серверная мощь для AMD Threadripper', price: 94900, socket: 'sTR5', pcbColor: 0x12141a, heatsinkColor: 0x475569, rgbAccent: true, watts: 50 },
    { id: 'rog-x870e-ext', name: 'ASUS ROG Crosshair X870E Extreme', desc: 'AM5 · Экстремальный флагман с LCD и 24 фазами', price: 109000, socket: 'AM5', pcbColor: 0x111216, heatsinkColor: 0x333845, rgbAccent: true, watts: 42 },
    { id: 'meg-z790-god', name: 'MSI MEG Z790 GODLIKE', desc: 'LGA1700 · 26+2 фазы VRM · Сенсорная панель M-Vision', price: 119000, socket: 'LGA1700', pcbColor: 0x101216, heatsinkColor: 0x262b36, rgbAccent: true, watts: 44 },
  ],

  cpu: [
    { id: 'athlon-3000g', name: 'AMD Athlon 3000G', desc: 'AM4 · 2 ядра / 4 потока · 3.5 ГГц · Офисный старт', price: 4990, socket: 'AM4', cores: 2, threads: 4, clock: '3.5 ГГц', score: 22, multiScore: 18, watts: 35, baseTemp: 34 },
    { id: 'celeron-g6900', name: 'Intel Celeron G6900', desc: 'LGA1700 · 2 ядра / 2 потока · 3.4 ГГц · Базовый', price: 5490, socket: 'LGA1700', cores: 2, threads: 2, clock: '3.4 ГГц', score: 24, multiScore: 16, watts: 46, baseTemp: 35 },
    { id: 'pentium-g7400', name: 'Intel Pentium Gold G7400', desc: 'LGA1700 · 2 ядра / 4 потока · 3.7 ГГц', price: 6990, socket: 'LGA1700', cores: 2, threads: 4, clock: '3.7 ГГц', score: 29, multiScore: 22, watts: 46, baseTemp: 36 },
    { id: 'r3-3100', name: 'AMD Ryzen 3 3100', desc: 'AM4 · 4 ядра / 8 потоков · 3.9 ГГц · Бюджетный', price: 6490, socket: 'AM4', cores: 4, threads: 8, clock: '3.9 ГГц', score: 33, multiScore: 28, watts: 65, baseTemp: 37 },
    { id: 'r5-2600', name: 'AMD Ryzen 5 2600', desc: 'AM4 · 6 ядер / 12 потоков · 3.9 ГГц · Классика', price: 6990, socket: 'AM4', cores: 6, threads: 12, clock: '3.9 ГГц', score: 35, multiScore: 34, watts: 65, baseTemp: 38 },
    { id: 'r5-3600', name: 'AMD Ryzen 5 3600', desc: 'AM4 · 6 ядер / 12 потоков · 4.2 ГГц · Легенда', price: 7900, socket: 'AM4', cores: 6, threads: 12, clock: '4.2 ГГц', score: 38, multiScore: 36, watts: 65, baseTemp: 38 },
    { id: 'i3-12100f', name: 'Intel Core i3-12100F', desc: 'LGA1700 · 4 ядра / 8 потоков · 4.3 ГГц · Старт', price: 9900, socket: 'LGA1700', cores: 4, threads: 8, clock: '4.3 ГГц', score: 42, multiScore: 34, watts: 60, baseTemp: 38 },
    { id: 'i3-13100f', name: 'Intel Core i3-13100F', desc: 'LGA1700 · 4 ядра / 8 потоков · 4.5 ГГц', price: 10990, socket: 'LGA1700', cores: 4, threads: 8, clock: '4.5 ГГц', score: 45, multiScore: 36, watts: 60, baseTemp: 38 },
    { id: 'i3-14100f', name: 'Intel Core i3-14100F', desc: 'LGA1700 · 4 ядра / 8 потоков · 4.7 ГГц', price: 11900, socket: 'LGA1700', cores: 4, threads: 8, clock: '4.7 ГГц', score: 49, multiScore: 39, watts: 65, baseTemp: 39 },
    { id: 'r5-5500', name: 'AMD Ryzen 5 5500', desc: 'AM4 · 6 ядер / 12 потоков · 4.2 ГГц', price: 10500, socket: 'AM4', cores: 6, threads: 12, clock: '4.2 ГГц', score: 48, multiScore: 44, watts: 65, baseTemp: 39 },
    { id: 'r5-5600', name: 'AMD Ryzen 5 5600', desc: 'AM4 · 6 ядер / 12 потоков · 4.4 ГГц · Народный хит', price: 13490, socket: 'AM4', cores: 6, threads: 12, clock: '4.4 ГГц', score: 56, multiScore: 50, watts: 65, baseTemp: 40 },
    { id: 'i5-12400f', name: 'Intel Core i5-12400F', desc: 'LGA1700 · 6 ядер / 12 потоков · 4.4 ГГц · Народный хит', price: 13900, socket: 'LGA1700', cores: 6, threads: 12, clock: '4.4 ГГц', score: 56, multiScore: 50, watts: 75, baseTemp: 40 },
    { id: 'r7-3700x', name: 'AMD Ryzen 7 3700X', desc: 'AM4 · 8 ядер / 16 потоков · 4.4 ГГц · 65 Вт', price: 14990, socket: 'AM4', cores: 8, threads: 16, clock: '4.4 ГГц', score: 52, multiScore: 56, watts: 65, baseTemp: 41 },
    { id: 'r5-5600x', name: 'AMD Ryzen 5 5600X', desc: 'AM4 · 6 ядер / 12 потоков · 4.6 ГГц', price: 14900, socket: 'AM4', cores: 6, threads: 12, clock: '4.6 ГГц', score: 58, multiScore: 52, watts: 65, baseTemp: 41 },
    { id: 'i5-13400f', name: 'Intel Core i5-13400F', desc: 'LGA1700 · 10 ядер / 16 потоков · 4.6 ГГц', price: 17900, socket: 'LGA1700', cores: 10, threads: 16, clock: '4.6 ГГц', score: 63, multiScore: 60, watts: 95, baseTemp: 41 },
    { id: 'r7-5700x', name: 'AMD Ryzen 7 5700X', desc: 'AM4 · 8 ядер / 16 потоков · 4.6 ГГц · Холодный', price: 18990, socket: 'AM4', cores: 8, threads: 16, clock: '4.6 ГГц', score: 64, multiScore: 64, watts: 65, baseTemp: 40 },
    { id: 'i5-14400f', name: 'Intel Core i5-14400F', desc: 'LGA1700 · 10 ядер / 16 потоков · 4.7 ГГц', price: 19500, socket: 'LGA1700', cores: 10, threads: 16, clock: '4.7 ГГц', score: 66, multiScore: 62, watts: 95, baseTemp: 41 },
    { id: 'r5-7500f', name: 'AMD Ryzen 5 7500F', desc: 'AM5 · 6 ядер / 12 потоков · 5.0 ГГц · DDR5', price: 16990, socket: 'AM5', cores: 6, threads: 12, clock: '5.0 ГГц', score: 68, multiScore: 60, watts: 75, baseTemp: 41 },
    { id: 'r7-5800x', name: 'AMD Ryzen 7 5800X', desc: 'AM4 · 8 ядер / 16 потоков · 4.7 ГГц', price: 21990, socket: 'AM4', cores: 8, threads: 16, clock: '4.7 ГГц', score: 66, multiScore: 66, watts: 105, baseTemp: 44 },
    { id: 'r5-7600', name: 'AMD Ryzen 5 7600', desc: 'AM5 · 6 ядер / 12 потоков · 5.1 ГГц · 65 Вт', price: 20990, socket: 'AM5', cores: 6, threads: 12, clock: '5.1 ГГц', score: 70, multiScore: 62, watts: 65, baseTemp: 40 },
    { id: 'r5-7600x', name: 'AMD Ryzen 5 7600X', desc: 'AM5 · 6 ядер / 12 потоков · 5.3 ГГц', price: 22900, socket: 'AM5', cores: 6, threads: 12, clock: '5.3 ГГц', score: 73, multiScore: 64, watts: 105, baseTemp: 43 },
    { id: 'r7-5700x3d', name: 'AMD Ryzen 7 5700X3D', desc: 'AM4 · 8 ядер / 16 потоков · 3D V-Cache', price: 25900, socket: 'AM4', cores: 8, threads: 16, clock: '4.1 ГГц', score: 78, multiScore: 68, watts: 105, baseTemp: 44 },
    { id: 'r5-9600x', name: 'AMD Ryzen 5 9600X', desc: 'AM5 · Zen 5 · 6 ядер / 12 потоков · 5.4 ГГц · 65 Вт', price: 26900, socket: 'AM5', cores: 6, threads: 12, clock: '5.4 ГГц', score: 79, multiScore: 68, watts: 65, baseTemp: 39 },
    { id: 'i7-12700k', name: 'Intel Core i7-12700K', desc: 'LGA1700 · 12 ядер / 20 потоков · 5.0 ГГц', price: 27990, socket: 'LGA1700', cores: 12, threads: 20, clock: '5.0 ГГц', score: 76, multiScore: 74, watts: 165, baseTemp: 45 },
    { id: 'r9-5900x', name: 'AMD Ryzen 9 5900X', desc: 'AM4 · 12 ядер / 24 потока · 4.8 ГГц', price: 29990, socket: 'AM4', cores: 12, threads: 24, clock: '4.8 ГГц', score: 74, multiScore: 80, watts: 105, baseTemp: 45 },
    { id: 'r7-5800x3d', name: 'AMD Ryzen 7 5800X3D', desc: 'AM4 · 8 ядер / 16 потоков · 3D V-Cache · Король AM4', price: 34990, socket: 'AM4', cores: 8, threads: 16, clock: '4.5 ГГц', score: 82, multiScore: 70, watts: 105, baseTemp: 45 },
    { id: 'r7-7700', name: 'AMD Ryzen 7 7700', desc: 'AM5 · 8 ядер / 16 потоков · 5.3 ГГц · 65 Вт', price: 27990, socket: 'AM5', cores: 8, threads: 16, clock: '5.3 ГГц', score: 80, multiScore: 74, watts: 65, baseTemp: 40 },
    { id: 'i5-13600k', name: 'Intel Core i5-13600K', desc: 'LGA1700 · 14 ядер / 20 потоков · 5.1 ГГц', price: 29900, socket: 'LGA1700', cores: 14, threads: 20, clock: '5.1 ГГц', score: 80, multiScore: 78, watts: 150, baseTemp: 45 },
    { id: 'r7-7700x', name: 'AMD Ryzen 7 7700X', desc: 'AM5 · 8 ядер / 16 потоков · 5.4 ГГц', price: 31900, socket: 'AM5', cores: 8, threads: 16, clock: '5.4 ГГц', score: 82, multiScore: 76, watts: 105, baseTemp: 44 },
    { id: 'r9-5950x', name: 'AMD Ryzen 9 5950X', desc: 'AM4 · 16 ядер / 32 потока · Флагман AM4', price: 36900, socket: 'AM4', cores: 16, threads: 32, clock: '4.9 ГГц', score: 78, multiScore: 86, watts: 142, baseTemp: 46 },
    { id: 'i9-12900k', name: 'Intel Core i9-12900K', desc: 'LGA1700 · 16 ядер / 24 потока · 5.2 ГГц', price: 34900, socket: 'LGA1700', cores: 16, threads: 24, clock: '5.2 ГГц', score: 81, multiScore: 82, watts: 200, baseTemp: 48 },
    { id: 'u5-245k', name: 'Intel Core Ultra 5 245K', desc: 'LGA1851 · 14 ядер · Новейший энергоэффективный Intel', price: 32900, socket: 'LGA1851', cores: 14, threads: 14, clock: '5.2 ГГц', score: 83, multiScore: 80, watts: 125, baseTemp: 40 },
    { id: 'i5-14600k', name: 'Intel Core i5-14600K', desc: 'LGA1700 · 14 ядер / 20 потоков · 5.3 ГГц', price: 33900, socket: 'LGA1700', cores: 14, threads: 20, clock: '5.3 ГГц', score: 83, multiScore: 81, watts: 160, baseTemp: 45 },
    { id: 'r7-9700x', name: 'AMD Ryzen 7 9700X', desc: 'AM5 · Zen 5 · 8 ядер / 16 потоков · 5.5 ГГц · Холодный', price: 36900, socket: 'AM5', cores: 8, threads: 16, clock: '5.5 ГГц', score: 87, multiScore: 81, watts: 88, baseTemp: 40 },
    { id: 'i7-13700k', name: 'Intel Core i7-13700K', desc: 'LGA1700 · 16 ядер / 24 потока · 5.4 ГГц', price: 38900, socket: 'LGA1700', cores: 16, threads: 24, clock: '5.4 ГГц', score: 85, multiScore: 84, watts: 185, baseTemp: 46 },
    { id: 'r9-7900', name: 'AMD Ryzen 9 7900', desc: 'AM5 · 12 ядер / 24 потока · 5.4 ГГц · 65 Вт', price: 37990, socket: 'AM5', cores: 12, threads: 24, clock: '5.4 ГГц', score: 86, multiScore: 86, watts: 65, baseTemp: 41 },
    { id: 'r7-7800x3d', name: 'AMD Ryzen 7 7800X3D', desc: 'AM5 · 8 ядер / 16 потоков · Легенда игр', price: 44900, socket: 'AM5', cores: 8, threads: 16, clock: '5.0 ГГц', score: 93, multiScore: 76, watts: 90, baseTemp: 42 },
    { id: 'i7-14700k', name: 'Intel Core i7-14700K', desc: 'LGA1700 · 20 ядер / 28 потоков · 5.6 ГГц', price: 42900, socket: 'LGA1700', cores: 20, threads: 28, clock: '5.6 ГГц', score: 88, multiScore: 88, watts: 190, baseTemp: 47 },
    { id: 'r9-7900x', name: 'AMD Ryzen 9 7900X', desc: 'AM5 · 12 ядер / 24 потока · 5.6 ГГц', price: 41900, socket: 'AM5', cores: 12, threads: 24, clock: '5.6 ГГц', score: 88, multiScore: 89, watts: 170, baseTemp: 46 },
    { id: 'u7-265k', name: 'Intel Core Ultra 7 265K', desc: 'LGA1851 · 20 ядер · Холодная архитектура Arrow Lake', price: 47900, socket: 'LGA1851', cores: 20, threads: 20, clock: '5.5 ГГц', score: 90, multiScore: 91, watts: 155, baseTemp: 42 },
    { id: 'i9-13900k', name: 'Intel Core i9-13900K', desc: 'LGA1700 · 24 ядра / 32 потока · 5.8 ГГц', price: 55900, socket: 'LGA1700', cores: 24, threads: 32, clock: '5.8 ГГц', score: 91, multiScore: 93, watts: 225, baseTemp: 51 },
    { id: 'r9-9900x', name: 'AMD Ryzen 9 9900X', desc: 'AM5 · Zen 5 · 12 ядер / 24 потока · 5.6 ГГц', price: 49990, socket: 'AM5', cores: 12, threads: 24, clock: '5.6 ГГц', score: 92, multiScore: 92, watts: 120, baseTemp: 43 },
    { id: 'r9-7950x', name: 'AMD Ryzen 9 7950X', desc: 'AM5 · 16 ядер / 32 потока · 5.7 ГГц · Рабочая станция', price: 56900, socket: 'AM5', cores: 16, threads: 32, clock: '5.7 ГГц', score: 91, multiScore: 94, watts: 170, baseTemp: 47 },
    { id: 'r7-9800x3d', name: 'AMD Ryzen 7 9800X3D', desc: 'AM5 · 8 ядер / 16 потоков · 5.2 ГГц · Топ для FPS', price: 56900, socket: 'AM5', cores: 8, threads: 16, clock: '5.2 ГГц', score: 98, multiScore: 84, watts: 120, baseTemp: 41 },
    { id: 'i9-14900k', name: 'Intel Core i9-14900K', desc: 'LGA1700 · 24 ядра / 32 потока · 6.0 ГГц', price: 62900, socket: 'LGA1700', cores: 24, threads: 32, clock: '6.0 ГГц', score: 94, multiScore: 95, watts: 230, baseTemp: 52 },
    { id: 'r9-7950x3d', name: 'AMD Ryzen 9 7950X3D', desc: 'AM5 · 16 ядер / 32 потока · 3D V-Cache', price: 68900, socket: 'AM5', cores: 16, threads: 32, clock: '5.7 ГГц', score: 96, multiScore: 96, watts: 140, baseTemp: 44 },
    { id: 'r9-9950x', name: 'AMD Ryzen 9 9950X', desc: 'AM5 · 16 ядер / 32 потока · 5.7 ГГц', price: 72900, socket: 'AM5', cores: 16, threads: 32, clock: '5.7 ГГц', score: 95, multiScore: 98, watts: 170, baseTemp: 46 },
    { id: 'u9-285k', name: 'Intel Core Ultra 9 285K', desc: 'LGA1851 · 24 ядра · Новейший AI-флагман Intel', price: 74900, socket: 'LGA1851', cores: 24, threads: 24, clock: '5.7 ГГц', score: 96, multiScore: 97, watts: 185, baseTemp: 45 },
    { id: 'i9-14900ks', name: 'Intel Core i9-14900KS', desc: 'LGA1700 · 24 ядра / 32 потока · 6.2 ГГц · Рекорд частот', price: 74990, socket: 'LGA1700', cores: 24, threads: 32, clock: '6.2 ГГц', score: 96, multiScore: 97, watts: 253, baseTemp: 55 },
    { id: 'r9-9950x3d', name: 'AMD Ryzen 9 9950X3D', desc: 'AM5 · 16 ядер / 32 потока · Абсолютный игровой флагман', price: 89900, socket: 'AM5', cores: 16, threads: 32, clock: '5.7 ГГц', score: 100, multiScore: 102, watts: 170, baseTemp: 45 },
    { id: 'tr-7970x', name: 'AMD Threadripper 7970X', desc: 'sTR5 · 32 ядра / 64 потока · Профессиональная станция', price: 279000, socket: 'sTR5', cores: 32, threads: 64, clock: '5.3 ГГц', score: 94, multiScore: 140, watts: 350, baseTemp: 52 },
    { id: 'tr-7995wx', name: 'AMD Threadripper PRO 7995WX', desc: 'sTR5 · 96 ядер / 192 потока · Монстр вычислений мира', price: 990000, socket: 'sTR5', cores: 96, threads: 192, clock: '5.1 ГГц', score: 96, multiScore: 240, watts: 350, baseTemp: 55 },
  ],

  cooler: [
    { id: 'box-cooler', name: 'Intel Laminar RM1', desc: 'Оригинальный боксовый кулер Intel (алюминий + медь)', price: 1190, type: 'box', color: 0x94a3b8, coolingPower: 52, watts: 4 },
    { id: 'ag400', name: 'DeepCool AG400', desc: 'Компактная башня · 4 медные тепловые трубки · 220 Вт', price: 2190, type: 'air-single', color: 0x8b95a5, coolingPower: 66, watts: 4 },
    { id: 'id-se214', name: 'ID-COOLING SE-214-XT ARGB', desc: 'Башенный кулер · 4 медные трубки · ARGB-вентилятор', price: 2490, type: 'air-single', color: 0x222630, coolingPower: 71, watts: 5 },
    { id: 'ak400', name: 'DeepCool AK400', desc: 'Башенный кулер · 4 медные трубки · 220 Вт TDP', price: 2990, type: 'air-single', color: 0x1f222a, coolingPower: 73, watts: 5 },
    { id: 'peerless-120', name: 'Thermalright Peerless Assassin 120 SE', desc: 'Две башни · 6 тепловых трубок · 2×120мм', price: 4490, type: 'air-dual', color: 0x262932, coolingPower: 83, watts: 6 },
    { id: 'frozn-a620', name: 'ID-COOLING FROZN A620 Black', desc: 'Двойная башня · 6 тепловых трубок · 270 Вт', price: 5490, type: 'air-dual', color: 0x181a20, coolingPower: 84, watts: 6 },
    { id: 'ak620-digital', name: 'DeepCool AK620 Digital', desc: 'Двойная башня · 6 медных трубок · Цифровой экран °C', price: 8990, type: 'air-digital', color: 0x1e212a, coolingPower: 84, watts: 7 },
    { id: 'darkrock-pro5', name: 'be quiet! Dark Rock Pro 5', desc: 'Бесшумная двойная башня · 7 тепловых трубок', price: 11990, type: 'air-dual', color: 0x14151a, coolingPower: 87, watts: 7 },
    { id: 'noctua-d15', name: 'Noctua NH-D15 chromax.black', desc: 'Супер-башня · 6 медных трубок · 2×140мм NF-A15', price: 14990, type: 'air-dual', color: 0x181a20, coolingPower: 89, watts: 8 },
    { id: 'arctic-240', name: 'Arctic Liquid Freezer III 240', desc: 'СЖО 240мм · 2 вентилятора · VRM-кулер на помпе', price: 12990, type: 'aio-240', color: 0x1a1d24, coolingPower: 90, watts: 14 },
    { id: 'ls720-se', name: 'DeepCool LS720 SE 360mm', desc: 'СЖО 360мм · Зеркальная ARGB-помпа · 300 Вт', price: 13990, type: 'aio-square', color: 0x171a22, coolingPower: 93, watts: 16 },
    { id: 'silentloop-360', name: 'be quiet! Silent Loop 2 360mm', desc: 'СЖО 360мм · 3× Silent Wings 3 PWM', price: 18990, type: 'aio-square', color: 0x15171c, coolingPower: 94, watts: 16 },
    { id: 'arctic-360', name: 'Arctic Liquid Freezer III 360', desc: 'СЖО 360мм · Толстый радиатор 38мм · Лидер тестов', price: 15990, type: 'aio-round', color: 0x181b22, coolingPower: 96, watts: 16 },
    { id: 'galahad-360', name: 'Lian Li Galahad II Trinity SL-INF 360', desc: 'СЖО 360мм · 3 вентилятора SL-Infinity', price: 22990, type: 'aio-round', color: 0x1a1d24, coolingPower: 96, watts: 18 },
    { id: 'corsair-h150i', name: 'Corsair iCUE H150i ELITE LCD XT', desc: 'СЖО 360мм · IPS-дисплей 2.1" + 3× AF120 RGB', price: 28990, type: 'aio-round', color: 0x161920, coolingPower: 97, watts: 18 },
    { id: 'kraken-360', name: 'NZXT Kraken Elite 360 RGB', desc: 'СЖО 360мм · Круглый LCD-экран температуры + 3 RGB', price: 31990, type: 'aio-round', color: 0x181a20, coolingPower: 98, watts: 18 },
    { id: 'ryujin-360', name: 'ASUS ROG Ryujin III 360 ARGB White', desc: 'Белая СЖО 360мм · 3.5" LCD-дисплей', price: 38990, type: 'aio-square', color: 0xdce2ea, coolingPower: 100, watts: 20 },
    { id: 'ekwb-custom', name: 'EK-Quantum Power Kit D-RGB P360', desc: 'Кастомный комплект СЖО EKWB · Резервуар D5 + водоблок', price: 69990, type: 'custom-loop', color: 0xd97757, coolingPower: 124, watts: 28 },
  ],

  gpu: [
    { id: 'gt-710', name: 'NVIDIA GT 710 2GB', desc: '2 ГБ · Затычка для вывода картинки', price: 4500, vram: '2 ГБ', length: 0.48, thickness: 0.36, fans: 1, shroudColor: 0x1e2128, accentColor: 0x475569, score: 8, hashRate: 3, watts: 19, baseTemp: 38 },
    { id: 'gt-1030', name: 'NVIDIA GT 1030 2GB', desc: '2 ГБ GDDR5 · Офисная карта для старта', price: 9500, vram: '2 ГБ', length: 0.56, thickness: 0.48, fans: 1, shroudColor: 0x1e2128, accentColor: 0x475569, score: 14, hashRate: 8, watts: 30, baseTemp: 40 },
    { id: 'gtx-750ti', name: 'NVIDIA GTX 750 Ti 2GB', desc: '2 ГБ GDDR5 · Легендарная бюджетная карта Maxwell', price: 5900, vram: '2 ГБ', length: 0.58, thickness: 0.48, fans: 1, shroudColor: 0x1c1f26, accentColor: 0x475569, score: 15, hashRate: 9, watts: 60, baseTemp: 39 },
    { id: 'rx-550', name: 'AMD Radeon RX 550 4GB', desc: '4 ГБ GDDR5 · Компактная стартовая карта Polaris', price: 6500, vram: '4 ГБ', length: 0.58, thickness: 0.48, fans: 1, shroudColor: 0x1a1c22, accentColor: 0xe11d48, score: 16, hashRate: 11, watts: 50, baseTemp: 39 },
    { id: 'gtx-960', name: 'NVIDIA GTX 960 4GB', desc: '4 ГБ GDDR5 · Проверенная временем классика 1080p', price: 7900, vram: '4 ГБ', length: 0.66, thickness: 0.56, fans: 2, shroudColor: 0x1a1d24, accentColor: 0x64748b, score: 19, hashRate: 14, watts: 120, baseTemp: 41 },
    { id: 'rx-570', name: 'AMD Radeon RX 570 4GB', desc: '4 ГБ GDDR5 · Бюджетная классика Polaris', price: 11900, vram: '4 ГБ', length: 0.72, thickness: 0.62, fans: 2, shroudColor: 0x1a1c22, accentColor: 0xe11d48, score: 21, hashRate: 22, watts: 150, baseTemp: 44 },
    { id: 'gtx-1050ti', name: 'NVIDIA GTX 1050 Ti 4GB', desc: '4 ГБ GDDR5 · Классика бюджетного гейминга', price: 14500, vram: '4 ГБ', length: 0.66, thickness: 0.58, fans: 2, shroudColor: 0x1a1c22, accentColor: 0x64748b, score: 22, hashRate: 16, watts: 75, baseTemp: 41 },
    { id: 'gtx-970', name: 'NVIDIA GTX 970 4GB', desc: '4 ГБ GDDR5 · Народный хит поколения Maxwell', price: 9900, vram: '4 ГБ', length: 0.72, thickness: 0.60, fans: 2, shroudColor: 0x1a1d24, accentColor: 0x22c55e, score: 23, hashRate: 18, watts: 145, baseTemp: 42 },
    { id: 'gtx-1650', name: 'NVIDIA GTX 1650 4GB', desc: '4 ГБ GDDR6 · Без доп. питания 75 Вт', price: 15900, vram: '4 ГБ', length: 0.66, thickness: 0.58, fans: 2, shroudColor: 0x1a1d24, accentColor: 0x64748b, score: 24, hashRate: 18, watts: 75, baseTemp: 39 },
    { id: 'rx-580', name: 'AMD Radeon RX 580 8GB', desc: '8 ГБ GDDR5 · Легенда майнинга и 1080p', price: 14900, vram: '8 ГБ', length: 0.74, thickness: 0.64, fans: 2, shroudColor: 0x1b1c22, accentColor: 0xe11d48, score: 26, hashRate: 28, watts: 185, baseTemp: 45 },
    { id: 'gtx-1060', name: 'NVIDIA GTX 1060 6GB', desc: '6 ГБ GDDR5 · Надёжная классика', price: 16900, vram: '6 ГБ', length: 0.72, thickness: 0.62, fans: 2, shroudColor: 0x1d2028, accentColor: 0x22c55e, score: 27, hashRate: 24, watts: 120, baseTemp: 42 },
    { id: 'gtx-980ti', name: 'NVIDIA GTX 980 Ti 6GB', desc: '6 ГБ GDDR5 · Бывший флагман Maxwell', price: 13900, vram: '6 ГБ', length: 0.78, thickness: 0.66, fans: 2, shroudColor: 0x1d2028, accentColor: 0x94a3b8, score: 30, hashRate: 26, watts: 250, baseTemp: 45 },
    { id: 'gtx-1070', name: 'NVIDIA GTX 1070 8GB', desc: '8 ГБ GDDR5 · Легендарная 1080p/1440p карта Pascal', price: 17900, vram: '8 ГБ', length: 0.76, thickness: 0.64, fans: 2, shroudColor: 0x1b1e26, accentColor: 0x94a3b8, score: 33, hashRate: 30, watts: 150, baseTemp: 41 },
    { id: 'gtx-1660s', name: 'NVIDIA GTX 1660 Super 6GB', desc: '6 ГБ GDDR6 · Отличная эффективность', price: 22900, vram: '6 ГБ', length: 0.74, thickness: 0.65, fans: 2, shroudColor: 0x1c1f27, accentColor: 0x94a3b8, score: 34, hashRate: 32, watts: 125, baseTemp: 40 },
    { id: 'gtx-1070ti', name: 'NVIDIA GTX 1070 Ti 8GB', desc: '8 ГБ GDDR5 · Почти уровень GTX 1080', price: 19500, vram: '8 ГБ', length: 0.78, thickness: 0.66, fans: 2, shroudColor: 0x1b1e26, accentColor: 0x94a3b8, score: 35, hashRate: 33, watts: 180, baseTemp: 42 },
    { id: 'rx-5600xt', name: 'AMD Radeon RX 5600 XT 6GB', desc: '6 ГБ GDDR6 · Бодрая 1080p видеокарта RDNA', price: 19900, vram: '6 ГБ', length: 0.76, thickness: 0.64, fans: 2, shroudColor: 0x181a20, accentColor: 0xe11d48, score: 36, hashRate: 36, watts: 150, baseTemp: 40 },
    { id: 'gtx-1080', name: 'NVIDIA GTX 1080 8GB', desc: '8 ГБ GDDR5X · Культовая видеокарта Pascal', price: 21900, vram: '8 ГБ', length: 0.78, thickness: 0.66, fans: 2, shroudColor: 0x1e222b, accentColor: 0x94a3b8, score: 37, hashRate: 36, watts: 180, baseTemp: 42 },
    { id: 'rtx-3050', name: 'NVIDIA RTX 3050 8GB', desc: '8 ГБ GDDR6 · Бюджетный DLSS', price: 27900, vram: '8 ГБ', length: 0.74, thickness: 0.66, fans: 2, shroudColor: 0x171a22, accentColor: 0x38bdf8, score: 38, hashRate: 30, watts: 130, baseTemp: 39 },
    { id: 'rtx-2060', name: 'NVIDIA RTX 2060 6GB', desc: '6 ГБ GDDR6 · Стартовая карта с DLSS и Ray Tracing', price: 21500, vram: '6 ГБ', length: 0.74, thickness: 0.64, fans: 2, shroudColor: 0x181b22, accentColor: 0x64748b, score: 39, hashRate: 35, watts: 160, baseTemp: 41 },
    { id: 'rtx-2060s', name: 'NVIDIA RTX 2060 Super 8GB', desc: '8 ГБ GDDR6 · Первое поколение Ray Tracing', price: 24900, vram: '8 ГБ', length: 0.76, thickness: 0.68, fans: 2, shroudColor: 0x191c24, accentColor: 0x94a3b8, score: 40, hashRate: 39, watts: 175, baseTemp: 41 },
    { id: 'gtx-1080ti', name: 'NVIDIA GTX 1080 Ti 11GB Founders', desc: '11 ГБ GDDR5X · Бессмертная легенда Pascal', price: 24500, vram: '11 ГБ', length: 0.80, thickness: 0.68, fans: 2, shroudColor: 0x222630, accentColor: 0x94a3b8, score: 41, hashRate: 44, watts: 250, baseTemp: 44 },
    { id: 'rx-6600', name: 'AMD Radeon RX 6600 8GB', desc: '8 ГБ GDDR6 · Холодная 1080p видеокарта', price: 26900, vram: '8 ГБ', length: 0.76, thickness: 0.65, fans: 2, shroudColor: 0x181a20, accentColor: 0xf43f5e, score: 42, hashRate: 34, watts: 132, baseTemp: 39 },
    { id: 'rx-5700xt', name: 'AMD Radeon RX 5700 XT 8GB', desc: '8 ГБ GDDR6 · Сильная 1440p и майнинг-классика', price: 23900, vram: '8 ГБ', length: 0.80, thickness: 0.68, fans: 2, shroudColor: 0x191a20, accentColor: 0xe11d48, score: 43, hashRate: 52, watts: 225, baseTemp: 43 },
    { id: 'arc-a750', name: 'Intel Arc A750 8GB Limited', desc: '8 ГБ GDDR6 · Фирменный дизайн Intel', price: 26900, vram: '8 ГБ', length: 0.76, thickness: 0.66, fans: 2, shroudColor: 0x12151c, accentColor: 0x38bdf8, score: 44, hashRate: 40, watts: 225, baseTemp: 41 },
    { id: 'rtx-2070s', name: 'NVIDIA RTX 2070 Super 8GB', desc: '8 ГБ GDDR6 · Уверенный 1440p + DLSS', price: 27900, vram: '8 ГБ', length: 0.80, thickness: 0.68, fans: 2, shroudColor: 0x191c24, accentColor: 0x94a3b8, score: 45, hashRate: 44, watts: 215, baseTemp: 41 },
    { id: 'rx-6600xt', name: 'AMD Radeon RX 6600 XT 8GB', desc: '8 ГБ GDDR6 · Энергоэффективный 1080p Ultra', price: 29900, vram: '8 ГБ', length: 0.76, thickness: 0.66, fans: 2, shroudColor: 0x181a20, accentColor: 0xf43f5e, score: 46, hashRate: 38, watts: 160, baseTemp: 39 },
    { id: 'rx-6650xt', name: 'AMD Radeon RX 6650 XT 8GB', desc: '8 ГБ GDDR6 · Ускоренная версия для 1080p/1440p', price: 31500, vram: '8 ГБ', length: 0.78, thickness: 0.66, fans: 2, shroudColor: 0x181a20, accentColor: 0xf43f5e, score: 47, hashRate: 40, watts: 180, baseTemp: 40 },
    { id: 'rtx-3060', name: 'NVIDIA RTX 3060 12GB', desc: '12 ГБ GDDR6 · Ray Tracing + DLSS', price: 33900, vram: '12 ГБ', length: 0.80, thickness: 0.70, fans: 2, shroudColor: 0x181b22, accentColor: 0x38bdf8, score: 48, hashRate: 48, watts: 170, baseTemp: 40 },
    { id: 'arc-a770', name: 'Intel Arc A770 16GB Limited', desc: '16 ГБ GDDR6 · Стильный корпус с RGB-кольцом', price: 32900, vram: '16 ГБ', length: 0.78, thickness: 0.68, fans: 2, shroudColor: 0x12151c, accentColor: 0x38bdf8, score: 49, hashRate: 48, watts: 225, baseTemp: 41 },
    { id: 'arc-b580', name: 'Intel Arc B580 12GB Battlemage', desc: '12 ГБ GDDR6 · Новейший хит Intel для 1440p', price: 31900, vram: '12 ГБ', length: 0.78, thickness: 0.68, fans: 2, shroudColor: 0x14171f, accentColor: 0x38bdf8, score: 50, hashRate: 46, watts: 190, baseTemp: 39 },
    { id: 'rtx-2080s', name: 'NVIDIA RTX 2080 Super 8GB', desc: '8 ГБ GDDR6 · Мощный субфлагман Turing', price: 31900, vram: '8 ГБ', length: 0.82, thickness: 0.72, fans: 2, shroudColor: 0x1a1d24, accentColor: 0x94a3b8, score: 51, hashRate: 48, watts: 250, baseTemp: 42 },
    { id: 'rx-7600xt', name: 'AMD Radeon RX 7600 XT 16GB', desc: '16 ГБ GDDR6 · Бюджетная 1080p/1440p карта', price: 35900, vram: '16 ГБ', length: 0.78, thickness: 0.68, fans: 2, shroudColor: 0x17181e, accentColor: 0xe11d48, score: 52, hashRate: 50, watts: 190, baseTemp: 40 },
    { id: 'rtx-4060', name: 'NVIDIA RTX 4060 8GB', desc: '8 ГБ GDDR6 · DLSS 3 Frame Gen · 115 Вт', price: 36900, vram: '8 ГБ', length: 0.78, thickness: 0.68, fans: 2, shroudColor: 0x171a22, accentColor: 0x60a5fa, score: 54, hashRate: 52, watts: 115, baseTemp: 37 },
    { id: 'rtx-3060ti', name: 'NVIDIA RTX 3060 Ti 8GB', desc: '8 ГБ GDDR6X · Быстрая 1080p/1440p', price: 38900, vram: '8 ГБ', length: 0.82, thickness: 0.72, fans: 2, shroudColor: 0x161922, accentColor: 0x60a5fa, score: 56, hashRate: 58, watts: 200, baseTemp: 40 },
    { id: 'rtx-2080ti', name: 'NVIDIA RTX 2080 Ti 11GB', desc: '11 ГБ GDDR6 · Бывший флагман Turing', price: 37900, vram: '11 ГБ', length: 0.84, thickness: 0.74, fans: 2, shroudColor: 0x1a1d24, accentColor: 0x94a3b8, score: 57, hashRate: 60, watts: 250, baseTemp: 42 },
    { id: 'rx-6700xt', name: 'AMD RX 6700 XT 12GB', desc: '12 ГБ GDDR6 · Народный 1440p', price: 39900, vram: '12 ГБ', length: 0.84, thickness: 0.74, fans: 3, shroudColor: 0x191a20, accentColor: 0xe11d48, score: 58, hashRate: 55, watts: 230, baseTemp: 42 },
    { id: 'rtx-3070', name: 'NVIDIA RTX 3070 8GB', desc: '8 ГБ GDDR6 · Мощный 1440p ветеран', price: 44900, vram: '8 ГБ', length: 0.84, thickness: 0.74, fans: 3, shroudColor: 0x161820, accentColor: 0x94a3b8, score: 60, hashRate: 62, watts: 220, baseTemp: 41 },
    { id: 'rtx-4060ti', name: 'NVIDIA RTX 4060 Ti 16GB', desc: '16 ГБ GDDR6 · Много видеопамяти для AI/игр', price: 52900, vram: '16 ГБ', length: 0.84, thickness: 0.74, fans: 3, shroudColor: 0x191d26, accentColor: 0x38bdf8, score: 62, hashRate: 64, watts: 165, baseTemp: 38 },
    { id: 'rtx-3070ti', name: 'NVIDIA RTX 3070 Ti 8GB', desc: '8 ГБ GDDR6X · Быстрая память для 1440p', price: 47900, vram: '8 ГБ', length: 0.86, thickness: 0.76, fans: 3, shroudColor: 0x161820, accentColor: 0x94a3b8, score: 63, hashRate: 74, watts: 290, baseTemp: 43 },
    { id: 'rx-7700xt', name: 'AMD RX 7700 XT 12GB', desc: '12 ГБ GDDR6 · 3 вентилятора · Сильный 1440p', price: 49900, vram: '12 ГБ', length: 0.86, thickness: 0.78, fans: 3, shroudColor: 0x191a20, accentColor: 0xe11d48, score: 65, hashRate: 66, watts: 245, baseTemp: 41 },
    { id: 'rtx-5060ti', name: 'NVIDIA RTX 5060 Ti 16GB GDDR7', desc: '16 ГБ GDDR7 · Blackwell · DLSS 4 Multi Frame Gen', price: 56900, vram: '16 ГБ', length: 0.82, thickness: 0.72, fans: 2, shroudColor: 0x151820, accentColor: 0x38bdf8, score: 67, hashRate: 72, watts: 180, baseTemp: 38 },
    { id: 'rx-6800xt', name: 'AMD Radeon RX 6800 XT 16GB', desc: '16 ГБ GDDR6 · Мощная 1440p/4K карта RDNA 2', price: 54900, vram: '16 ГБ', length: 0.86, thickness: 0.78, fans: 3, shroudColor: 0x18191e, accentColor: 0xe11d48, score: 69, hashRate: 70, watts: 300, baseTemp: 42 },
    { id: 'rtx-3080', name: 'NVIDIA RTX 3080 10GB', desc: '10 ГБ GDDR6X · Легенда 4K и майнинга', price: 56900, vram: '10 ГБ', length: 0.88, thickness: 0.82, fans: 3, shroudColor: 0x161820, accentColor: 0xcbd5e1, score: 70, hashRate: 92, watts: 320, baseTemp: 43 },
    { id: 'rtx-4070', name: 'NVIDIA RTX 4070 12GB', desc: '12 ГБ GDDR6X · Холодная 1440p карта 200 Вт', price: 64900, vram: '12 ГБ', length: 0.84, thickness: 0.76, fans: 2, shroudColor: 0x171a22, accentColor: 0x818cf8, score: 71, hashRate: 76, watts: 200, baseTemp: 38 },
    { id: 'rx-7800xt', name: 'AMD RX 7800 XT 16GB', desc: '16 ГБ GDDR6 · Хит 1440p Ultra', price: 61900, vram: '16 ГБ', length: 0.88, thickness: 0.80, fans: 3, shroudColor: 0x17181d, accentColor: 0xf43f5e, score: 72, hashRate: 76, watts: 263, baseTemp: 42 },
    { id: 'rx-6900xt', name: 'AMD Radeon RX 6900 XT 16GB', desc: '16 ГБ GDDR6 · Флагман RDNA 2 для 4K', price: 64900, vram: '16 ГБ', length: 0.88, thickness: 0.80, fans: 3, shroudColor: 0x18191e, accentColor: 0xe11d48, score: 73, hashRate: 78, watts: 300, baseTemp: 43 },
    { id: 'rtx-3080ti', name: 'NVIDIA RTX 3080 Ti 12GB', desc: '12 ГБ GDDR6X · Почти уровень RTX 3090 в играх', price: 67900, vram: '12 ГБ', length: 0.90, thickness: 0.84, fans: 3, shroudColor: 0x161820, accentColor: 0xcbd5e1, score: 74, hashRate: 108, watts: 350, baseTemp: 44 },
    { id: 'rx-6950xt', name: 'AMD Radeon RX 6950 XT 16GB', desc: '16 ГБ GDDR6 · Максимальный RDNA 2', price: 69900, vram: '16 ГБ', length: 0.89, thickness: 0.82, fans: 3, shroudColor: 0x17181d, accentColor: 0xe11d48, score: 75, hashRate: 82, watts: 335, baseTemp: 43 },
    { id: 'rtx-4070s', name: 'NVIDIA RTX 4070 Super 12GB', desc: '12 ГБ GDDR6X · Идеальный баланс 1440p', price: 72900, vram: '12 ГБ', length: 0.86, thickness: 0.78, fans: 3, shroudColor: 0x181b24, accentColor: 0x818cf8, score: 76, hashRate: 84, watts: 220, baseTemp: 39 },
    { id: 'rtx-5070', name: 'NVIDIA RTX 5070 12GB GDDR7', desc: '12 ГБ GDDR7 · Blackwell · DLSS 4 Multi Frame Gen', price: 69900, vram: '12 ГБ', length: 0.84, thickness: 0.76, fans: 2, shroudColor: 0x151820, accentColor: 0x94a3b8, score: 79, hashRate: 90, watts: 250, baseTemp: 39 },
    { id: 'rtx-3090', name: 'NVIDIA RTX 3090 24GB Founders', desc: '24 ГБ GDDR6X · Король майнинга и 3D-рендера', price: 79900, vram: '24 ГБ', length: 0.96, thickness: 0.94, fans: 3, shroudColor: 0x191b22, accentColor: 0x94a3b8, score: 80, hashRate: 122, watts: 350, baseTemp: 44 },
    { id: 'rx-9070', name: 'AMD Radeon RX 9070 16GB', desc: '16 ГБ GDDR6 · Энергоэффективный RDNA 4 · 220 Вт', price: 74900, vram: '16 ГБ', length: 0.88, thickness: 0.80, fans: 3, shroudColor: 0x16171d, accentColor: 0xef4444, score: 81, hashRate: 94, watts: 220, baseTemp: 39 },
    { id: 'rtx-4070ti-white', name: 'Gigabyte RTX 4070 Ti Super Aero', desc: '16 ГБ GDDR6X · Белоснежный 3-вентиляторный дизайн', price: 96900, vram: '16 ГБ', length: 0.90, thickness: 0.84, fans: 3, shroudColor: 0xe6e9ef, accentColor: 0x9aa4b4, score: 83, hashRate: 96, watts: 285, baseTemp: 38 },
    { id: 'rx-7900xt', name: 'AMD Radeon RX 7900 XT 20GB', desc: '20 ГБ GDDR6 · Отличный запас памяти для 4K', price: 82900, vram: '20 ГБ', length: 0.90, thickness: 0.82, fans: 3, shroudColor: 0x17181e, accentColor: 0xe11d48, score: 84, hashRate: 98, watts: 315, baseTemp: 42 },
    { id: 'rx-9070xt', name: 'AMD Radeon RX 9070 XT 16GB', desc: '16 ГБ GDDR6 · Новая архитектура RDNA 4', price: 84900, vram: '16 ГБ', length: 0.89, thickness: 0.82, fans: 3, shroudColor: 0x16171d, accentColor: 0xef4444, score: 86, hashRate: 102, watts: 304, baseTemp: 40 },
    { id: 'rx-7900xtx', name: 'AMD Radeon RX 7900 XTX 24GB', desc: '24 ГБ GDDR6 · Флагман AMD для 4K и майнинга', price: 112000, vram: '24 ГБ', length: 0.92, thickness: 0.86, fans: 3, shroudColor: 0x18191e, accentColor: 0xe11d48, score: 89, hashRate: 115, watts: 355, baseTemp: 43 },
    { id: 'rtx-4080', name: 'NVIDIA RTX 4080 16GB', desc: '16 ГБ GDDR6X · Мощный 4K гейминг Ada Lovelace', price: 124000, vram: '16 ГБ', length: 0.95, thickness: 0.90, fans: 3, shroudColor: 0x161820, accentColor: 0x60a5fa, score: 90, hashRate: 118, watts: 320, baseTemp: 39 },
    { id: 'rtx-5070ti', name: 'NVIDIA RTX 5070 Ti 16GB GDDR7', desc: '16 ГБ GDDR7 · Blackwell · DLSS 4', price: 104900, vram: '16 ГБ', length: 0.90, thickness: 0.84, fans: 3, shroudColor: 0x15171e, accentColor: 0xd97757, score: 91, hashRate: 118, watts: 300, baseTemp: 39 },
    { id: 'rtx-4080s', name: 'ASUS ROG Strix RTX 4080 Super', desc: '16 ГБ GDDR6X · Мощный 4K + RGB', price: 139000, vram: '16 ГБ', length: 0.96, thickness: 0.92, fans: 3, shroudColor: 0x161820, accentColor: 0x3b82f6, score: 92, hashRate: 122, watts: 320, baseTemp: 39 },
    { id: 'rtx-5080', name: 'NVIDIA RTX 5080 16GB GDDR7', desc: '16 ГБ GDDR7 · Blackwell · DLSS 4 Multi Frame Gen', price: 169000, vram: '16 ГБ', length: 0.95, thickness: 0.90, fans: 3, shroudColor: 0x151820, accentColor: 0x22d3ee, score: 102, hashRate: 155, watts: 360, baseTemp: 40 },
    { id: 'rtx-4090', name: 'NVIDIA RTX 4090 24GB', desc: '24 ГБ GDDR6X · Легендарный 4K монстр', price: 219000, vram: '24 ГБ', length: 1.0, thickness: 1.0, fans: 3, shroudColor: 0x1a1c22, accentColor: 0x8b93a6, score: 112, hashRate: 185, watts: 450, baseTemp: 42 },
    { id: 'rtx-6000-ada', name: 'NVIDIA RTX 6000 Ada Generation 48GB', desc: '48 ГБ ECC · Профессиональная видеокарта для AI и 3D · 460 MH/s', price: 790000, vram: '48 ГБ', length: 1.02, thickness: 0.94, fans: 3, shroudColor: 0x121215, accentColor: 0xd4b47c, score: 138, hashRate: 460, watts: 300, baseTemp: 41 },
    { id: 'rtx-5090', name: 'NVIDIA RTX 5090 32GB GDDR7', desc: '32 ГБ GDDR7 · Абсолютный игровой флагман мира', price: 349000, vram: '32 ГБ', length: 1.04, thickness: 1.06, fans: 3, shroudColor: 0x12151c, accentColor: 0xd97757, score: 145, hashRate: 280, watts: 575, baseTemp: 44 },
  ],

  ram: [
    { id: 'value-8', name: 'Kingston ValueRAM 8GB DDR4-3200', desc: '1×8 ГБ KVR32N22S6/8 · Базовая плашка', price: 2290, gb: 8, sticks: 1, speed: '3200 МТ/с', color: 0x1f3a2e, rgb: false, score: 72, watts: 4 },
    { id: 'crucial-16', name: 'Kingston FURY Beast Black 16GB', desc: '2×8 ГБ DDR4-3200 CL16 · Двухканал', price: 4490, gb: 16, sticks: 2, speed: '3200 МТ/с', color: 0x1a1c22, rgb: false, score: 82, watts: 6 },
    { id: 'vengeance-16', name: 'Corsair Vengeance RGB Pro 16GB', desc: '2×8 ГБ DDR4-3600 · Классика с RGB', price: 6490, gb: 16, sticks: 2, speed: '3600 МТ/с', color: 0x181b22, rgb: true, score: 85, watts: 7 },
    { id: 'fury-32', name: 'Kingston FURY Beast 32GB DDR5', desc: '2×16 ГБ DDR5-5600 · Чёрный радиатор', price: 11990, gb: 32, sticks: 2, speed: '5600 МТ/с', color: 0x16181d, rgb: false, score: 90, watts: 9 },
    { id: 'viper-32', name: 'Patriot Viper Venom 32GB DDR5', desc: '2×16 ГБ DDR5-6000 CL30 · Отличный баланс цены', price: 12490, gb: 32, sticks: 2, speed: '6000 МТ/с', color: 0x1a1d24, rgb: false, score: 91, watts: 9 },
    { id: 'ripjaws-32', name: 'G.Skill Ripjaws S5 32GB DDR5', desc: '2×16 ГБ DDR5-6000 CL30 · Низкий профиль', price: 13490, gb: 32, sticks: 2, speed: '6000 МТ/с', color: 0x1a1d24, rgb: false, score: 92, watts: 9 },
    { id: 'xpg-32-rgb', name: 'ADATA XPG Lancer RGB 32GB DDR5', desc: '2×16 ГБ DDR5-6000 CL30 · ARGB-рассеиватель', price: 14990, gb: 32, sticks: 2, speed: '6000 МТ/с', color: 0x1b1e28, rgb: true, score: 93, watts: 10 },
    { id: 'trident-neo-32', name: 'G.Skill Trident Z5 Neo RGB 32GB', desc: '2×16 ГБ DDR5-6000 CL30 · AMD EXPO + ARGB', price: 16490, gb: 32, sticks: 2, speed: '6000 МТ/с', color: 0x181b22, rgb: true, score: 94, watts: 10 },
    { id: 'dominator-32', name: 'Corsair Dominator Titanium 32GB', desc: '2×16 ГБ DDR5-6000 CL30 · Премиум LED-гребень', price: 18990, gb: 32, sticks: 2, speed: '6000 МТ/с', color: 0x1d2027, rgb: true, score: 95, watts: 10 },
    { id: 'delta-white-64', name: 'TeamGroup T-Force Delta RGB 64GB', desc: '4×16 ГБ DDR5-6000 · Белые радиаторы + RGB', price: 24990, gb: 64, sticks: 4, speed: '6000 МТ/с', color: 0xe9edf3, rgb: true, score: 98, watts: 16 },
    { id: 'trident-64', name: 'G.Skill Trident Z5 Royal 64GB', desc: '4×16 ГБ DDR5-6400 CL32 · Кристаллический RGB', price: 32990, gb: 64, sticks: 4, speed: '6400 МТ/с', color: 0xd4b47c, rgb: true, score: 102, watts: 16 },
    { id: 'dominator-128', name: 'Corsair Dominator Titanium 96GB', desc: '2×48 ГБ DDR5-6600 CL32 · Рабочая станция', price: 54990, gb: 96, sticks: 2, speed: '6600 МТ/с', color: 0x181b22, rgb: true, score: 106, watts: 18 },
    { id: 'dominator-192', name: 'Corsair Vengeance 192GB DDR5', desc: '4×48 ГБ DDR5-5200 · Максимальный объём', price: 79990, gb: 192, sticks: 4, speed: '5200 МТ/с', color: 0x14161c, rgb: true, score: 109, watts: 26 },
  ],

  ssd: [
    { id: 'sata-128', name: 'Patriot Burst 128GB', desc: 'Минимальный стартовый диск', price: 1600, tb: '128 ГБ', speed: '450 МБ/с', color: 0x262932, watts: 2 },
    { id: 'a400-256', name: 'Kingston A400 256GB', desc: 'Базовый SSD для системы', price: 2600, tb: '256 ГБ', speed: '500 МБ/с', color: 0x262932, watts: 3 },
    { id: 'wd-sn580-512', name: 'WD Blue SN580 512GB NVMe', desc: 'PCIe 4.0 · 4150 МБ/с', price: 4900, tb: '512 ГБ', speed: '4150 МБ/с', color: 0x1e3a5f, watts: 5 },
    { id: 'nv2-1tb', name: 'Kingston NV2 1TB NVMe', desc: 'PCIe 4.0 · 3500 МБ/с · Народный 1 ТБ', price: 6990, tb: '1 ТБ', speed: '3500 МБ/с', color: 0x1d2330, watts: 4 },
    { id: 'samsung-980-1tb', name: 'Samsung 980 1TB NVMe', desc: 'PCIe 3.0 · 3500 МБ/с · Надёжность', price: 7900, tb: '1 ТБ', speed: '3500 МБ/с', color: 0x1b1d24, watts: 5 },
    { id: 'kc3000-1tb', name: 'Kingston KC3000 1TB NVMe', desc: 'PCIe 4.0 · 7000 МБ/с · Быстрый старт', price: 9900, tb: '1 ТБ', speed: '7000 МБ/с', color: 0x262a34, watts: 6 },
    { id: 'samsung-990evo-2tb', name: 'Samsung 990 EVO Plus 2TB NVMe', desc: 'PCIe 4.0/5.0 · 7250 МБ/с · Холодный контроллер', price: 16900, tb: '2 ТБ', speed: '7250 МБ/с', color: 0x191b22, watts: 6 },
    { id: 'crucial-t500-2tb', name: 'Crucial T500 2TB NVMe', desc: 'PCIe 4.0 · 7400 МБ/с · Игровой топ', price: 17900, tb: '2 ТБ', speed: '7400 МБ/с', color: 0x1f2430, watts: 7 },
    { id: 'hynix-p41-2tb', name: 'SK Hynix Platinum P41 2TB NVMe', desc: 'PCIe 4.0 · 7000 МБ/с · Легендарная скорость записи', price: 18500, tb: '2 ТБ', speed: '7000 МБ/с', color: 0x202430, watts: 7 },
    { id: 'samsung-990-2tb', name: 'Samsung 990 PRO 2TB NVMe', desc: 'PCIe 4.0 · 7450 МБ/с · С радиатором', price: 19900, tb: '2 ТБ', speed: '7450 МБ/с', color: 0x1c1e24, watts: 7 },
    { id: 'wd-850x-4tb', name: 'WD Black SN850X 4TB NVMe', desc: 'PCIe 4.0 · 7300 МБ/с · Для огромных игр', price: 36900, tb: '4 ТБ', speed: '7300 МБ/с', color: 0x15171c, watts: 8 },
    { id: 'samsung-990-4tb', name: 'Samsung 990 PRO 4TB NVMe', desc: 'PCIe 4.0 · 7450 МБ/с · Флагманский 4 ТБ', price: 39900, tb: '4 ТБ', speed: '7450 МБ/с', color: 0x1c1e24, watts: 8 },
    { id: 'crucial-t705-4tb', name: 'Crucial T705 4TB PCIe 5.0', desc: 'PCIe 5.0 · 14 500 МБ/с · Ультраскорость', price: 59900, tb: '4 ТБ', speed: '14500 МБ/с', color: 0x2a2d36, watts: 11 },
    { id: 'sabrent-8tb', name: 'Sabrent Rocket 5 8TB PCIe 5.0', desc: 'PCIe 5.0 · 14 000 МБ/с · Абсолютный максимум', price: 89900, tb: '8 ТБ', speed: '14000 МБ/с', color: 0xd97757, watts: 12 },
  ],

  psu: [
    { id: 'pf-450', name: 'DeepCool PF450 450W', desc: '450 Вт · 80+ Standard · Стартовый БП', price: 3900, capacity: 450, rating: '80+ White', oled: false },
    { id: 'cougar-600', name: 'Cougar VTE 600W Bronze', desc: '600 Вт · 80+ Bronze · Для среднего ПК', price: 5500, capacity: 600, rating: '80+ Bronze', oled: false },
    { id: 'chieftec-600', name: 'Chieftec Proton 600W Bronze', desc: '600 Вт · 80+ Bronze · DC-DC преобразователи', price: 5990, capacity: 600, rating: '80+ Bronze', oled: false },
    { id: 'deepcool-pk650', name: 'DeepCool PK650D 650W', desc: '650 Вт · 80+ Bronze · Надёжный', price: 6900, capacity: 650, rating: '80+ Bronze', oled: false },
    { id: 'corsair-750', name: 'Corsair RM750e 750W Gold', desc: '750 Вт · 80+ Gold · Модульный', price: 12900, capacity: 750, rating: '80+ Gold', oled: false },
    { id: 'pq850m', name: 'DeepCool PQ850M 850W Gold', desc: '850 Вт · 80+ Gold · Японские конденсаторы', price: 14990, capacity: 850, rating: '80+ Gold', oled: false },
    { id: 'bequiet-850', name: 'be quiet! Straight Power 850W', desc: '850 Вт · 80+ Gold · Бесшумный', price: 17900, capacity: 850, rating: '80+ Gold', oled: false },
    { id: 'msi-a1000g', name: 'MSI MPG A1000G PCIE5 1000W', desc: '1000 Вт · 80+ Gold · ATX 3.0', price: 21900, capacity: 1000, rating: '80+ Gold', oled: false },
    { id: 'rog-thor-1000', name: 'ASUS ROG Thor 1000W Platinum', desc: '1000 Вт · 80+ Platinum · OLED-ваттметр', price: 29900, capacity: 1000, rating: '80+ Platinum', oled: true },
    { id: 'darkpower-1000', name: 'be quiet! Dark Power 13 1000W', desc: '1000 Вт · 80+ Titanium · ATX 3.0 · Бесшумный', price: 31990, capacity: 1000, rating: '80+ Titanium', oled: false },
    { id: 'seasonic-1300', name: 'Seasonic Prime TX-1300W', desc: '1300 Вт · 80+ Titanium · ATX 3.0', price: 36900, capacity: 1300, rating: '80+ Titanium', oled: false },
    { id: 'corsair-ax1600i', name: 'Corsair AX1600i 1600W Titanium', desc: '1600 Вт · GaN-транзисторы · Эталон надёжности', price: 59900, capacity: 1600, rating: '80+ Titanium', oled: false },
    { id: 'rog-thor-1600', name: 'ASUS ROG Thor 1600W Titanium', desc: '1600 Вт · 80+ Titanium · OLED · Для RTX 5090', price: 64900, capacity: 1600, rating: '80+ Titanium', oled: true },
    { id: 'superflower-2000', name: 'Super Flower Leadex 2000W', desc: '2000 Вт · 80+ Platinum · Серверный запас', price: 79900, capacity: 2000, rating: '80+ Platinum', oled: true },
  ],

  fans: [
    { id: 'stock-fans', name: 'ID-COOLING XF-12025-SD-K (2 шт)', desc: 'Бюджетные 120мм корпусные вентиляторы без подсветки', price: 990, count: 2, rgb: false, color: 0x1b1d24, airflowBonus: 0, watts: 4 },
    { id: 'arctic-p12', name: 'Arctic P12 PWM PST Value Pack (5 шт)', desc: 'Тихие статические вентиляторы · -4°C', price: 3690, count: 4, rgb: false, color: 0x16181e, airflowBonus: 8, watts: 8 },
    { id: 'silentwings-4', name: 'be quiet! Silent Wings 4 120mm (4 шт)', desc: 'Сверхтихие 120мм вентиляторы · -6°C', price: 9990, count: 4, rgb: false, color: 0x14151a, airflowBonus: 12, watts: 8 },
    { id: 'lianli-sl-inf', name: 'Lian Li UNI FAN SL-Infinity 120 (4 шт)', desc: 'Зеркальные ARGB-кольца + синхронизация · -6°C', price: 14990, count: 4, rgb: true, color: 0x1a1d26, airflowBonus: 13, watts: 14 },
    { id: 'noctua-chromax', name: 'Noctua NF-A12x25 PWM chromax (4 шт)', desc: 'Эталон тишины и воздушного потока · -7°C', price: 12990, count: 4, rgb: false, color: 0x201d1a, airflowBonus: 14, watts: 8 },
    { id: 'corsair-qx-white', name: 'Corsair iCUE LINK QX120 RGB White (4 шт)', desc: 'Белые премиум RGB-вентиляторы · -8°C', price: 18990, count: 4, rgb: true, color: 0xe6ebf2, airflowBonus: 16, watts: 16 },
    { id: 'phanteks-t30', name: 'Phanteks T30-120 Triple+1 Pack', desc: 'Толстые 30мм промышленные вентиляторы · -9°C', price: 13990, count: 4, rgb: false, color: 0x262930, airflowBonus: 18, watts: 10 },
  ],

  cables: [
    { id: 'stock-cables', name: 'Комплектные кабели блока питания', desc: 'Заводские чёрные кабели из коробки БП', price: 0, color: 0x14161c, rgb: false, watts: 0 },
    { id: 'cablemod-carbon', name: 'CableMod Pro ModMesh Carbon', desc: 'Тёмно-графитовая оплётка с гребнями', price: 4990, color: 0x2a2e38, rgb: false, watts: 0 },
    { id: 'cablemod-white', name: 'CableMod Pro ModMesh White', desc: 'Белая индивидуальная тканевая оплётка', price: 4990, color: 0xebeef5, rgb: false, watts: 0 },
    { id: 'cablemod-crimson', name: 'CableMod Pro ModMesh Blood Red', desc: 'Красная индивидуальная оплётка', price: 4990, color: 0xe11d48, rgb: false, watts: 0 },
    { id: 'cablemod-gold', name: 'CableMod Pro ModMesh Gold/Black', desc: 'Чёрно-золотая оплётка с алюминиевыми гребнями', price: 6990, color: 0xd4b47c, rgb: false, watts: 0 },
    { id: 'corsair-sleeved', name: 'Corsair Premium Sleeved Pro Kit', desc: 'Фирменный комплект плетёных кабелей Type-4', price: 7990, color: 0x38bdf8, rgb: false, watts: 0 },
    { id: 'strimer-rgb', name: 'Lian Li Strimer Plus V2 24-Pin + GPU', desc: 'Светящиеся ARGB-кабели питания в 3D!', price: 11990, color: 0xd97757, rgb: true, watts: 6 },
  ],

  monitor: [
    { id: 'aoc-24', name: 'AOC 24B2XH 23.8" IPS 75Hz', desc: '23.8" Full HD IPS · 75 Гц · 1920×1080', price: 10990, width: 0.72, height: 0.38, curved: false, bonus: 1.0, frameColor: 0x181a20 },
    { id: 'msi-24-144', name: 'MSI Optix G241 24" IPS 144Hz', desc: '23.8" Full HD IPS · 144 Гц · 1 мс', price: 16990, width: 0.75, height: 0.39, curved: false, bonus: 1.08, frameColor: 0x14161c },
    { id: 'aoc-24g2sp', name: 'AOC 24G2SP 23.8" IPS 165Hz', desc: '23.8" Full HD IPS · 165 Гц · 1 мс', price: 17990, width: 0.75, height: 0.39, curved: false, bonus: 1.10, frameColor: 0x16181e },
    { id: 'lg-27', name: 'LG UltraGear 27GP83B 27" 165Hz QHD', desc: '27" Nano IPS · 2560×1440 · 165 Гц', price: 29990, width: 0.86, height: 0.42, curved: false, bonus: 1.15, frameColor: 0x14161c },
    { id: 'giga-m27q', name: 'Gigabyte M27Q 27" 170Hz QHD', desc: '27" SS IPS · 2560×1440 · 170 Гц · KVM', price: 31990, width: 0.86, height: 0.42, curved: false, bonus: 1.18, frameColor: 0x15171c },
    { id: 'tuf-27-240', name: 'ASUS TUF Gaming VG27AQML1A 27" 240Hz', desc: '27" Fast IPS · 2560×1440 · 240 Гц', price: 42990, width: 0.88, height: 0.43, curved: false, bonus: 1.22, frameColor: 0x16181e },
    { id: 'zowie-360', name: 'BenQ ZOWIE XL2566K 360Hz', desc: '24.5" 360 Гц DyAc+ · Стандарт турниров CS2 · +28%', price: 69900, width: 0.78, height: 0.40, curved: false, bonus: 1.28, frameColor: 0x14151a },
    { id: 'sony-m9', name: 'Sony INZONE M9 27" 4K 144Hz', desc: '27" 4K HDR600 · Стиль PlayStation · +32%', price: 79900, width: 0.88, height: 0.43, curved: false, bonus: 1.32, frameColor: 0xe8ebf0 },
    { id: 'aw-34-oled', name: 'Alienware AW3423DWF 34" QD-OLED', desc: '34" Изогнутый QD-OLED · +34% к доходу', price: 89900, width: 1.04, height: 0.41, curved: true, bonus: 1.34, frameColor: 0x1a1d24 },
    { id: 'odyssey-g8', name: 'Samsung Odyssey OLED G8 34"', desc: '34" Тонкий серебристый изогнутый OLED · +36%', price: 96900, width: 1.04, height: 0.41, curved: true, bonus: 1.36, frameColor: 0xcbd5e1 },
    { id: 'rog-540', name: 'ASUS ROG Swift Pro PG248QP 540Hz', desc: '24" 540 Гц · Самый быстрый монитор мира · +40%', price: 99900, width: 0.78, height: 0.40, curved: false, bonus: 1.40, frameColor: 0x12141a },
    { id: 'lg-c4-42', name: 'LG OLED C4 42" 4K 144Hz', desc: '42" Огромный 4K OLED экран · +44% к доходу', price: 109000, width: 1.08, height: 0.50, curved: false, bonus: 1.44, frameColor: 0x111216 },
    { id: 'msi-321urx', name: 'MSI MPG 321URX 32" 4K 240Hz OLED', desc: '32" QD-OLED · 4K 240 Гц · 0.03 мс', price: 114990, width: 1.00, height: 0.45, curved: false, bonus: 1.48, frameColor: 0x13151b },
    { id: 'rog-32-oled', name: 'ASUS ROG Swift 32" 4K 240Hz OLED', desc: '32" 4K 240 Гц OLED · +50% к доходу', price: 119000, width: 1.00, height: 0.45, curved: false, bonus: 1.50, frameColor: 0x121318 },
    { id: 'odyssey-g9', name: 'Samsung Odyssey OLED G9 49"', desc: '49" Изогнутый Super Ultrawide · +65% к доходу', price: 169000, width: 1.24, height: 0.39, curved: true, bonus: 1.65, frameColor: 0xcbd5e1 },
    { id: 'odyssey-57', name: 'Samsung Odyssey Neo G9 57" 8K', desc: '57" Dual-4K Изогнутый монстр · +85% к доходу', price: 249000, width: 1.34, height: 0.43, curved: true, bonus: 1.85, frameColor: 0x181b22 },
    { id: 'apple-xdr', name: 'Apple Pro Display XDR 32" 6K', desc: '32" Retina 6K · Референсный студийный монитор · +100%', price: 499000, width: 1.12, height: 0.48, curved: false, bonus: 2.0, frameColor: 0xdce2ea },
  ],

  keyboard: [
    { id: 'office-kb', name: 'Logitech K120 Мембранная', desc: 'Базовая офисная клавиатура 100%', price: 1200, width: 0.44, bodyColor: 0x181a20, keyColor: 0x22252e, accentKey: 0x22252e, rgb: false, bonus: 1.0 },
    { id: 'redragon-60', name: 'Redragon Fizz K617 60%', desc: 'Компактная 60% механика · +5% к доходу в играх', price: 3500, width: 0.31, bodyColor: 0xe6eaf0, keyColor: 0xd0d6e0, accentKey: 0x64748b, rgb: true, bonus: 1.05 },
    { id: 'hyperx-alloy', name: 'HyperX Alloy Origins Core', desc: 'TKL алюминиевый корпус · +10% к доходу', price: 9900, width: 0.37, bodyColor: 0x14161b, keyColor: 0x242832, accentKey: 0xe11d48, rgb: true, bonus: 1.10 },
    { id: 'ajazz-ak820', name: 'Ajazz AK820 Pro 75% TFT', desc: '75% Gasket Mount · Экранчик + роллер · +12%', price: 7490, width: 0.35, bodyColor: 0x1c1f28, keyColor: 0x2a2f3d, accentKey: 0xd97757, rgb: true, bonus: 1.12 },
    { id: 'darkproject-87', name: 'Dark Project KD87A White', desc: 'Смазанные свитчи + шумоизоляция · +14%', price: 11900, width: 0.37, bodyColor: 0xebeef5, keyColor: 0xdbe2ec, accentKey: 0x38bdf8, rgb: true, bonus: 1.14 },
    { id: 'nuphy-air75', name: 'NuPhy Air75 V2 Low-Profile', desc: 'Ультратонкая беспроводная механика · +16%', price: 14900, width: 0.35, bodyColor: 0xe2e8f0, keyColor: 0xcbd5e1, accentKey: 0x10b981, rgb: true, bonus: 1.16 },
    { id: 'ducky-one3', name: 'Ducky One 3 SF Classic', desc: '65% PBT-кейкапы · Неубиваемая классика · +17%', price: 15900, width: 0.33, bodyColor: 0x161820, keyColor: 0x262b36, accentKey: 0xf59e0b, rgb: true, bonus: 1.17 },
    { id: 'gpro-tkl', name: 'Logitech G Pro X TKL', desc: 'Беспроводная киберспорт-механика · +19%', price: 18900, width: 0.37, bodyColor: 0x161820, keyColor: 0x252a36, accentKey: 0x38bdf8, rgb: true, bonus: 1.19 },
    { id: 'gpro-x60', name: 'Logitech G Pro X 60 Lightspeed', desc: '60% беспроводная оптическая механика · +21%', price: 19990, width: 0.31, bodyColor: 0x14161c, keyColor: 0x222632, accentKey: 0x38bdf8, rgb: true, bonus: 1.21 },
    { id: 'keychron-q1', name: 'Keychron Q1 Pro CNC Aluminum', desc: 'Фрезерованный алюминий + крутилка · +23%', price: 21900, width: 0.35, bodyColor: 0x262a34, keyColor: 0x1c1f26, accentKey: 0xd97757, rgb: true, bonus: 1.23 },
    { id: 'corsair-k70max', name: 'Corsair K70 MAX RGB Magnetic', desc: 'Магнитные свитчи MGX · Полноразмерная · +25%', price: 23900, width: 0.44, bodyColor: 0x13151b, keyColor: 0x20242e, accentKey: 0xf59e0b, rgb: true, bonus: 1.25 },
    { id: 'blackwidow-v4', name: 'Razer BlackWidow V4 Pro', desc: 'Полноразмерная механика · Command Dial + RGB · +27%', price: 24490, width: 0.44, bodyColor: 0x111318, keyColor: 0x1d2028, accentKey: 0x10b981, rgb: true, bonus: 1.27 },
    { id: 'huntsman-v3', name: 'Razer Huntsman V3 Pro', desc: 'Аналоговые оптические свитчи · +28%', price: 24900, width: 0.43, bodyColor: 0x111318, keyColor: 0x1f222a, accentKey: 0x10b981, rgb: true, bonus: 1.28 },
    { id: 'g915x', name: 'Logitech G915 X LIGHTSPEED', desc: 'Ультратонкий алюминий + беспроводная · +29%', price: 25900, width: 0.44, bodyColor: 0x161820, keyColor: 0x222632, accentKey: 0x38bdf8, rgb: true, bonus: 1.29 },
    { id: 'apex-pro', name: 'SteelSeries Apex Pro TKL', desc: 'OmniPoint 2.0 + OLED экран · +32%', price: 26900, width: 0.37, bodyColor: 0x14161c, keyColor: 0x222632, accentKey: 0xf59e0b, rgb: true, bonus: 1.32 },
    { id: 'wooting-60he', name: 'Wooting 60HE+ Rapid Trigger', desc: 'Король CS2 и Valorant · Магнитные свитчи · +42%', price: 29900, width: 0.31, bodyColor: 0x12141a, keyColor: 0x1e212a, accentKey: 0xf59e0b, rgb: true, bonus: 1.42 },
    { id: 'rog-azoth-ext', name: 'ASUS ROG Azoth Extreme', desc: 'CNC алюминий + карбоновая пластина + OLED экран · +55%', price: 54900, width: 0.35, bodyColor: 0x101217, keyColor: 0x1d2028, accentKey: 0xd97757, rgb: true, bonus: 1.55 },
  ],

  mouse: [
    { id: 'office-mouse', name: 'Logitech B100 Офисная', desc: 'Базовая проводная мышка 800 DPI', price: 800, color: 0x1d2028, accent: 0x2a2e38, rgb: false, holes: false, bonus: 1.0 },
    { id: 'g102', name: 'Logitech G102 Lightsync', desc: '8000 DPI · Классика старта · +6% в Аиме', price: 2900, color: 0x181a22, accent: 0x38bdf8, rgb: true, holes: false, bonus: 1.06 },
    { id: 'deathadder', name: 'Razer DeathAdder Essential', desc: 'Эргономичная форма · +9% в Аиме', price: 3200, color: 0x14161b, accent: 0x10b981, rgb: true, holes: false, bonus: 1.09 },
    { id: 'g305', name: 'Logitech G305 Lightspeed', desc: 'Беспроводная · Сенсор HERO 12K · +11%', price: 4990, color: 0x161820, accent: 0x38bdf8, rgb: false, holes: false, bonus: 1.11 },
    { id: 'orochi-v2', name: 'Razer Orochi V2 White', desc: '60г ультракомпактная беспроводная · +13%', price: 6490, color: 0xeef2f7, accent: 0x10b981, rgb: false, holes: false, bonus: 1.13 },
    { id: 'lamzu-atlantis', name: 'Lamzu Atlantis Mini 4K White', desc: '49г ультралёгкая беспроводная · +15%', price: 9900, color: 0xeef2f7, accent: 0x38bdf8, rgb: false, holes: false, bonus: 1.15 },
    { id: 'vgn-f1', name: 'VGN Dragonfly F1 Pro Max', desc: '55г · PAW3395 · 4K беспроводная · +17%', price: 7990, color: 0x181a22, accent: 0xd97757, rgb: false, holes: false, bonus: 1.17 },
    { id: 'pulsar-x2', name: 'Pulsar X2V2 Wireless', desc: '52г · Оптические клики · +18%', price: 11500, color: 0x16181f, accent: 0xd97757, rgb: false, holes: false, bonus: 1.18 },
    { id: 'aerox-5', name: 'SteelSeries Aerox 5 Wireless', desc: 'Сотовый корпус с яркой RGB-подсветкой · +20%', price: 13900, color: 0x15171d, accent: 0xf59e0b, rgb: true, holes: true, bonus: 1.20 },
    { id: 'g502-x-plus', name: 'Logitech G502 X Plus RGB', desc: 'Легендарная эргономика + LIGHTFORCE · +22%', price: 15900, color: 0x161820, accent: 0x38bdf8, rgb: true, holes: false, bonus: 1.22 },
    { id: 'basilisk-v3', name: 'Razer Basilisk V3 Pro', desc: 'Умное колёсико HyperScroll + 13 зон RGB · +24%', price: 16500, color: 0x13151a, accent: 0x10b981, rgb: true, holes: false, bonus: 1.24 },
    { id: 'zowie-ec2', name: 'Zowie EC2-CW Esports', desc: 'Выбор про-игроков CS2 · +26%', price: 16900, color: 0x121419, accent: 0xe11d48, rgb: false, holes: false, bonus: 1.26 },
    { id: 'wlmouse-beast', name: 'WLmouse Beast X Magnesium', desc: '39г магниевый сплав с вырезами · 4K · +32%', price: 17900, color: 0xd97757, accent: 0x14161b, rgb: true, holes: true, bonus: 1.32 },
    { id: 'viper-v3', name: 'Razer Viper V3 Pro 8K', desc: '54г · 8000 Гц опрос · Сенсор Focus Pro · +34%', price: 18900, color: 0xf1f5f9, accent: 0x10b981, rgb: false, holes: false, bonus: 1.34 },
    { id: 'dav3-pro', name: 'Razer DeathAdder V3 Pro Faker', desc: '63г · Выбор чемпионов мира · +35%', price: 18500, color: 0xe11d48, accent: 0x14161b, rgb: false, holes: false, bonus: 1.35 },
    { id: 'superlight-2', name: 'Logitech G Pro X Superlight 2', desc: '60г · Легенда мирового киберспорта · +36%', price: 19900, color: 0x14161c, accent: 0x38bdf8, rgb: false, holes: false, bonus: 1.36 },
    { id: 'finalmouse-ulx', name: 'Finalmouse UltralightX Carbon', desc: '29г карбоновый монокок · Топ мира · +50%', price: 34990, color: 0x111216, accent: 0xd97757, rgb: true, holes: true, bonus: 1.50 },
  ],

  mousepad: [
    { id: 'a4tech-x7', name: 'A4Tech X7-200MP', desc: '250×200мм · Классический тканевый коврик', price: 490, width: 0.72, depth: 0.36, color: 0x12141a, rgb: false, glass: false, bonus: 1.0 },
    { id: 'defender-xxl', name: 'Defender Black XXL', desc: '900×400мм · Большой чёрный игровой ковёр', price: 890, width: 1.08, depth: 0.44, color: 0x0e1015, rgb: false, glass: false, bonus: 1.03 },
    { id: 'gigantus-v2', name: 'Razer Gigantus V2 Large', desc: '450×400мм · Текстурированная микроткань · +5%', price: 1990, width: 0.96, depth: 0.44, color: 0x101412, rgb: false, glass: false, bonus: 1.05 },
    { id: 'qck-large', name: 'SteelSeries QcK Large', desc: '450×400мм · Легенда киберспорта · +6%', price: 2490, width: 0.96, depth: 0.44, color: 0x101218, rgb: false, glass: false, bonus: 1.06 },
    { id: 'hyperx-fury-xl', name: 'HyperX Fury S Pro XL', desc: '900×420мм · Прошитые края · +8%', price: 2990, width: 1.14, depth: 0.46, color: 0x14161d, rgb: false, glass: false, bonus: 1.08 },
    { id: 'logitech-g640', name: 'Logitech G640 Large', desc: '460×400мм · Киберспортивная классика · +9%', price: 3490, width: 0.98, depth: 0.44, color: 0x131720, rgb: false, glass: false, bonus: 1.09 },
    { id: 'logitech-g840', name: 'Logitech G840 XL', desc: '900×400мм · Скоростное покрытие · +10%', price: 4990, width: 1.16, depth: 0.46, color: 0x151822, rgb: false, glass: false, bonus: 1.10 },
    { id: 'razer-goliathus-rgb', name: 'Razer Goliathus Extended Chroma', desc: '920×294мм · RGB-подсветка по периметру · +14%', price: 6990, width: 1.18, depth: 0.45, color: 0x111318, rgb: true, glass: false, bonus: 1.14 },
    { id: 'qck-prism-xl', name: 'SteelSeries QcK Prism Cloth XL', desc: '900×300мм · Двухзонная RGB-лента · +16%', price: 7490, width: 1.18, depth: 0.46, color: 0x0f1116, rgb: true, glass: false, bonus: 1.16 },
    { id: 'lgg-saturn-pro', name: 'LGG Saturn Pro XL Soft', desc: '490×420мм · Про-ковёр на базе Poron · +18%', price: 7990, width: 1.10, depth: 0.46, color: 0x14151a, rgb: false, glass: false, bonus: 1.18 },
    { id: 'artisan-zero', name: 'Artisan Ninja FX Zero Soft XL', desc: '490×420мм · Японский эталон контроля · +20%', price: 8990, width: 1.12, depth: 0.46, color: 0x131418, rgb: false, glass: false, bonus: 1.20 },
    { id: 'artisan-hien-red', name: 'Artisan Ninja FX Hien XL Wine Red', desc: '490×420мм · Бордовый японский жаккард · +22%', price: 9490, width: 1.12, depth: 0.46, color: 0x4c121e, rgb: false, glass: false, bonus: 1.22 },
    { id: 'wallhack-sp004', name: 'Wallhack SP-004 Glass Skypad White', desc: '490×430мм · Белое закалённое стекло · +28%', price: 13990, width: 1.14, depth: 0.46, color: 0xe6eaf0, rgb: false, glass: true, bonus: 1.28 },
  ],
};

export const STARTER_BUILD = {
  case: 'matrexx-30',
  mobo: 'msi-b760m',
  cpu: 'i3-12100f',
  cooler: 'box-cooler',
  gpu: 'gtx-1050ti',
  ram: 'crucial-16',
  ssd: 'a400-256',
  psu: 'pf-450',
  fans: 'stock-fans',
  cables: 'stock-cables',
  monitor: 'aoc-24',
  keyboard: 'office-kb',
  mouse: 'office-mouse',
  mousepad: 'a4tech-x7',
};

export const RGB_THEMES = {
  gold: { name: 'Титан Медь', primary: 0xd97757, secondary: 0xf4a261, css: '#d97757' },
  white: { name: 'Платина', primary: 0xe2e8f0, secondary: 0x94a3b8, css: '#e2e8f0' },
  cyber: { name: 'Кобальт', primary: 0x38bdf8, secondary: 0x6366f1, css: '#38bdf8' },
  crimson: { name: 'Кармин', primary: 0xe11d48, secondary: 0xf43f5e, css: '#e11d48' },
  emerald: { name: 'Нефрит', primary: 0x10b981, secondary: 0x14b8a6, css: '#10b981' },
  off: { name: 'Выкл', primary: 0x000000, secondary: 0x000000, css: '#4b5563' },
};

export function getPart(cat, id) {
  return PARTS[cat].find((p) => p.id === id) || PARTS[cat][0];
}

export function evaluateBuild(build, ocLevel = 0) {
  const c = getPart('case', build.case);
  const mobo = getPart('mobo', build.mobo);
  const cpu = getPart('cpu', build.cpu);
  const cooler = getPart('cooler', build.cooler);
  const gpu = getPart('gpu', build.gpu);
  const ram = getPart('ram', build.ram);
  const ssd = getPart('ssd', build.ssd);
  const psu = getPart('psu', build.psu);
  const fans = getPart('fans', build.fans);
  const cables = getPart('cables', build.cables);
  const monitor = getPart('monitor', build.monitor);
  const keyboard = getPart('keyboard', build.keyboard);
  const mouse = getPart('mouse', build.mouse);
  const mousepad = getPart('mousepad', build.mousepad);

  const ocBoost = 1 + (ocLevel / 100);
  const ocHeat = ocLevel * 0.65;
  const ocWatts = Math.round((cpu.watts + gpu.watts) * (ocLevel / 100) * 1.15);

  const totalPrice = c.price + mobo.price + cpu.price + cooler.price + gpu.price + ram.price + ssd.price + psu.price + fans.price + cables.price + monitor.price + keyboard.price + mouse.price + mousepad.price;
  const totalWatts = c.watts + mobo.watts + cpu.watts + cooler.watts + gpu.watts + ram.watts + ssd.watts + fans.watts + cables.watts + ocWatts;
  const recommendedPsu = Math.ceil((totalWatts * 1.2) / 50) * 50;

  const issues = [];
  if (cpu.socket !== mobo.socket) {
    issues.push({ severity: 'error', title: `Несовместимый сокет: ${cpu.socket} ≠ ${mobo.socket}`, fixAction: 'fix-socket' });
  }
  if (psu.capacity < totalWatts + 40) {
    issues.push({ severity: 'error', title: `Слабый БП (${psu.capacity} Вт при нагрузке ${totalWatts} Вт)`, fixAction: 'fix-psu' });
  } else if (psu.capacity < recommendedPsu) {
    issues.push({ severity: 'warn', title: `Малый запас БП (${psu.capacity} Вт, лучше ${recommendedPsu} Вт)`, fixAction: 'fix-psu' });
  }

  const effAirflow = c.airflow + fans.airflowBonus;
  const idleCpuTemp = Math.max(24, Math.round(cpu.baseTemp - (cooler.coolingPower - 70) * 0.25 - (effAirflow - 85) * 0.22 + ocHeat * 0.25));
  const loadCpuTemp = Math.min(104, Math.round(idleCpuTemp + (cpu.watts / Math.max(40, cooler.coolingPower)) * 21 + ocHeat));
  const idleGpuTemp = Math.max(26, Math.round(gpu.baseTemp - (effAirflow - 85) * 0.25 + ocHeat * 0.2));
  const loadGpuTemp = Math.min(98, Math.round(idleGpuTemp + (gpu.watts / 500) * 33 + ocHeat * 0.85));
  const thermalThrottle = loadCpuTemp >= 94 ? 0.76 : loadCpuTemp >= 87 ? 0.89 : 1.0;

  if (loadCpuTemp >= 88) {
    issues.push({ severity: 'warn', title: `Перегрев CPU (${loadCpuTemp}°C) — улучшите кулер или снизьте разгон!`, fixAction: 'fix-cooler' });
  }

  const gpuFactor = (gpu.score / 100) * ocBoost;
  const cpuFactor = (cpu.score / 100) * ocBoost;
  const ramFactor = 0.88 + (ram.score / 100) * 0.12;
  const combined = (gpuFactor * 0.72 + cpuFactor * 0.28) * ramFactor * thermalThrottle;

  const games = [
    { name: 'Cyberpunk 2077 (RT Ultra)', fps: Math.max(10, Math.round(105 * gpuFactor * (0.85 + 0.15 * cpuFactor) * ramFactor * thermalThrottle)) },
    { name: 'Counter-Strike 2 (High)', fps: Math.max(28, Math.round(460 * (0.45 * gpuFactor + 0.55 * cpuFactor) * ramFactor * thermalThrottle)) },
    { name: 'Red Dead Redemption 2', fps: Math.max(12, Math.round(100 * gpuFactor * (0.9 + 0.1 * cpuFactor) * thermalThrottle)) },
    { name: 'GTA V / Enhanced RT', fps: Math.max(18, Math.round(135 * combined)) },
    { name: 'Minecraft RTX Shaders', fps: Math.max(12, Math.round(120 * gpuFactor * (0.88 + 0.12 * cpuFactor) * thermalThrottle)) },
  ];

  const peripheralMult = monitor.bonus * keyboard.bonus * mouse.bonus * mousepad.bonus;
  const hashRate = Math.round((gpu.hashRate + cpu.multiScore * 0.32) * ocBoost * thermalThrottle);
  const miningPerSec = Math.max(120, Math.round(hashRate * 58));
  const gameClickReward = Math.max(180, Math.round(games[1].fps * 11 * peripheralMult));
  const streamReward = Math.max(1800, Math.round(combined * 18500 * peripheralMult));

  const benchScore = !issues.some((i) => i.severity === 'error')
    ? Math.round((gpu.score * 160 + cpu.score * 80 + cpu.multiScore * 40 + ram.score * 20) * ocBoost * thermalThrottle)
    : 0;
  const tier = benchScore >= 36000 ? 'MONOLITH S++' : benchScore >= 28000 ? 'APEX S+' : benchScore >= 21000 ? 'TITANIUM S' : benchScore >= 14500 ? 'PRO A' : benchScore >= 9000 ? 'STUDIO B' : 'BASE C';

  return {
    parts: { case: c, mobo, cpu, cooler, gpu, ram, ssd, psu, fans, cables, monitor, keyboard, mouse, mousepad },
    totalPrice,
    totalWatts,
    recommendedPsu,
    issues,
    canBoot: !issues.some((i) => i.severity === 'error'),
    games,
    temps: { idleCpuTemp, loadCpuTemp, idleGpuTemp, loadGpuTemp, thermalThrottle },
    hashRate,
    miningPerSec,
    gameClickReward,
    streamReward,
    peripheralMult,
    benchScore,
    tier,
  };
}
