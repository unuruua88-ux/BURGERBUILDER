// Мөнгөн дүн. Апп доторх бүх үнэ төгрөгөөр хадгалагдана.
// Англи хэл дээр тогтмол ханшаар доллар руу хөрвүүлж харуулна.
export const CURRENCY = 'MNT';
export const USD_RATE = 3450; // 1$ = 3,450₮ (шаардлагатай бол шинэчилнэ)

const groupThousands = (text) => text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// 12500 → "12,500₮" (mn) эсвэл "$3.62" (en)
export const formatMoney = (amountMnt, lang = 'mn') => {
  const amount = Number(amountMnt) || 0;
  if (lang === 'en') {
    const [whole, cents] = (amount / USD_RATE).toFixed(2).split('.');
    return `$${groupThousands(whole)}.${cents}`;
  }
  return `${groupThousands(String(Math.round(amount)))}₮`;
};

// Төгрөг нэвтрүүлэхээс өмнөх захиалгууд доллараар хадгалагдсан тул хуучнаар нь харуулна
export const formatOrderTotal = (order, lang = 'mn') =>
  order?.currency === CURRENCY
    ? formatMoney(order.totalPrice, lang)
    : `$${Number(order?.totalPrice || 0).toFixed(2)}`;
