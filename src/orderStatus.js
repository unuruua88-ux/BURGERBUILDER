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

export const formatClock = (date, locale = 'mn-MN') =>
  date ? date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : '';

export const formatDateTime = (value, locale = 'mn-MN') => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(locale);
};

export const formatAddress = (customer, lang = 'mn') => {
  if (!customer) return '';
  if (lang === 'en') {
    return `${customer.address}, Khoroo ${customer.khoroo}, ${districtLabel(customer.district, 'en')} District`;
  }
  return `${customer.district} дүүрэг, ${customer.khoroo}-р хороо, ${customer.address}`;
};
