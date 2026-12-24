import React, { useState } from 'react';
import './checkout.css';
import { DELIVERY_MINUTES, DISTRICTS, PAYMENT_METHODS, districtLabel } from '../orderStatus';
import { MIN_PURCHASE, POINTS_PER_ORDER, calcPoints } from '../loyalty';
import { useLang } from '../i18n';

const ITEM_ICONS = { meat: '🥩', cheese: '🧀', salad: '🥬', tomato: '🍅' };

const EMPTY_FORM = {
  name: '',
  phone: '',
  district: '',
  khoroo: '',
  address: '',
  note: '',
  payment: 'cash',
};

// Өмнө нь бөглөсөн мэдээллийг дахин бөглөхгүйн тулд санана
const loadCustomer = () => {
  try {
    return { ...EMPTY_FORM, ...JSON.parse(localStorage.getItem('burgerCustomer') || '{}') };
  } catch {
    return EMPTY_FORM;
  }
};

// Алдааны орчуулгын түлхүүрүүдийг буцаана (err.*)
const validate = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'err.name';
  if (!/^\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) errors.phone = 'err.phone';
  if (!DISTRICTS.includes(form.district)) errors.district = 'err.district';
  const khoroo = Number(form.khoroo);
  if (!Number.isInteger(khoroo) || khoroo < 1 || khoroo > 50) errors.khoroo = 'err.khoroo';
  if (form.address.trim().length < 5) errors.address = 'err.address';
  if (!PAYMENT_METHODS.includes(form.payment)) errors.payment = 'err.payment';
  return errors;
};

function CheckoutPage({ ingredients, totalPrice, onBack, onConfirm }) {
  const { t, lang, money } = useLang();
  const [form, setForm] = useState(loadCustomer);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = document.querySelector(`[name="${Object.keys(found)[0]}"]`);
      if (first) first.focus();
      return;
    }

    const customer = {
      name: form.name.trim(),
      phone: form.phone.replace(/[\s-]/g, ''),
      district: form.district,
      khoroo: String(Number(form.khoroo)),
      address: form.address.trim(),
      note: form.note.trim(),
    };
    localStorage.setItem('burgerCustomer', JSON.stringify({ ...customer, payment: form.payment }));
    onConfirm(customer, form.payment);
  };

  const fieldProps = (name) => ({
    id: `checkout-${name}`,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `checkout-${name}-error` : undefined,
  });

  const errorText = (name) =>
    errors[name] && (
      <span className="field-error" id={`checkout-${name}-error`}>
        {t(errors[name])}
      </span>
    );

  const chosenItems = Object.keys(ITEM_ICONS).filter((name) => ingredients[name] > 0);
  const points = calcPoints(totalPrice);

  return (
    <div className="checkout-page">
      <h2>{t('checkout.title')}</h2>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <fieldset>
            <legend>{t('checkout.contact')}</legend>
            <label htmlFor="checkout-name">{t('checkout.name')}</label>
            <input {...fieldProps('name')} type="text" autoComplete="name" placeholder={t('checkout.namePh')} />
            {errorText('name')}

            <label htmlFor="checkout-phone">{t('checkout.phone')}</label>
            <input
              {...fieldProps('phone')}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="99112233"
              maxLength={10}
            />
            {errorText('phone')}
          </fieldset>

          <fieldset>
            <legend>{t('checkout.address')}</legend>
            <div className="field-row">
              <div>
                <label htmlFor="checkout-district">{t('checkout.district')}</label>
                <select {...fieldProps('district')}>
                  <option value="">{t('checkout.choose')}</option>
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {districtLabel(district, lang)}
                    </option>
                  ))}
                </select>
                {errorText('district')}
              </div>
              <div>
                <label htmlFor="checkout-khoroo">{t('checkout.khoroo')}</label>
                <input {...fieldProps('khoroo')} type="number" min="1" max="50" placeholder="3" />
                {errorText('khoroo')}
              </div>
            </div>

            <label htmlFor="checkout-address">{t('checkout.street')}</label>
            <input
              {...fieldProps('address')}
              type="text"
              autoComplete="street-address"
              placeholder={t('checkout.streetPh')}
            />
            {errorText('address')}

            <label htmlFor="checkout-note">{t('checkout.note')}</label>
            <textarea {...fieldProps('note')} rows={2} placeholder={t('checkout.notePh')} />
          </fieldset>

          <fieldset>
            <legend>{t('checkout.payment')}</legend>
            <div className="payment-options">
              {PAYMENT_METHODS.map((value) => (
                <label key={value} className={form.payment === value ? 'payment-option selected' : 'payment-option'}>
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={form.payment === value}
                    onChange={handleChange}
                  />
                  {value === 'cash' ? '💵' : '💳'} {t(`payment.${value}`)}
                </label>
              ))}
            </div>
            {errorText('payment')}
          </fieldset>

          <div className="checkout-actions">
            <button type="button" className="checkout-back" onClick={onBack}>
              {t('checkout.back')}
            </button>
            <button type="submit" className="checkout-confirm">
              {t('checkout.confirm', { price: money(totalPrice) })}
            </button>
          </div>
        </form>

        <aside className="checkout-summary" aria-label={t('checkout.summary')}>
          <h3>{t('checkout.yourBurger')}</h3>
          <ul>
            {chosenItems.map((name) => (
              <li key={name}>
                <span>
                  {ITEM_ICONS[name]} {t(`ing.${name}`)}
                </span>
                <span>× {ingredients[name]}</span>
              </li>
            ))}
          </ul>
          <p className="checkout-total">
            <span>{t('checkout.total')}</span>
            <strong>{money(totalPrice)}</strong>
          </p>
          {/* Онооны босгыг төгрөгөөр бодож, сонгосон хэлний мөнгөн тэмдэгтээр харуулна */}
          <p className="checkout-points">
            {points > 0
              ? t('checkout.pointsEarn', { points })
              : t('checkout.pointsNeed', { amount: money(MIN_PURCHASE - totalPrice), points: POINTS_PER_ORDER })}
          </p>
          <p className="checkout-eta">{t('checkout.eta', { minutes: DELIVERY_MINUTES })}</p>
        </aside>
      </div>
    </div>
  );
}

export default CheckoutPage;
