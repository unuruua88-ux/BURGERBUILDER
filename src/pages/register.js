import React, { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { useLang } from '../i18n';
import { authErrorKey } from './login';
import './auth.css';

// Шинэ хэрэглэгч бүртгэх: имэйл + нууц үг + харагдах нэр
export default function RegisterPage({ notice, onRegistered, onGoLogin }) {
  const { t } = useLang();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const email = form.email.value.trim();
    const password = form.password.value;
    const displayName = form.displayName.value.trim();

    setError('');
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) await updateProfile(cred.user, { displayName });
      onRegistered(cred.user);
    } catch (err) {
      console.error('Error registering user:', err);
      setError(authErrorKey(err));
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <h2>{t('auth.registerTitle')}</h2>
      {notice && <p className="auth-notice">{t(notice)}</p>}
      {!isFirebaseConfigured && <p className="auth-error">{t('auth.notConfigured')}</p>}
      <form onSubmit={onSubmit}>
        <label htmlFor="register-email">{t('auth.email')}</label>
        <input type="email" name="email" id="register-email" autoComplete="email" required />

        <label htmlFor="register-password">{t('auth.password')}</label>
        <input
          type="password"
          name="password"
          id="register-password"
          autoComplete="new-password"
          minLength={6}
          required
        />
        <small>{t('auth.passwordHint')}</small>

        <label htmlFor="register-name">{t('auth.displayName')}</label>
        <input type="text" name="displayName" id="register-name" autoComplete="name" required />

        {error && (
          <p className="auth-error" role="alert">
            {t(error)}
          </p>
        )}
        <button type="submit" disabled={loading || !isFirebaseConfigured}>
          {loading ? t('auth.wait') : t('auth.registerBtn')}
        </button>
      </form>
      <p className="auth-switch">
        {t('auth.haveAccount')}{' '}
        <button type="button" className="auth-link" onClick={onGoLogin}>
          {t('auth.loginBtn')}
        </button>
      </p>
    </section>
  );
}
