import React from 'react';
import './navbar.css';
import { LANGUAGES, useLang } from '../../i18n';

const LINKS = [
  ['builder', 'nav.builder'],
  ['orders', 'nav.orders'],
  ['account', 'nav.account'],
];

// Толгой хэсэг: хуудсууд, нэвтрэлтийн төлөв (Firebase Auth), хэл сонгох
function Navbar({ page, onNavigate, user, authLoading, onLogout }) {
  const { t, lang, setLang } = useLang();
  const onAuthPage = page === 'login' || page === 'register';

  const renderAuth = () => {
    // Firebase нэвтрэлтийг шалгаж дуустал "Нэвтрэх" товч анивчихгүйн тулд хүлээнэ
    if (authLoading) {
      return (
        <span className="navbar-loading" role="status">
          {t('auth.checking')}
        </span>
      );
    }
    if (user) {
      return (
        <div className="navbar-user">
          <span className="navbar-user-name" title={user.email}>
            👤 {user.displayName || user.email}
          </span>
          <button type="button" onClick={onLogout}>
            {t('nav.logout')}
          </button>
        </div>
      );
    }
    return (
      <div className="navbar-user">
        <button
          type="button"
          className={onAuthPage ? 'active' : ''}
          aria-current={onAuthPage ? 'page' : undefined}
          onClick={() => onNavigate('login')}
        >
          {t('nav.login')}
        </button>
      </div>
    );
  };

  return (
    <header className="App-header">
      <h1>{t('app.title')}</h1>
      <div className="header-right">
        <nav>
          {LINKS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={page === key ? 'active' : ''}
              aria-current={page === key ? 'page' : undefined}
              onClick={() => onNavigate(key)}
            >
              {t(label)}
            </button>
          ))}
        </nav>
        {renderAuth()}
        {/* Хэл сонгох: MN / EN */}
        <div className="lang-switch" role="group" aria-label={t('lang.label')}>
          {LANGUAGES.map((option) => (
            <button
              key={option.code}
              type="button"
              lang={option.code}
              title={option.name}
              className={lang === option.code ? 'active' : ''}
              aria-pressed={lang === option.code}
              onClick={() => setLang(option.code)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
