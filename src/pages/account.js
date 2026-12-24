import React, { useState } from 'react';
import './account.css';
import {
  MIN_PURCHASE,
  POINTS_PER_ORDER,
  TICKET_COST,
  buyTickets,
  clearTestData,
  getAccount,
  getCurrentPhone,
  setCurrentPhone,
} from '../loyalty';
import { formatDateTime } from '../orderStatus';
import { useLang } from '../i18n';

function LoginForm({ onLogin }) {
  const { t } = useLang();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const clean = phone.replace(/[\s-]/g, '');
    if (!/^\d{8}$/.test(clean)) {
      setError('err.phone');
      return;
    }
    if (!getAccount(clean)) {
      setError('account.notFound');
      return;
    }
    onLogin(clean);
  };

  return (
    <form className="account-login" onSubmit={handleSubmit} noValidate>
      <p>{t('account.loginHint')}</p>
      <label htmlFor="account-phone">{t('account.phone')}</label>
      <div className="account-login-row">
        <input
          id="account-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="99112233"
          maxLength={10}
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            setError('');
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'account-phone-error' : undefined}
        />
        <button type="submit">{t('account.login')}</button>
      </div>
      {error && (
        <span className="account-error" id="account-phone-error">
          {t(error)}
        </span>
      )}
    </form>
  );
}

const IS_DEV = process.env.NODE_ENV === 'development';

// Зөвхөн `npm start` үед харагдана. `npm run build` хийсэн хувилбарт огт орохгүй.
function DevTools() {
  const { t } = useLang();
  if (!IS_DEV) return null;

  const handleClear = () => {
    if (!window.confirm(t('dev.confirm'))) return;
    clearTestData();
    window.location.reload();
  };

  return (
    <div className="dev-tools">
      <p>{t('dev.label')}</p>
      <button type="button" onClick={handleClear}>
        {t('dev.clear')}
      </button>
    </div>
  );
}

function AccountPage({ onBack }) {
  const { t, locale, money } = useLang();
  const [phone, setPhone] = useState(getCurrentPhone);
  const [account, setAccount] = useState(() => getAccount(getCurrentPhone()));
  // Мессежийг түлхүүрээр хадгалж, хэл солигдоход дахин орчуулна
  const [message, setMessage] = useState(null);

  const login = (value) => {
    setCurrentPhone(value);
    setPhone(value);
    setAccount(getAccount(value));
    setMessage(null);
  };

  const logout = () => {
    setCurrentPhone(null);
    setPhone(null);
    setAccount(null);
    setMessage(null);
  };

  const handleBuy = (count) => {
    const result = buyTickets(phone, count);
    if (result.error) {
      setMessage({ type: 'error', key: result.error, params: { cost: result.cost } });
      return;
    }
    setAccount(result.account);
    setMessage({ type: 'success', key: 'account.bought', params: { count: result.tickets.length } });
  };

  // Онооны босгыг төгрөгөөр тооцож, сонгосон хэлний мөнгөн тэмдэгтээр харуулна
  const banner = (
    <div className="lottery-banner">
      <span className="lottery-banner-icon" aria-hidden="true">🎆</span>
      <div>
        <strong>{t('account.bannerTitle')}</strong>
        <p>
          {t('account.bannerText', {
            min: money(MIN_PURCHASE),
            points: POINTS_PER_ORDER,
            cost: TICKET_COST,
          })}
        </p>
      </div>
    </div>
  );

  if (!account) {
    return (
      <div className="account-page">
        <h2>{t('account.title')}</h2>
        {banner}
        <LoginForm onLogin={login} />
        <button type="button" className="account-back" onClick={onBack}>
          {t('common.backToBuilder')}
        </button>
        <DevTools />
      </div>
    );
  }

  const progress = account.points % TICKET_COST;
  const affordable = Math.floor(account.points / TICKET_COST);

  return (
    <div className="account-page">
      <div className="account-head">
        <div>
          <h2>{t('account.hello', { name: account.name })}</h2>
          <p className="account-phone">📱 {account.phone}</p>
        </div>
        <button type="button" className="account-logout" onClick={logout}>
          {t('account.logout')}
        </button>
      </div>

      {banner}

      <section className="points-card" aria-label={t('account.myPoints')}>
        <p className="points-label">{t('account.myPoints')}</p>
        <p className="points-value">{account.points}</p>
        <div
          className="points-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TICKET_COST}
          aria-valuenow={progress}
          aria-label={t('account.progress')}
        >
          <span style={{ width: `${(progress / TICKET_COST) * 100}%` }} />
        </div>
        <p className="points-hint">
          {affordable > 0
            ? t('account.canBuy', { count: affordable })
            : t('account.needMore', { points: TICKET_COST - progress })}
        </p>
        <div className="points-actions">
          <button type="button" className="buy-ticket" onClick={() => handleBuy(1)} disabled={affordable < 1}>
            {t('account.buyOne', { cost: TICKET_COST })}
          </button>
          {affordable > 1 && (
            <button type="button" className="buy-ticket secondary" onClick={() => handleBuy(affordable)}>
              {t('account.buyAll', { count: affordable })}
            </button>
          )}
        </div>
        {message && (
          <p className={`account-message ${message.type}`} role="status">
            {t(message.key, message.params)}
          </p>
        )}
      </section>

      <section className="account-section">
        <h3>{t('account.tickets', { count: account.tickets.length })}</h3>
        {account.tickets.length === 0 ? (
          <p className="account-empty">{t('account.noTickets', { cost: TICKET_COST })}</p>
        ) : (
          <ul className="ticket-list">
            {account.tickets.map((ticket) => (
              <li key={ticket.number} className="ticket">
                <span className="ticket-event">{t('account.ticketEvent')}</span>
                <span className="ticket-number">{ticket.number}</span>
                <span className="ticket-prize">{t('account.ticketPrize')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="account-section">
        <h3>{t('account.history')}</h3>
        {account.history.length === 0 ? (
          <p className="account-empty">{t('account.noHistory')}</p>
        ) : (
          <ul className="history-list">
            {account.history.map((entry, index) => (
              <li key={`${entry.at}-${index}`}>
                <span>
                  {entry.type === 'earn'
                    ? t('account.historyOrder', { id: entry.orderId })
                    : t('account.historyTickets', { count: entry.tickets })}
                  <small>{formatDateTime(entry.at, locale)}</small>
                </span>
                <strong className={entry.points >= 0 ? 'plus' : 'minus'}>
                  {entry.points >= 0 ? `+${entry.points}` : entry.points}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button type="button" className="account-back" onClick={onBack}>
        {t('common.backToBuilder')}
      </button>
      <DevTools />
    </div>
  );
}

export default AccountPage;
