import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchOAuthProviders, oauthStartUrl, type OAuthProviders } from '../lib/authApi';

type Props = {
  syncStatus: string | null;
  syncing: boolean;
  onPushNow: () => void;
  onPullFromServer: () => void;
  defaultDisplayName: string;
};

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function ProfileAccountPanel({
  syncStatus,
  syncing,
  onPushNow,
  onPullFromServer,
  defaultDisplayName,
}: Props) {
  const { user, loading, apiAvailable, login, register, logout } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [providers, setProviders] = useState<OAuthProviders>({ google: false, github: false });
  const [oauthHint] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('oauth_error'),
  );

  useEffect(() => {
    void fetchOAuthProviders().then(setProviders);
  }, []);

  if (!apiAvailable) {
    return (
      <section className="panel panel--soft profile-account" aria-labelledby="profile-account-title">
        <h2 id="profile-account-title" className="section-title">
          Облачный аккаунт
        </h2>
        <p className="profile-account__hint">
          Для входа и синхронизации нужен URL API (<code>VITE_API_URL</code> на Vercel). Локально работает через{' '}
          <code>/api</code>.
        </p>
      </section>
    );
  }

  const validate = (): boolean => {
    let ok = true;
    const nextEmail = email.trim();
    if (!nextEmail) {
      setEmailError('Укажите email');
      ok = false;
    } else if (!isValidEmail(nextEmail)) {
      setEmailError('Укажите корректный email');
      ok = false;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError('Укажите пароль');
      ok = false;
    } else if (mode === 'register' && password.length < 8) {
      setPasswordError('Пароль не короче 8 символов');
      ok = false;
    } else {
      setPasswordError(null);
    }
    return ok;
  };

  const submit = async () => {
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password, displayName.trim() || undefined);
      }
      setPassword('');
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <section className="panel panel--soft profile-account">
        <p className="profile-account__hint">Проверяем сессию…</p>
      </section>
    );
  }

  if (user) {
    return (
      <section className="panel panel--soft profile-account" aria-labelledby="profile-account-title">
        <h2 id="profile-account-title" className="section-title">
          Облачный аккаунт
        </h2>
        <p className="profile-account__email">
          {user.email}
          <span className="profile-account__badge">В сети</span>
        </p>
        <p className="profile-account__hint">
          Прогресс, имя, «Продолжить», статистика и дневная цель автоматически сохраняются на сервере (с задержкой ~2 с
          после изменений).
        </p>
        <div className="profile-account__actions">
          <button type="button" className="btn btn--ghost btn--ghost-inset" disabled={syncing} onClick={onPushNow}>
            Отправить сейчас
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--ghost-inset"
            disabled={syncing}
            onClick={() => void onPullFromServer()}
          >
            Загрузить с сервера
          </button>
          <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={logout}>
            Выйти
          </button>
        </div>
        {syncStatus ? (
          <p className="profile-account__status" role="status">
            {syncStatus}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section className="panel panel--soft profile-account" aria-labelledby="profile-account-title">
      <h2 id="profile-account-title" className="section-title">
        Облачный аккаунт
      </h2>
      <p className="profile-account__hint">
        Вход по email — прогресс синхронизируется между телефоном и компьютером. Без аккаунта данные остаются только в
        браузере (можно скачать JSON ниже).
      </p>
      {providers.google || providers.github ? (
        <div className="profile-oauth">
          {providers.google ? (
            <button
              type="button"
              className="btn btn--ghost btn--ghost-inset"
              onClick={() => {
                const url = oauthStartUrl('google');
                if (url) window.location.href = url;
              }}
            >
              Войти через Google
            </button>
          ) : null}
          {providers.github ? (
            <button
              type="button"
              className="btn btn--ghost btn--ghost-inset"
              onClick={() => {
                const url = oauthStartUrl('github');
                if (url) window.location.href = url;
              }}
            >
              Войти через GitHub
            </button>
          ) : null}
        </div>
      ) : (
        <p className="profile-oauth__hint">
          Вход через Google и GitHub появится, когда на сервере зададут ключи OAuth. Пока можно войти по email.
        </p>
      )}
      {oauthHint ? (
        <p className="profile-account__error" role="alert">
          {oauthHint}
        </p>
      ) : null}
      <div className="profile-account__tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'profile-account__tab profile-account__tab--active' : 'profile-account__tab'}
          onClick={() => {
            setMode('login');
            setEmailError(null);
            setPasswordError(null);
            setFormError(null);
          }}
        >
          Вход
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={mode === 'register' ? 'profile-account__tab profile-account__tab--active' : 'profile-account__tab'}
          onClick={() => {
            setMode('register');
            setEmailError(null);
            setPasswordError(null);
            setFormError(null);
          }}
        >
          Регистрация
        </button>
      </div>
      <form
        className="profile-account__form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {mode === 'register' ? (
          <label className="field field--flush">
            <span className="field__label">Имя</span>
            <input
              className="field__input field__input--inset"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              autoComplete="nickname"
            />
          </label>
        ) : null}
        <label className="field field--flush">
          <span className="field__label">Email</span>
          <input
            className="field__input field__input--inset"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            autoComplete="email"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'profile-email-error' : undefined}
          />
          {emailError ? (
            <span id="profile-email-error" className="profile-account__error" role="alert">
              {emailError}
            </span>
          ) : null}
        </label>
        <label className="field field--flush">
          <span className="field__label">Пароль</span>
          <input
            className="field__input field__input--inset"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(null);
            }}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? 'profile-password-error' : undefined}
          />
          {passwordError ? (
            <span id="profile-password-error" className="profile-account__error" role="alert">
              {passwordError}
            </span>
          ) : null}
        </label>
        {formError ? (
          <p className="profile-account__error" role="alert">
            {formError}
          </p>
        ) : null}
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
      </form>
    </section>
  );
}
