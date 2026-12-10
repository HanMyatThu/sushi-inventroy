import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SIGNED_OUT, api, keepToken } from './api.js';

const AuthContext = createContext({ staff: null, isOwner: true, signOut: () => {} });

// Who is signed in. `status` is loading, setup (no accounts yet), signin or ready.
export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [staff, setStaff] = useState(null);

  const check = useCallback(() => {
    api
      .me()
      .then(({ staff: person }) => {
        setStaff(person);
        setStatus('ready');
      })
      .catch((err) => {
        setStaff(null);
        setStatus(err.status === 401 ? (err.data?.setup ? 'setup' : 'signin') : 'error');
      });
  }, []);

  useEffect(() => {
    check();
    const onSignedOut = () => {
      setStaff(null);
      setStatus('signin');
    };
    window.addEventListener(SIGNED_OUT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT, onSignedOut);
  }, [check]);

  const signedIn = useCallback(({ staff: person, token }) => {
    keepToken(token);
    setStaff(person);
    setStatus('ready');
  }, []);

  const signOut = useCallback(async () => {
    await api.signOut().catch(() => {});
    keepToken(null);
    setStaff(null);
    setStatus('signin');
  }, []);

  const value = useMemo(
    () => ({ status, staff, isOwner: staff?.role === 'owner', signedIn, signOut, retry: check }),
    [status, staff, signedIn, signOut, check],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
