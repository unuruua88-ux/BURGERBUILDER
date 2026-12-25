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
import Navbar from './component/navbar/navbar';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db, isFirebaseConfigured } from './firebase/config';
import { saveOrderToCloud } from './firebase/orders';
import { awardPoints, calcPoints, setCurrentPhone } from './loyalty';
import { CURRENCY } from './money';
import { DELIVERY_MINUTES } from './orderStatus';
import { useLang } from './i18n';

// Үнэ төгрөгөөр
const BASE_PRICE = 5000;
const INGREDIENT_PRICES = { meat: 3000, cheese: 1500, salad: 1000, tomato: 1000 };
const EMPTY_INGREDIENTS = { meat: 0, cheese: 0, salad: 0, tomato: 0 };
const PAGES = ['builder', 'checkout', 'delivery', 'orders', 'account', 'login', 'register'];
const AUTH_PAGES = ['login', 'register'];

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
const toPlainUser = (u) => (u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null);

function App() {
  const { t } = useLang();
  const [ingredients, setIngredients] = useState(loadIngredients);
  const [trackedOrder, setTrackedOrder] = useState(loadTrackedOrder);
  const [page, setPage] = useState(() => loadPage(loadIngredients(), loadTrackedOrder()));
  // Firebase-ээр нэвтэрсэн хэрэглэгч (null бол нэвтрээгүй)
  const [user, setUser] = useState(null);
  // Firebase анх нэвтрэлтийг шалгаж дуустал true
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  // Нэвтэрсний дараа буцах хуудас (жишээ нь захиалах гэж байсан бол checkout)
  const [afterLogin, setAfterLogin] = useState(null);

  // Firebase тохируулсан үед захиалахын өмнө нэвтрэх шаардлагатай
  const needsLogin = isFirebaseConfigured && !user;

  // Нэвтрэлтийн төлөвийг сонсох: хуудас шинэчлэхэд ч нэвтэрсэн хэвээр үлдэнэ
  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (u) => {
      setUser(toPlainUser(u));
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    sessionStorage.setItem('burgerPage', page);
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    sessionStorage.setItem('burgerIngredients', JSON.stringify(ingredients));
  }, [ingredients]);

  const hasIngredients = hasAny(ingredients);

  // Нэвтэрсэн хэрэглэгчийг нэвтрэх/бүртгүүлэх хуудаснаас буцаах
  useEffect(() => {
    if (!user || !AUTH_PAGES.includes(page)) return;
    setPage(afterLogin === 'checkout' && !hasIngredients ? 'builder' : afterLogin || 'builder');
    setAfterLogin(null);
  }, [user, page, afterLogin, hasIngredients]);

  // Нэвтрээгүй хэрэглэгч checkout хуудсанд байвал (жишээ нь хуудсаа шинэчилсэн) нэвтрүүлнэ
  useEffect(() => {
    if (!authLoading && needsLogin && page === 'checkout') {
      setAfterLogin('checkout');
      setPage('login');
    }
  }, [authLoading, needsLogin, page]);

  const navigate = (next) => {
    if (!AUTH_PAGES.includes(next)) setAfterLogin(null);
    setPage(next);
  };

  const logout = async () => {
    if (auth) await signOut(auth);
    navigate('builder');
  };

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
    if (!hasIngredients) return;
    if (needsLogin) {
      setAfterLogin('checkout');
      setPage('login');
      return;
    }
    setPage('checkout');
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
    // Нэвтэрсэн бол Firestore-д хэрэглэгчийн userId-тай хадгална
    if (user && db) {
      saveOrderToCloud(order, user).catch((error) => {
        console.error('Error saving order to Firestore:', error);
      });
    }
    // Баталгаажсан захиалгын оноог захиалагчийн бүртгэлд нэмнэ
    awardPoints(customer, order);
    setCurrentPhone(customer.phone);
    trackOrder(order);
    setIngredients(EMPTY_INGREDIENTS);
  };

  const trackOrder = (order) => {
    // Өөр төхөөрөмжөөс өгсөн (Firestore) захиалгыг хуудас шинэчлэхэд ч хянаж болохоор хадгална
    const saved = loadOrders();
    if (!saved.some((item) => item.id === order.id)) {
      localStorage.setItem('burgerOrders', JSON.stringify([order, ...saved]));
    }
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
    if (page === 'login' || page === 'register') {
      // Захиалах гэж байгаад нэвтрэх хуудсанд ирсэн бол тайлбар харуулна
      const notice = afterLogin === 'checkout' ? 'auth.loginToOrder' : null;
      // Нэвтэрсний дараах шилжилтийг дээрх useEffect хийнэ
      return page === 'login' ? (
        <LoginPage notice={notice} onGoRegister={() => setPage('register')} />
      ) : (
        <RegisterPage
          notice={notice}
          onRegistered={(newUser) => {
            // updateProfile нь onAuthStateChanged-ийн дараа дуусдаг тул нэрийг шууд шинэчилнэ
            setUser(toPlainUser(newUser));
          }}
          onGoLogin={() => setPage('login')}
        />
      );
    }
    if (page === 'orders') {
      return (
        <OrdersPage
          user={user}
          authLoading={authLoading}
          onBack={() => navigate('builder')}
          onTrack={trackOrder}
        />
      );
    }
    return (
      <main className="builder">
        <section className="builder-hero">
          <h2>{t('builder.title')}</h2>
          <p>{t('builder.subtitle', { minutes: DELIVERY_MINUTES })}</p>
        </section>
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
      <Navbar
        page={page}
        onNavigate={navigate}
        user={user}
        authLoading={authLoading}
        onLogout={logout}
      />
      {renderPage()}
    </div>
  );
}

export default App;
