import { useEffect, useState } from 'react';
import OfflineNotice from '../components/OfflineNotice.jsx';
import PinPad from '../components/PinPad.jsx';
import { api } from '../lib/api.js';
import LanguageSwitch from '../components/LanguageSwitch.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useLanguage } from '../lib/i18n.jsx';

// Tap your name, then type your 4-digit PIN. It signs in on the fourth digit.
function SignIn() {
  const { signedIn } = useAuth();
  const { t } = useLanguage();
  const [people, setPeople] = useState(null);
  const [picked, setPicked] = useState(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .signInList()
      .then(({ staff }) => setPeople(staff))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!picked || pin.length !== 4) return;
    setBusy(true);
    api
      .signIn(picked.id, pin)
      .then(signedIn)
      .catch((err) => {
        setError(err.message);
        setPin('');
        setBusy(false);
      });
  }, [picked, pin, signedIn]);

  if (picked) {
    return (
      <>
        <h1 className="signin-title">{t('Hi {name}', { name: picked.name })}</h1>
        <p className="muted">{t('Enter your PIN')}</p>
        {error && (
          <p className="alert" role="alert">
            {t(error)}
          </p>
        )}
        <PinPad value={pin} onChange={setPin} disabled={busy} />
        <button
          type="button"
          className="link-button signin-back"
          onClick={() => {
            setPicked(null);
            setPin('');
            setError(null);
          }}
        >
          {t('Not {name}?', { name: picked.name })}
        </button>
      </>
    );
  }

  return (
    <>
      <h1 className="signin-title">{t('Who is this?')}</h1>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {!people ? (
        !error && <p className="muted">{t('Loading…')}</p>
      ) : (
        <ul className="signin-people">
          {people.map((person) => (
            <li key={person.id}>
              <button type="button" className="signin-person" onClick={() => setPicked(person)}>
                <span className="signin-avatar" aria-hidden="true">
                  {person.name.slice(0, 1).toUpperCase()}
                </span>
                {person.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// First run: whoever sets the app up becomes the owner.
function Setup() {
  const { signedIn } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      signedIn(await api.setupOwner({ name, pin }));
    } catch (err) {
      setError(err.fields ? Object.values(err.fields)[0] : err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="signin-setup">
      <h1 className="signin-title">{t('Welcome')}</h1>
      <p className="muted">
        {t('Set up the owner account first. The owner adds staff, sets menu prices and sees the activity log.')}
      </p>
      <label className="field">
        <span className="field-label">{t('Your name')}</span>
        <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
      </label>
      <p className="field-label">{t('Choose a 4-digit PIN')}</p>
      <PinPad value={pin} onChange={setPin} disabled={busy} />
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button-primary" disabled={busy || pin.length !== 4 || !name.trim()}>
        {t('Create owner account')}
      </button>
    </form>
  );
}

export default function SignInPage() {
  const { status, retry } = useAuth();
  const { t } = useLanguage();
  return (
    <div className="signin">
      <OfflineNotice />
      <div className="signin-logo" aria-hidden="true">
        🍣
      </div>
      {status === 'setup' ? (
        <Setup />
      ) : status === 'error' ? (
        <>
          <p className="alert" role="alert">
            {t('Cannot reach the server.')}
          </p>
          <button type="button" className="button button-primary" onClick={retry}>
            {t('Try again')}
          </button>
        </>
      ) : (
        <SignIn />
      )}
      <LanguageSwitch />
    </div>
  );
}
