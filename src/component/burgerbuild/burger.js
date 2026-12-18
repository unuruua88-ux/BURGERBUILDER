import React from 'react';
import './burger.css';

function Burger({ ingredients }) {
  return (
    <div className="burger" aria-label="Бургерийн дүрслэл">
      <div className="bun top" />
      {Array.from({ length: ingredients.meat }).map((_, index) => (
        <div className="ingredient meat" key={`meat-${index}`} />
      ))}
      {Array.from({ length: ingredients.cheese }).map((_, index) => (
        <div className="ingredient cheese" key={`cheese-${index}`} />
      ))}
      {Array.from({ length: ingredients.salad }).map((_, index) => (
        <div className="ingredient salad" key={`salad-${index}`} />
      ))}
      {Array.from({ length: ingredients.tomato }).map((_, index) => (
        <div className="ingredient tomato" key={`tomato-${index}`} />
      ))}
      <div className="bun bottom" />
    </div>
  );
}

export default Burger;
