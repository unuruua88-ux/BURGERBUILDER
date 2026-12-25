import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { useLang } from '../i18n';
import './auth.css';

// Firebase-ийн алдааны кодыг орчуулгын түлхүүр болгоно
const ERROR_KEYS = {
  'auth/invalid-email': 'auth.err.invalidEmail',
  'auth/email-already-in-use': 'auth.err.emailInUse',
  'auth/weak-password': 'auth.err.weakPassword',
  'auth/invalid-credential': 'auth.err.wrongCredentials',
  'auth/wrong-password': 'auth.err.wrongCredentials',
  'auth/user-not-found': 'auth.err.wrongCredentials',
  'auth/too-many-requests': 'auth.err.tooMany',
  'auth/network-request-failed': 'auth.err.network',
  'auth/operation-not-allowed': 'auth.err.notEnabled',
};

export const authErrorKey = (error) => ERROR_KEYS[error?.code] || 'auth.err.generic';

// Бүртгэлтэй хэрэглэгч имэйл, нууц үгээр нэвтэрнэ
export default function LoginPage({ notice, onGoRegister }) {
  const { t } = useLang();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email')).trim();
    const password = String(data.get('password'));

    setError('');
    setLoading(true);
    try {
      // Амжилттай бол onAuthStateChanged-ээр App дараагийн хуудас руу шилжүүлнэ
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error('Error logging in:', err);
      setError(authErrorKey(err));
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <h2>{t('auth.loginTitle')}</h2>
      {notice && <p className="auth-notice">{t(notice)}</p>}
      {!isFirebaseConfigured && <p className="auth-error">{t('auth.notConfigured')}</p>}
      <form onSubmit={onSubmit}>
        <label htmlFor="login-email">{t('auth.email')}</label>
        <input type="email" name="email" id="login-email" autoComplete="email" required />

        <label htmlFor="login-password">{t('auth.password')}</label>
        <input
          type="password"
          name="password"
          id="login-password"
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="auth-error" role="alert">
            {t(error)}
          </p>
        )}
        <button type="submit" disabled={loading || !isFirebaseConfigured}>
          {loading ? t('auth.wait') : t('auth.loginBtn')}
        </button>
      </form>
      <p className="auth-switch">
        {t('auth.noAccount')}{' '}
        <button type="button" className="auth-link" onClick={onGoRegister}>
          {t('auth.registerBtn')}
        </button>
      </p>
    </section>
  );
}
