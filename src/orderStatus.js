// Захиалгын төлөв, хүргэлтийн хугацаа, хаягийн туслах функцууд.
// Бодит хүргэлтийн систем байхгүй тул төлөвийг баталгаажуулсан цагаас
// хойш өнгөрсөн минутаар тооцно. Нэрсийг i18n.js-ийн status.* түлхүүрээс авна.

export const DELIVERY_MINUTES = 30;

export const STATUS_STEPS = [
  { key: 'confirmed', icon: '✅', fromMinute: 0 },
  { key: 'preparing', icon: '👨‍🍳', fromMinute: 2 },
  { key: 'on_the_way', icon: '🛵', fromMinute: 15 },
  { key: 'delivered', icon: '🎉', fromMinute: DELIVERY_MINUTES },
];

// Дүүргийн утга Монголоор хадгалагдана, англи нэр нь зөвхөн харуулахад
const DISTRICT_EN = {
  Баянгол: 'Bayangol',
  Баянзүрх: 'Bayanzurkh',
  Сонгинохайрхан: 'Songinokhairkhan',
  Сүхбаатар: 'Sukhbaatar',
  'Хан-Уул': 'Khan-Uul',
  Чингэлтэй: 'Chingeltei',
  Налайх: 'Nalaikh',
  Багануур: 'Baganuur',
  Багахангай: 'Bagakhangai',
};

export const DISTRICTS = Object.keys(DISTRICT_EN);

export const districtLabel = (district, lang) =>
  lang === 'en' ? DISTRICT_EN[district] || district : district;

export const PAYMENT_METHODS = ['cash', 'card'];

const orderTime = (order) => new Date(order?.createdAt).getTime();

// Одоогийн төлөвийн индекс (STATUS_STEPS дотор)
export const getStatusIndex = (order, now = Date.now()) => {
  const start = orderTime(order);
  if (Number.isNaN(start)) return STATUS_STEPS.length - 1;
  const minutes = (now - start) / 60000;
  let index = 0;
  STATUS_STEPS.forEach((step, i) => {
    if (minutes >= step.fromMinute) index = i;
  });
  return index;
};

export const getDeliveryTime = (order) => {
  const start = orderTime(order);
  return Number.isNaN(start) ? null : new Date(start + DELIVERY_MINUTES * 60000);
};

// Огноо, цагийг браузерын хэлний тохиргооноос хамаарахгүй тогтсон хэлбэрээр харуулна.
//   mn: "2026.12.24 14:20"      en: "Dec 24, 2026, 2:20 PM"
const pad = (n) => String(n).padStart(2, '0');
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toDate = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  return value == null || Number.isNaN(date.getTime()) ? null : date;
};

export const formatClock = (value, lang = 'mn') => {
  const date = toDate(value);
  if (!date) return '';
  if (lang === 'en') {
    const hours = date.getHours() % 12 || 12;
    return `${hours}:${pad(date.getMinutes())} ${date.getHours() < 12 ? 'AM' : 'PM'}`;
  }
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const formatDateTime = (value, lang = 'mn') => {
  const date = toDate(value);
  if (!date) return '';
  if (lang === 'en') {
    return `${MONTHS_EN[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}, ${formatClock(date, 'en')}`;
  }
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${formatClock(date, 'mn')}`;
};

export const formatAddress = (customer, lang = 'mn') => {
  if (!customer) return '';
  if (lang === 'en') {
    return `${customer.address}, Khoroo ${customer.khoroo}, ${districtLabel(customer.district, 'en')} District`;
  }
  return `${customer.district} дүүрэг, ${customer.khoroo}-р хороо, ${customer.address}`;
};
