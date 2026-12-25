import React, { useEffect, useState } from 'react';
import './order.css';
import { STATUS_STEPS, formatAddress, formatDateTime, getStatusIndex } from '../../orderStatus';
import { formatOrderTotal } from '../../money';
import { useLang } from '../../i18n';
import { db } from '../../firebase/config';
import { fetchUserOrders } from '../../firebase/orders';

const loadLocalOrders = () => {
  try {
    return JSON.parse(localStorage.getItem('burgerOrders') || '[]');
  } catch {
    return [];
  }
};

// Нэвтэрсэн бол Firestore-оос зөвхөн өөрийн захиалгуудыг, эс бөгөөс энэ төхөөрөмжийнхийг харуулна
function OrdersPage({ user, authLoading, onBack, onTrack }) {
  const { t, lang } = useLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const uid = user?.uid;
  const fromCloud = Boolean(uid && db);

  useEffect(() => {
    // Төлөвүүдийг минут тутам шинэчилнэ
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (authLoading) return undefined;
    if (!fromCloud) {
      setOrders(loadLocalOrders());
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchUserOrders(uid)
      .then((cloudOrders) => {
        if (!cancelled) setOrders(cloudOrders);
      })
      .catch((err) => {
        console.error('Error fetching orders:', err);
        if (!cancelled) setError('orders.error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, fromCloud, uid]);

  const renderBody = () => {
    if (authLoading || loading) return <p role="status">{t('orders.loading')}</p>;
    if (error) return <p className="orders-error" role="alert">{t(error)}</p>;
    return null;
  };

  const body = renderBody();

  return (
    <div className="orders-page">
      <h2>{t('orders.title')}</h2>
      <p className="orders-source">
        {fromCloud ? t('orders.fromCloud', { email: user.email }) : t('orders.fromDevice')}
      </p>
      {body || <p className="orders-count">{t('orders.count', { count: orders.length })}</p>}
      {body ? null : orders.length === 0 ? (
        <p className="orders-empty">{t('orders.empty')}</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const step = STATUS_STEPS[getStatusIndex(order, now)];
            const items = order.items || {};
            return (
              <div className="order-item" key={order.id}>
                <div className="order-item-head">
                  <h3>{t('common.orderId', { id: order.id })}</h3>
                  <span className={`status-badge status-${step.key}`}>
                    {step.icon} {t(`status.${step.key}`)}
                  </span>
                </div>
                <p>{t('orders.date', { date: formatDateTime(order.createdAt, lang) || t('common.noData') })}</p>
                <p>
                  {['meat', 'cheese', 'salad', 'tomato']
                    .map((name) => `${t(`ing.${name}`)}: ${items[name] || 0}`)
                    .join(' · ')}
                </p>
                {order.customer && (
                  <p className="order-customer">
                    📍 {order.customer.name} · {order.customer.phone} · {formatAddress(order.customer, lang)}
                  </p>
                )}
                <div className="order-item-foot">
                  {onTrack && (
                    <button type="button" className="track-button" onClick={() => onTrack(order)}>
                      {t('orders.track')}
                    </button>
                  )}
                  <p>{t('common.total', { price: formatOrderTotal(order, lang) })}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {onBack && (
        <button type="button" className="orders-back" onClick={onBack}>
          {t('common.backToBuilder')}
        </button>
      )}
    </div>
  );
}

export default OrdersPage;
