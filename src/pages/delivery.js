import React, { useEffect, useState } from 'react';
import './delivery.css';
import {
  STATUS_STEPS,
  formatAddress,
  formatClock,
  getDeliveryTime,
  getStatusIndex,
} from '../orderStatus';
import { formatOrderTotal } from '../money';
import { useLang } from '../i18n';

const ITEM_ICONS = { meat: '🥩', cheese: '🧀', salad: '🥬', tomato: '🍅' };

function DeliveryPage({ order, onBack, onViewOrders, onViewAccount }) {
  const { t, lang, locale } = useLang();
  const [now, setNow] = useState(Date.now());
  const statusIndex = getStatusIndex(order, now);
  const delivered = statusIndex === STATUS_STEPS.length - 1;

  // Хүргэгдэх хүртэл төлөвийг 15 секунд тутам шинэчилнэ
  useEffect(() => {
    if (delivered) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, [delivered]);

  const items = order?.items || {};
  const customer = order?.customer;
  const deliveryTime = getDeliveryTime(order);
  const time = formatClock(deliveryTime, locale) || t('common.noData');
  const minutesLeft = deliveryTime ? Math.max(0, Math.ceil((deliveryTime - now) / 60000)) : 0;

  return (
    <div className="delivery-page">
      <h2>{delivered ? t('delivery.delivered') : t('delivery.confirmed')}</h2>
      {order?.id && <p className="delivery-order-id">{t('common.orderId', { id: order.id })}</p>}

      <ol className="status-tracker" aria-label={t('delivery.progress')}>
        {STATUS_STEPS.map((step, index) => {
          const state = index < statusIndex ? 'done' : index === statusIndex ? 'current' : '';
          return (
            <li key={step.key} className={state} aria-current={index === statusIndex ? 'step' : undefined}>
              <span className="status-icon" aria-hidden="true">{step.icon}</span>
              <span className="status-label">{t(`status.${step.key}`)}</span>
            </li>
          );
        })}
      </ol>

      <p className="delivery-eta" role="status">
        {delivered
          ? t('delivery.deliveredAt', { time })
          : t('delivery.eta', { time, minutes: minutesLeft })}
      </p>

      {order?.pointsEarned > 0 && (
        <div className="points-earned">
          <span>
            {t('delivery.pointsPre')}
            <strong>{t('delivery.pointsValue', { points: order.pointsEarned })}</strong>
            {t('delivery.pointsPost')}
          </span>
          {onViewAccount && (
            <button type="button" onClick={onViewAccount}>
              {t('delivery.toAccount')}
            </button>
          )}
        </div>
      )}

      {customer && (
        <section className="delivery-section">
          <h3>{t('delivery.info')}</h3>
          <dl className="delivery-info">
            <dt>{t('delivery.recipient')}</dt>
            <dd>{customer.name}</dd>
            <dt>{t('delivery.phone')}</dt>
            <dd>{customer.phone}</dd>
            <dt>{t('delivery.address')}</dt>
            <dd>{formatAddress(customer, lang)}</dd>
            {customer.note && (
              <>
                <dt>{t('delivery.note')}</dt>
                <dd>{customer.note}</dd>
              </>
            )}
            <dt>{t('delivery.payment')}</dt>
            <dd>{order.payment ? t(`payment.${order.payment}`) : t('common.noData')}</dd>
          </dl>
        </section>
      )}

      <section className="delivery-section">
        <h3>{t('delivery.items')}</h3>
        <ul className="delivery-items">
          {Object.keys(ITEM_ICONS)
            .filter((name) => items[name] > 0)
            .map((name) => (
              <li key={name}>
                <span>
                  {ITEM_ICONS[name]} {t(`ing.${name}`)}
                </span>
                <span>× {items[name]}</span>
              </li>
            ))}
        </ul>
        <p className="delivery-total">{t('common.total', { price: formatOrderTotal(order, lang) })}</p>
      </section>

      <div className="delivery-actions">
        {onViewOrders && (
          <button type="button" onClick={onViewOrders} className="secondary-button">
            {t('delivery.allOrders')}
          </button>
        )}
        <button type="button" onClick={onBack} className="back-button">
          {t('delivery.newBurger')}
        </button>
      </div>
    </div>
  );
}

export default DeliveryPage;
