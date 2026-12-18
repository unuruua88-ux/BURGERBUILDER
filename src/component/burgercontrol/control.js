import React from 'react';
import './control.css';

const labels = {
  meat: 'Мах',
  cheese: 'Бяслаг',
  salad: 'Салат',
  tomato: 'Улаан лооль',
};

function Controls({ ingredients, changeIngredient, totalPrice, onOrder }) {
  return (
    <div className="controls">
      <h2>Бүтээх хяналт</h2>
      {Object.keys(labels).map((name) => (
        <div className="control-row" key={name}>
          <span className="ingredient-name">{labels[name]}: {ingredients[name]}</span>
          <button type="button" onClick={() => changeIngredient(name, 1)}>Нэмэх</button>
          <button type="button" onClick={() => changeIngredient(name, -1)} disabled={ingredients[name] === 0}>Хасах</button>
        </div>
      ))}
      <button type="button" className="order-button" onClick={onOrder}>
        Захиалах — ${totalPrice().toFixed(2)}
      </button>
    </div>
  );
}

export default Controls;
