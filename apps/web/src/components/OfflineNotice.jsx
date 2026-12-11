import { useEffect, useState } from 'react';
import { CONNECTION, api } from '../lib/api.js';
import { apiBase } from '../lib/apiBase.js';
import { useLanguage } from '../lib/i18n.jsx';

// A bar across the top when the server cannot be reached, so nobody keeps
// counting into a screen that cannot save. It checks again every 15 seconds.
export default function OfflineNotice() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const onChange = (event) => setOffline(!event.detail.online);
    window.addEventListener(CONNECTION, onChange);
    return () => window.removeEventListener(CONNECTION, onChange);
  }, []);

  useEffect(() => {
    if (!offline) return undefined;
    const timer = setInterval(() => api.me().catch(() => {}), 15000);
    return () => clearInterval(timer);
  }, [offline]);

  if (!offline) return null;
  const desktop = Boolean(window.sushiDesktop);
  return (
    <div className="offline" role="alert">
      <strong>{t('Offline')}</strong> {t('Cannot reach the server. Changes will not be saved until it is back.')}
      {desktop && (
        <span> {t('Server: {url}. Change it in File › Settings.', { url: apiBase() || 'http://localhost:4000' })}</span>
      )}
    </div>
  );
}
