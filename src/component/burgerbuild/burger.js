import React from 'react';
import './burger.css';
import { useLang } from '../../i18n';

function Burger({ ingredients }) {
  const { t } = useLang();
  return (
    <div className="burger" aria-label={t('burger.aria')}>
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
      {/* "Орц нэмнэ үү!" бичгийг CSS нь data-empty-text-ээс уншина */}
      <div className="bun bottom" data-empty-text={t('burger.empty')} />
    </div>
  );
}

export default Burger;
