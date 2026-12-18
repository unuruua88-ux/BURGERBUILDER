import React, { useEffect, useState } from 'react';
import './order.css';

function OrdersPage({ onBack }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setOrders(JSON.parse(localStorage.getItem('burgerOrders') || '[]'));
  }, []);

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Мэдээлэл алга' : date.toLocaleString('mn-MN');
  };

  return (
    <div className="orders-page">
      <h2>Таны захиалгууд</h2>
      <p>Нийт захиалга: {orders.length}</p>
      {orders.length === 0 ? (
        <p>Захиалга олдсонгүй.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-item" key={order.id}>
              <h3>Захиалгын дугаар: {order.id}</h3>
              <p>Огноо: {formatDate(order.createdAt)}</p>
              <p>Мах: {order.items?.meat || 0} · Бяслаг: {order.items?.cheese || 0} · Салат: {order.items?.salad || 0} · Улаан лооль: {order.items?.tomato || 0}</p>
              <p>Нийт үнэ: ${Number(order.totalPrice || 0).toFixed(2)}</p>
            </div>
          ))}
        </div>
      )}
      {onBack && <button type="button" onClick={onBack}>Бургер бүтээгч рүү буцах</button>}
    </div>
  );
}

export default OrdersPage;
