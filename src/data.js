// Контакты, порядок проектов и превью. Тексты проектов на трёх языках лежат в i18n.js.

export const contacts = [
  { key: 'telegram', label: 'Telegram', value: '@Sardor_aminov777', href: 'https://t.me/Sardor_aminov777' },
  { key: 'phone', label: 'Phone', value: '+998 99 703 88 08', href: 'tel:+998997038808' },
  { key: 'email', label: 'Email', value: 's6sarik@gmail.com', href: 'mailto:s6sarik@gmail.com' },
  { key: 'github', label: 'GitHub', value: 'SardorTheBest', href: 'https://github.com/SardorTheBest' },
]

// Порядок в карусели: сначала проекты с живыми превью.
export const projectIds = ['yashna', 'solar', 'unix', 'sorovnoma', 'greenova', 'kelajak', 'nova']

// Скриншоты лежат в src/previews/ и вшиваются в сайт при сборке (работают без интернета и без сторонних хостов).
const imgs = import.meta.glob('./previews/*.jpg', { eager: true, query: '?url', import: 'default' })
export const shot = (key) => imgs[`./previews/${key}.jpg`]

export const CAPTURED = '2026-12-02' // дата, когда сняты скриншоты

// views: набор кадров на устройство. scroll: длинная страница, которую можно листать внутри окна.
export const media = {
  yashna: {
    url: 'https://yashna-uz.vercel.app/',
    views: [{ device: 'phone', shots: [
      { k: 'yashna-1', label: { ru: 'Сегодня', uz: 'Bugun', en: 'Today' } },
      { k: 'yashna-2', label: { ru: 'Карта', uz: 'Xarita', en: 'Map' } },
      { k: 'yashna-3', label: { ru: 'Хашар', uz: 'Hashar', en: 'Hashar' } },
    ] }],
  },
  solar: {
    url: 'https://solar-system-edu.netlify.app/',
    views: [
      { device: 'desktop', shots: [
        { k: 'solar-1', label: { ru: 'Обзор', uz: "Umumiy ko'rinish", en: 'Overview' } },
        { k: 'solar-2', label: { ru: 'Земля', uz: 'Yer', en: 'Earth' } },
        { k: 'solar-3', label: { ru: 'Сатурн', uz: 'Saturn', en: 'Saturn' } },
      ] },
      { device: 'phone', shots: [{ k: 'solar-m', label: { ru: 'На телефоне', uz: 'Telefonda', en: 'On a phone' } }] },
    ],
  },
  unix: {
    url: 'https://unix-watch.vercel.app/',
    views: [
      { device: 'desktop', shots: [{ k: 'unix-d', scroll: true, label: { ru: 'Вся страница', uz: 'Butun sahifa', en: 'Full page' } }] },
      { device: 'phone', shots: [{ k: 'unix-m', scroll: true, label: { ru: 'Вся страница', uz: 'Butun sahifa', en: 'Full page' } }] },
    ],
  },
  sorovnoma: {
    url: 'https://sorovnoma-30-maktab.vercel.app/',
    views: [
      { device: 'desktop', shots: [{ k: 'sorovnoma-d', label: { ru: 'Первый экран', uz: 'Birinchi ekran', en: 'First screen' } }] },
      { device: 'phone', shots: [{ k: 'sorovnoma-m', label: { ru: 'Первый экран', uz: 'Birinchi ekran', en: 'First screen' } }] },
    ],
  },
}
