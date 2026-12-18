import React, { useState } from 'react';
import './App.css';
import Burger from './component/burgerbuild/burger';
import Controls from './component/burgercontrol/control';
import OrdersPage from './component/order/order';

const BASE_PRICE = 3;
const INGREDIENT_PRICES = { meat: 1.5, cheese: 1, salad: 0.5, tomato: 0.5 };

function App() {
  const [ingredients, setIngredients] = useState({
    meat: 0,
    cheese: 0,
    salad: 0,
    tomato: 0,
  });
  const [page, setPage] = useState('builder');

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

  const placeOrder = () => {
    const order = {
      id: `BB-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: ingredients,
      totalPrice: totalPrice(),
      status: 'pending',
    };
    const saved = JSON.parse(localStorage.getItem('burgerOrders') || '[]');
    localStorage.setItem('burgerOrders', JSON.stringify([order, ...saved]));
    setPage('orders');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Бургер Бүтээгч</h1>
        <nav>
          <button type="button" onClick={() => setPage('builder')}>Бүтээгч</button>
          <button type="button" onClick={() => setPage('orders')}>Захиалгууд</button>
        </nav>
      </header>
      {page === 'builder' ? (
        <main>
          <Burger ingredients={ingredients} />
          <Controls
            ingredients={ingredients}
            changeIngredient={changeIngredient}
            totalPrice={totalPrice}
            onOrder={placeOrder}
          />
        </main>
      ) : (
        <OrdersPage onBack={() => setPage('builder')} />
      )}
    </div>
  );
}

export default App;
