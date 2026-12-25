import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { formatMoney } from './money';

// ---------- Толь бичиг ----------
// {name} хэлбэрийн хэсгийг t(key, { name }) дуудахад орлуулна.
const DICT = {
  mn: {
    'app.title': 'Бургер Бүтээгч',
    'nav.builder': 'Бүтээгч',
    'nav.orders': 'Захиалгууд',
    'nav.account': 'Миний бүртгэл',
    'lang.label': 'Хэл сонгох',

    'common.backToBuilder': 'Бургер бүтээгч рүү буцах',
    'common.noData': 'Мэдээлэл алга',
    'common.orderId': 'Захиалгын дугаар: {id}',
    'common.total': 'Нийт үнэ: {price}',

    'ing.meat': 'Мах',
    'ing.cheese': 'Бяслаг',
    'ing.salad': 'Салат',
    'ing.tomato': 'Улаан лооль',

    'builder.title': 'Өөрийн бургерээ бүтээгээрэй',
    'builder.subtitle': 'Дуртай орцоо сонгоод {minutes} минутад хүргүүлээрэй.',
    'burger.aria': 'Бургерийн дүрслэл',
    'burger.empty': 'Орц нэмнэ үү!',

    'controls.title': 'Бүтээх хяналт',
    'controls.add': 'Нэмэх',
    'controls.remove': 'Хасах',
    'controls.order': 'Захиалах — {price}',
    'controls.hint': 'Захиалахын тулд дор хаяж нэг орц нэмнэ үү.',

    'orders.title': 'Таны захиалгууд',
    'orders.count': 'Нийт захиалга: {count}',
    'orders.empty': 'Захиалга олдсонгүй.',
    'orders.date': 'Огноо: {date}',
    'orders.track': 'Хянах',
    'orders.loading': 'Захиалгуудыг ачаалж байна…',
    'orders.error': 'Захиалгуудыг Firebase-ээс уншиж чадсангүй. Дахин оролдоно уу.',
    'orders.fromCloud': '☁️ {email} бүртгэлийн захиалгууд (Firebase)',
    'orders.fromDevice': '📱 Энэ төхөөрөмж дээр өгсөн захиалгууд. Нэвтэрвэл бүх төхөөрөмж дээрх захиалгаа харна.',

    'status.confirmed': 'Баталгаажсан',
    'status.preparing': 'Бэлтгэж байна',
    'status.on_the_way': 'Хүргэлтэд гарсан',
    'status.delivered': 'Хүргэгдсэн',

    'payment.cash': 'Хүргэлтээр бэлнээр',
    'payment.card': 'Хүргэлтээр картаар',

    'checkout.title': 'Хүргэлтийн мэдээлэл',
    'checkout.contact': '👤 Холбоо барих',
    'checkout.name': 'Нэр *',
    'checkout.namePh': 'Жишээ: Болд',
    'checkout.phone': 'Утасны дугаар *',
    'checkout.address': '📍 Хүргэх хаяг',
    'checkout.district': 'Дүүрэг *',
    'checkout.choose': 'Сонгох',
    'checkout.khoroo': 'Хороо *',
    'checkout.street': 'Байр, орц, давхар, тоот *',
    'checkout.streetPh': 'Жишээ: 15-р байр, 2-р орц, 5 давхар, 48 тоот',
    'checkout.note': 'Нэмэлт тайлбар',
    'checkout.notePh': 'Жишээ: Орцны код 1234, хаалганы хонх ажиллахгүй',
    'checkout.payment': '💳 Төлбөрийн хэлбэр',
    'checkout.back': '← Бургераа засах',
    'checkout.confirm': 'Захиалгыг баталгаажуулах — {price}',
    'checkout.summary': 'Захиалгын хураангуй',
    'checkout.yourBurger': '🍔 Таны бургер',
    'checkout.total': 'Нийт',
    'checkout.pointsEarn': '🎁 Энэ захиалгаар +{points} оноо авна',
    'checkout.pointsNeed': '🎁 {amount} нэмбэл +{points} оноо авна',
    'checkout.eta': '🛵 Ойролцоогоор {minutes} минутад хүргэнэ',

    'err.name': 'Нэрээ оруулна уу.',
    'err.phone': 'Утасны дугаар 8 оронтой байх ёстой.',
    'err.district': 'Дүүргээ сонгоно уу.',
    'err.khoroo': 'Хорооны дугаараа оруулна уу.',
    'err.address': 'Байр, орц, давхар, тоотоо дэлгэрэнгүй бичнэ үү.',
    'err.payment': 'Төлбөрийн хэлбэрээ сонгоно уу.',

    'delivery.confirmed': 'Захиалга баталгаажлаа ✅',
    'delivery.delivered': 'Захиалга хүргэгдлээ 🎉',
    'delivery.progress': 'Захиалгын явц',
    'delivery.deliveredAt': 'Таны захиалга {time}-д хүргэгдсэн. Сайхан хооллоорой!',
    'delivery.eta': 'Хүргэлтийн тооцоолсон хугацаа: {time} (≈ {minutes} минут)',
    'delivery.pointsPre': '🎁 Энэ захиалгаар ',
    'delivery.pointsValue': '+{points} оноо',
    'delivery.pointsPost': ' цуглууллаа!',
    'delivery.toAccount': 'Миний оноо, сугалаа →',
    'delivery.info': 'Хүргэлтийн мэдээлэл',
    'delivery.recipient': 'Хүлээн авагч',
    'delivery.phone': 'Утас',
    'delivery.address': 'Хаяг',
    'delivery.note': 'Тайлбар',
    'delivery.payment': 'Төлбөр',
    'delivery.items': 'Захиалсан бүтээгдэхүүн',
    'delivery.allOrders': 'Бүх захиалга',
    'delivery.newBurger': 'Шинэ бургер бүтээх',

    'account.title': 'Миний бүртгэл',
    'account.hello': 'Сайн байна уу, {name}!',
    'account.logout': 'Гарах',
    'account.loginHint': 'Захиалга өгөхдөө ашигласан утасны дугаараа оруулж бүртгэлээ харна уу.',
    'account.phone': 'Утасны дугаар',
    'account.login': 'Нэвтрэх',
    'account.notFound':
      'Энэ дугаараар бүртгэл олдсонгүй. Эхний захиалгаа баталгаажуулахад автоматаар бүртгэгдэнэ.',
    'account.bannerTitle': 'Шинэ жилийн цэнгүүн — Супер шагналын сугалаа',
    'account.bannerText':
      '{min}-өөс дээш захиалга бүрээр {points} оноо цуглуулж, {cost} оноогоор 1 сугалаа аваарай. Сугалаа бүр Супер шагналын тохиролд оролцох эрх юм.',
    'account.myPoints': 'Миний оноо',
    'account.progress': 'Дараагийн сугалаа хүртэлх оноо',
    'account.canBuy': 'Та одоо {count} сугалаа авах боломжтой.',
    'account.needMore': 'Дараагийн сугалаа хүртэл {points} оноо дутуу байна.',
    'account.buyOne': '🎟️ 1 сугалаа авах — {cost} оноо',
    'account.buyAll': 'Бүх оноогоор {count} сугалаа авах',
    'account.bought': '🎉 {count} сугалаа авлаа! Та Супер шагналын тохиролд оролцох эрхтэй боллоо.',
    'account.errNotEnough': 'Оноо хүрэхгүй байна. {cost} оноо хэрэгтэй.',
    'account.errNotFound': 'Бүртгэл олдсонгүй.',
    'account.errCount': 'Сугалааны тоо буруу байна.',
    'account.tickets': '🎟️ Миний сугалаанууд ({count})',
    'account.noTickets': 'Одоогоор сугалаа алга. {cost} оноо цуглуулаад аваарай!',
    'account.ticketEvent': 'Шинэ жилийн цэнгүүн',
    'account.ticketPrize': '⭐ Супер шагналын тохирол',
    'account.history': '📜 Онооны түүх',
    'account.noHistory': 'Түүх алга.',
    'account.historyOrder': 'Захиалга {id}',
    'account.historyTickets': '{count} сугалаа авсан',

    'nav.login': 'Нэвтрэх',
    'nav.logout': 'Гарах',
    'auth.loginTitle': 'Нэвтрэх',
    'auth.registerTitle': 'Бүртгүүлэх',
    'auth.email': 'Имэйл',
    'auth.password': 'Нууц үг',
    'auth.passwordHint': 'Дор хаяж 6 тэмдэгт',
    'auth.displayName': 'Нэр',
    'auth.loginBtn': 'Нэвтрэх',
    'auth.registerBtn': 'Бүртгүүлэх',
    'auth.wait': 'Түр хүлээнэ үү…',
    'auth.haveAccount': 'Бүртгэлтэй юу?',
    'auth.noAccount': 'Бүртгэлгүй юу?',
    'auth.notConfigured': 'Firebase тохируулагдаагүй байна. .env файлд Firebase-ийн тохиргоог оруулаад аппыг дахин эхлүүлнэ үү.',
    'auth.err.invalidEmail': 'Имэйл хаяг буруу байна.',
    'auth.err.emailInUse': 'Энэ имэйлээр бүртгэл аль хэдийн үүссэн байна.',
    'auth.err.weakPassword': 'Нууц үг хэт сул байна. Дор хаяж 6 тэмдэгт оруулна уу.',
    'auth.err.wrongCredentials': 'Имэйл эсвэл нууц үг буруу байна.',
    'auth.err.tooMany': 'Олон удаа оролдлоо. Түр хүлээгээд дахин оролдоно уу.',
    'auth.err.network': 'Сүлжээний алдаа. Интернэт холболтоо шалгана уу.',
    'auth.err.notEnabled': 'Firebase Console дээр Email/Password нэвтрэлтийг идэвхжүүлээгүй байна.',
    'auth.err.generic': 'Алдаа гарлаа. Дахин оролдоно уу.',
    'auth.checking': 'Шалгаж байна…',
    'auth.loginToOrder': 'Захиалга өгөхийн тулд нэвтэрнэ үү. Бүртгэлгүй бол бүртгүүлээрэй.',

    'dev.label': '🛠️ Хөгжүүлэлтийн хэрэгсэл — зөвхөн localhost дээр харагдана',
    'dev.clear': '🗑️ Туршилтын өгөгдөл устгах',
    'dev.confirm': 'Бүх захиалга, бүртгэл, оноо, сугалааг устгах уу? Энэ үйлдлийг буцаах боломжгүй.',
  },

  en: {
    'app.title': 'Burger Builder',
    'nav.builder': 'Builder',
    'nav.orders': 'Orders',
    'nav.account': 'My account',
    'lang.label': 'Choose language',

    'common.backToBuilder': 'Back to Burger Builder',
    'common.noData': 'Not available',
    'common.orderId': 'Order number: {id}',
    'common.total': 'Total: {price}',

    'ing.meat': 'Meat',
    'ing.cheese': 'Cheese',
    'ing.salad': 'Salad',
    'ing.tomato': 'Tomato',

    'builder.title': 'Build your own burger',
    'builder.subtitle': 'Pick your favourite ingredients and get it delivered in {minutes} minutes.',
    'burger.aria': 'Burger preview',
    'burger.empty': 'Add ingredients!',

    'controls.title': 'Build controls',
    'controls.add': 'Add',
    'controls.remove': 'Remove',
    'controls.order': 'Order — {price}',
    'controls.hint': 'Add at least one ingredient to order.',

    'orders.title': 'Your orders',
    'orders.count': 'Total orders: {count}',
    'orders.empty': 'No orders found.',
    'orders.date': 'Date: {date}',
    'orders.track': 'Track',
    'orders.loading': 'Loading orders…',
    'orders.error': 'Could not load orders from Firebase. Please try again.',
    'orders.fromCloud': '☁️ Orders for {email} (Firebase)',
    'orders.fromDevice': '📱 Orders placed on this device. Log in to see your orders from every device.',

    'status.confirmed': 'Confirmed',
    'status.preparing': 'Preparing',
    'status.on_the_way': 'On the way',
    'status.delivered': 'Delivered',

    'payment.cash': 'Cash on delivery',
    'payment.card': 'Card on delivery',

    'checkout.title': 'Delivery details',
    'checkout.contact': '👤 Contact',
    'checkout.name': 'Name *',
    'checkout.namePh': 'e.g. Bold',
    'checkout.phone': 'Phone number *',
    'checkout.address': '📍 Delivery address',
    'checkout.district': 'District *',
    'checkout.choose': 'Select',
    'checkout.khoroo': 'Khoroo *',
    'checkout.street': 'Building, entrance, floor, apartment *',
    'checkout.streetPh': 'e.g. Building 15, entrance 2, floor 5, apt 48',
    'checkout.note': 'Additional notes',
    'checkout.notePh': 'e.g. Door code 1234, the doorbell is broken',
    'checkout.payment': '💳 Payment method',
    'checkout.back': '← Edit burger',
    'checkout.confirm': 'Confirm order — {price}',
    'checkout.summary': 'Order summary',
    'checkout.yourBurger': '🍔 Your burger',
    'checkout.total': 'Total',
    'checkout.pointsEarn': '🎁 You will earn +{points} points',
    'checkout.pointsNeed': '🎁 Add {amount} more to earn +{points} points',
    'checkout.eta': '🛵 Delivered in about {minutes} minutes',

    'err.name': 'Please enter your name.',
    'err.phone': 'Phone number must be 8 digits.',
    'err.district': 'Please select a district.',
    'err.khoroo': 'Please enter your khoroo number.',
    'err.address': 'Please enter your building, entrance, floor and apartment.',
    'err.payment': 'Please choose a payment method.',

    'delivery.confirmed': 'Order confirmed ✅',
    'delivery.delivered': 'Order delivered 🎉',
    'delivery.progress': 'Order progress',
    'delivery.deliveredAt': 'Your order was delivered at {time}. Enjoy your meal!',
    'delivery.eta': 'Estimated delivery: {time} (≈ {minutes} min)',
    'delivery.pointsPre': '🎁 You earned ',
    'delivery.pointsValue': '+{points} points',
    'delivery.pointsPost': ' with this order!',
    'delivery.toAccount': 'My points & tickets →',
    'delivery.info': 'Delivery information',
    'delivery.recipient': 'Recipient',
    'delivery.phone': 'Phone',
    'delivery.address': 'Address',
    'delivery.note': 'Notes',
    'delivery.payment': 'Payment',
    'delivery.items': 'Ordered items',
    'delivery.allOrders': 'All orders',
    'delivery.newBurger': 'Build a new burger',

    'account.title': 'My account',
    'account.hello': 'Hello, {name}!',
    'account.logout': 'Log out',
    'account.loginHint': 'Enter the phone number you used when ordering to view your account.',
    'account.phone': 'Phone number',
    'account.login': 'Log in',
    'account.notFound':
      'No account found for this number. An account is created automatically when you confirm your first order.',
    'account.bannerTitle': 'New Year Party — Super Prize Lottery',
    'account.bannerText':
      'Earn {points} points on every order of {min} or more, and get 1 ticket for {cost} points. Every ticket is an entry into the Super Prize draw.',
    'account.myPoints': 'My points',
    'account.progress': 'Points toward the next ticket',
    'account.canBuy': 'You can get {count} ticket(s) now.',
    'account.needMore': '{points} more points to your next ticket.',
    'account.buyOne': '🎟️ Get 1 ticket — {cost} points',
    'account.buyAll': 'Use all points for {count} tickets',
    'account.bought': "🎉 You got {count} ticket(s)! You're now entered in the Super Prize draw.",
    'account.errNotEnough': 'Not enough points. You need {cost} points.',
    'account.errNotFound': 'Account not found.',
    'account.errCount': 'Invalid number of tickets.',
    'account.tickets': '🎟️ My tickets ({count})',
    'account.noTickets': 'No tickets yet. Collect {cost} points to get one!',
    'account.ticketEvent': 'New Year Party',
    'account.ticketPrize': '⭐ Super Prize draw',
    'account.history': '📜 Points history',
    'account.noHistory': 'No history yet.',
    'account.historyOrder': 'Order {id}',
    'account.historyTickets': 'Got {count} ticket(s)',

    'nav.login': 'Log in',
    'nav.logout': 'Log out',
    'auth.loginTitle': 'Log in',
    'auth.registerTitle': 'Sign up',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.passwordHint': 'At least 6 characters',
    'auth.displayName': 'Name',
    'auth.loginBtn': 'Log in',
    'auth.registerBtn': 'Sign up',
    'auth.wait': 'Please wait…',
    'auth.haveAccount': 'Already have an account?',
    'auth.noAccount': "Don't have an account?",
    'auth.notConfigured': 'Firebase is not configured. Add your Firebase settings to the .env file and restart the app.',
    'auth.err.invalidEmail': 'The email address is not valid.',
    'auth.err.emailInUse': 'An account with this email already exists.',
    'auth.err.weakPassword': 'The password is too weak. Use at least 6 characters.',
    'auth.err.wrongCredentials': 'Wrong email or password.',
    'auth.err.tooMany': 'Too many attempts. Please wait and try again.',
    'auth.err.network': 'Network error. Check your internet connection.',
    'auth.err.notEnabled': 'Email/Password sign-in is not enabled in the Firebase Console.',
    'auth.err.generic': 'Something went wrong. Please try again.',
    'auth.checking': 'Checking…',
    'auth.loginToOrder': 'Please log in to place an order. No account yet? Sign up.',

    'dev.label': '🛠️ Developer tools — visible on localhost only',
    'dev.clear': '🗑️ Clear test data',
    'dev.confirm': 'Delete all orders, accounts, points and tickets? This cannot be undone.',
  },
};

export const LANGUAGES = [
  { code: 'mn', label: 'MN', name: 'Монгол' },
  { code: 'en', label: 'EN', name: 'English' },
];

const STORAGE_KEY = 'burgerLang';

const loadLang = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return DICT[saved] ? saved : 'mn';
};

const LangContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(loadLang);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.title = DICT[lang]['app.title'];
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, params = {}) => {
        const text = DICT[lang][key] ?? DICT.mn[key] ?? key;
        return text.replace(/\{(\w+)\}/g, (match, name) =>
          params[name] !== undefined ? String(params[name]) : match,
        );
      },
      money: (amountMnt) => formatMoney(amountMnt, lang),
    }),
    [lang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
