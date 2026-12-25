import React from 'react';
import './control.css';
import { useLang } from '../../i18n';

const INGREDIENTS = ['meat', 'cheese', 'salad', 'tomato'];
const ICONS = { meat: '🥩', cheese: '🧀', salad: '🥬', tomato: '🍅' };

function Controls({ ingredients, changeIngredient, totalPrice, onOrder, canOrder }) {
  const { t, money } = useLang();
  return (
    <div className="controls">
      <h2>{t('controls.title')}</h2>
      {INGREDIENTS.map((name) => (
        <div className="control-row" key={name}>
          <span className="ingredient-name">
            <span className="ingredient-icon" aria-hidden="true">
              {ICONS[name]}
            </span>
            <span>
              {t(`ing.${name}`)}: <strong>{ingredients[name]}</strong>
            </span>
          </span>
          <button type="button" onClick={() => changeIngredient(name, 1)}>{t('controls.add')}</button>
          <button type="button" onClick={() => changeIngredient(name, -1)} disabled={ingredients[name] === 0}>
            {t('controls.remove')}
          </button>
        </div>
      ))}
      <button type="button" className="order-button" onClick={onOrder} disabled={!canOrder}>
        {t('controls.order', { price: money(totalPrice()) })}
      </button>
      {!canOrder && <p className="order-hint">{t('controls.hint')}</p>}
    </div>
  );
}

export default Controls;
