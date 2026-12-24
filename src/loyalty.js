// Урамшууллын оноо ба Шинэ жилийн сугалааны логик.
// Бүх өгөгдөл браузерын localStorage-д хадгалагдана.

export const MIN_PURCHASE = 10000; // Оноо авах доод дүн (₮)
export const POINTS_PER_ORDER = 10; // 10,000₮-өөс дээш захиалга бүрт 10 оноо
export const TICKET_COST = 10; // 1 сугалаа = 10 оноо

const ACCOUNTS_KEY = 'burgerAccounts';
const CURRENT_KEY = 'burgerCurrentPhone';

// Оноо нь захиалгын төгрөгөөрх дүнгээр бодогдох тул аль хэлээр захиалсан ч ижил гарна.
// Англи хэл дээр босгыг (MIN_PURCHASE) доллар руу хөрвүүлж харуулна.
export const calcPoints = (totalPrice) =>
  Number(totalPrice || 0) >= MIN_PURCHASE ? POINTS_PER_ORDER : 0;

const loadAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
};

const saveAccounts = (accounts) => {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const getAccount = (phone) => (phone ? loadAccounts()[phone] || null : null);

export const getCurrentPhone = () => localStorage.getItem(CURRENT_KEY);

export const setCurrentPhone = (phone) => {
  if (phone) localStorage.setItem(CURRENT_KEY, phone);
  else localStorage.removeItem(CURRENT_KEY);
};

// Баталгаажсан захиалгын оноог захиалагчийн бүртгэлд нэмнэ.
// Бүртгэл байхгүй бол шинээр үүсгэнэ. Нэг захиалгад нэг л удаа оноо өгнө.
export const awardPoints = (customer, order) => {
  const accounts = loadAccounts();
  const phone = customer.phone;
  const account = accounts[phone] || {
    phone,
    name: customer.name,
    points: 0,
    createdAt: new Date().toISOString(),
    history: [],
    tickets: [],
  };

  if (account.history.some((entry) => entry.orderId === order.id)) return account;

  const points = calcPoints(order.totalPrice);
  account.name = customer.name;
  account.points += points;
  account.history = [
    { type: 'earn', orderId: order.id, points, at: order.createdAt },
    ...account.history,
  ];
  accounts[phone] = account;
  saveAccounts(accounts);
  return account;
};

const allTicketNumbers = (accounts) =>
  new Set(Object.values(accounts).flatMap((account) => account.tickets.map((t) => t.number)));

const newTicketNumber = (taken) => {
  const year = new Date().getFullYear() + 1;
  let number;
  do {
    number = `NY${year}-${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`;
  } while (taken.has(number));
  return number;
};

// Оноогоор сугалаа авна. Амжилттай бол { account, tickets }, үгүй бол { error, cost }.
// error нь орчуулгын түлхүүр: account.errNotFound | account.errCount | account.errNotEnough
export const buyTickets = (phone, count = 1) => {
  const accounts = loadAccounts();
  const account = accounts[phone];
  if (!account) return { error: 'account.errNotFound' };
  if (!Number.isInteger(count) || count < 1) return { error: 'account.errCount' };

  const cost = count * TICKET_COST;
  if (account.points < cost) {
    return { error: 'account.errNotEnough', cost };
  }

  const taken = allTicketNumbers(accounts);
  const at = new Date().toISOString();
  const tickets = [];
  for (let i = 0; i < count; i += 1) {
    const number = newTicketNumber(taken);
    taken.add(number);
    tickets.push({ number, at });
  }

  account.points -= cost;
  account.tickets = [...tickets, ...account.tickets];
  account.history = [{ type: 'spend', points: -cost, tickets: count, at }, ...account.history];
  accounts[phone] = account;
  saveAccounts(accounts);
  return { account, tickets };
};

// ---------- Зөвхөн хөгжүүлэлтийн үед: туршилтын өгөгдөл устгах ----------
const TEST_LOCAL_KEYS = ['burgerOrders', ACCOUNTS_KEY, CURRENT_KEY];
const TEST_SESSION_KEYS = ['burgerPage', 'burgerIngredients', 'burgerTrackId'];

// Захиалга, бүртгэл, оноо, сугалааг устгана.
// Хүргэлтийн маягтад хадгалсан нэр, хаягийг (burgerCustomer) хадгалж үлдээнэ.
export const clearTestData = () => {
  TEST_LOCAL_KEYS.forEach((key) => localStorage.removeItem(key));
  TEST_SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
};
