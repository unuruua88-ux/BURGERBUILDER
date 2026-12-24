import React, { useEffect, useState } from 'react';
import './order.css';
import { STATUS_STEPS, formatAddress, formatDateTime, getStatusIndex } from '../../orderStatus';
import { formatOrderTotal } from '../../money';
import { useLang } from '../../i18n';

function OrdersPage({ onBack, onTrack }) {
  const { t, lang, locale } = useLang();
  const [orders, setOrders] = useState([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    try {
      setOrders(JSON.parse(localStorage.getItem('burgerOrders') || '[]'));
    } catch {
      setOrders([]);
    }
    // Төлөвүүдийг минут тутам шинэчилнэ
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="orders-page">
      <h2>{t('orders.title')}</h2>
      <p>{t('orders.count', { count: orders.length })}</p>
      {orders.length === 0 ? (
        <p>{t('orders.empty')}</p>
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
                <p>{t('orders.date', { date: formatDateTime(order.createdAt, locale) || t('common.noData') })}</p>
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
