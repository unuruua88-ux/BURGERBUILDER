import React, { useEffect, useState } from 'react';
import './App.css';
import Burger from './component/burgerbuild/burger';
import Controls from './component/burgercontrol/control';
import OrdersPage from './component/order/order';
import CheckoutPage from './pages/checkout';
import DeliveryPage from './pages/delivery';
import AccountPage from './pages/account';
import LoginPage from './pages/login';
import RegisterPage from './pages/register';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase/config';
import { awardPoints, calcPoints, setCurrentPhone } from './loyalty';
import { CURRENCY } from './money';
import { LANGUAGES, useLang } from './i18n';

// Үнэ төгрөгөөр
const BASE_PRICE = 5000;
const INGREDIENT_PRICES = { meat: 3000, cheese: 1500, salad: 1000, tomato: 1000 };
const EMPTY_INGREDIENTS = { meat: 0, cheese: 0, salad: 0, tomato: 0 };
const PAGES = ['builder', 'checkout', 'delivery', 'orders', 'account', 'login', 'register'];

const readJSON = (storage, key, fallback) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const loadOrders = () => readJSON(localStorage, 'burgerOrders', []);

// Хянаж буй захиалга: хадгалсан дугаартай захиалга, эсвэл хамгийн сүүлийнх
const loadTrackedOrder = () => {
  const orders = loadOrders();
  const id = sessionStorage.getItem('burgerTrackId');
  return orders.find((order) => order.id === id) || orders[0] || null;
};

// Хуудас шинэчлэхэд бүтээж байсан бургерийг санах
const loadIngredients = () => ({
  ...EMPTY_INGREDIENTS,
  ...readJSON(sessionStorage, 'burgerIngredients', {}),
});

const hasAny = (ingredients) => Object.values(ingredients).some((count) => count > 0);

// Хуудас шинэчлэхэд аль хуудсанд байсныг санах
const loadPage = (ingredients, trackedOrder) => {
  const saved = sessionStorage.getItem('burgerPage');
  if (!PAGES.includes(saved)) return 'builder';
  if (saved === 'checkout' && !hasAny(ingredients)) return 'builder';
  if (saved === 'delivery' && !trackedOrder) return 'builder';
  return saved;
};

// Firebase User объектоос толгойд харуулах мэдээллийг л авна
const toPlainUser = (u) => (u ? { email: u.email, displayName: u.displayName } : null);

function App() {
  const { t, lang, setLang } = useLang();
  const [ingredients, setIngredients] = useState(loadIngredients);
  const [trackedOrder, setTrackedOrder] = useState(loadTrackedOrder);
  const [page, setPage] = useState(() => loadPage(loadIngredients(), loadTrackedOrder()));
  // Firebase-ээр нэвтэрсэн хэрэглэгч (null бол нэвтрээгүй)
  const [user, setUser] = useState(null);

  // Нэвтрэлтийн төлөвийг сонсох: хуудас шинэчлэхэд ч нэвтэрсэн хэвээр үлдэнэ
  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (u) => setUser(toPlainUser(u)));
  }, []);

  // Нэвтэрсэн хэрэглэгч нэвтрэх/бүртгүүлэх хуудсанд байх шаардлагагүй
  useEffect(() => {
    if (user && (page === 'login' || page === 'register')) setPage('builder');
  }, [user, page]);

  const logout = async () => {
    if (auth) await signOut(auth);
    setPage('builder');
  };

  useEffect(() => {
    sessionStorage.setItem('burgerPage', page);
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    sessionStorage.setItem('burgerIngredients', JSON.stringify(ingredients));
  }, [ingredients]);

  const hasIngredients = hasAny(ingredients);

  const changeIngredient = (name, amount) => {
    setIngredients((current) => ({
      ...current,
      [name]: Math.max(0, current[name] + amount),
    }));
  };

  const totalPrice = () =>
    BASE_PRICE +
    Object.entries(ingredients).reduce(
      (total, [name, count]) => total + count * INGREDIENT_PRICES[name],
      0,
    );

  // "Захиалах" → хүргэлтийн мэдээлэл бөглөх хуудас
  const goToCheckout = () => {
    if (hasIngredients) setPage('checkout');
  };

  // Хүргэлтийн мэдээллийг бөглөж баталгаажуулсны дараа захиалга үүснэ
  const confirmOrder = (customer, payment) => {
    if (!hasIngredients) return;
    const order = {
      id: `BB-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: { ...ingredients },
      totalPrice: totalPrice(),
      currency: CURRENCY,
      status: 'confirmed',
      customer,
      payment,
    };
    order.pointsEarned = calcPoints(order.totalPrice);
    localStorage.setItem('burgerOrders', JSON.stringify([order, ...loadOrders()]));
    // Баталгаажсан захиалгын оноог захиалагчийн бүртгэлд нэмнэ
    awardPoints(customer, order);
    setCurrentPhone(customer.phone);
    trackOrder(order);
    setIngredients(EMPTY_INGREDIENTS);
  };

  const trackOrder = (order) => {
    sessionStorage.setItem('burgerTrackId', order.id);
    setTrackedOrder(order);
    setPage('delivery');
  };

  const renderPage = () => {
    if (page === 'checkout' && hasIngredients) {
      return (
        <CheckoutPage
          ingredients={ingredients}
          totalPrice={totalPrice()}
          onBack={() => setPage('builder')}
          onConfirm={confirmOrder}
        />
      );
    }
    if (page === 'delivery' && trackedOrder) {
      return (
        <DeliveryPage
          order={trackedOrder}
          onBack={() => setPage('builder')}
          onViewOrders={() => setPage('orders')}
          onViewAccount={() => setPage('account')}
        />
      );
    }
    if (page === 'account') {
      return <AccountPage onBack={() => setPage('builder')} />;
    }
    if (page === 'login') {
      return (
        <LoginPage
          onLoggedIn={() => setPage('builder')}
          onGoRegister={() => setPage('register')}
        />
      );
    }
    if (page === 'register') {
      return (
        <RegisterPage
          onRegistered={(newUser) => {
            // updateProfile нь onAuthStateChanged-ийн дараа дуусдаг тул нэрийг шууд шинэчилнэ
            setUser(toPlainUser(newUser));
            setPage('builder');
          }}
          onGoLogin={() => setPage('login')}
        />
      );
    }
    if (page === 'orders') {
      return <OrdersPage onBack={() => setPage('builder')} onTrack={trackOrder} />;
    }
    return (
      <main>
        <Burger ingredients={ingredients} />
        <Controls
          ingredients={ingredients}
          changeIngredient={changeIngredient}
          totalPrice={totalPrice}
          onOrder={goToCheckout}
          canOrder={hasIngredients}
        />
      </main>
    );
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>{t('app.title')}</h1>
        <div className="header-right">
          <nav>
            {[
              ['builder', 'nav.builder'],
              ['orders', 'nav.orders'],
              ['account', 'nav.account'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={page === key ? 'active' : ''}
                aria-current={page === key ? 'page' : undefined}
                onClick={() => setPage(key)}
              >
                {t(label)}
              </button>
            ))}
          </nav>
          {/* Нэвтрэх / Гарах (Firebase Auth) */}
          {user ? (
            <>
              <span className="auth-user">👤 {user.displayName || user.email}</span>
              <button type="button" onClick={logout}>
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <button
              type="button"
              className={page === 'login' || page === 'register' ? 'active' : ''}
              onClick={() => setPage('login')}
            >
              {t('nav.login')}
            </button>
          )}
          {/* Хэл сонгох: MN / EN */}
          <div className="lang-switch" role="group" aria-label={t('lang.label')}>
            {LANGUAGES.map((option) => (
              <button
                key={option.code}
                type="button"
                lang={option.code}
                title={option.name}
                className={lang === option.code ? 'active' : ''}
                aria-pressed={lang === option.code}
                onClick={() => setLang(option.code)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>
      {renderPage()}
    </div>
  );
}

export default App;
