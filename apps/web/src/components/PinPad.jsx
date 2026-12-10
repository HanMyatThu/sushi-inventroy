import { useEffect } from 'react';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

// Four dots and a big number pad. Typing on a keyboard works too.
export default function PinPad({ value, onChange, disabled, label = 'PIN' }) {
  useEffect(() => {
    function onKey(event) {
      if (disabled) return;
      if (/^\d$/.test(event.key) && value.length < 4) onChange(value + event.key);
      else if (event.key === 'Backspace') onChange(value.slice(0, -1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [value, onChange, disabled]);

  return (
    <div className="pin">
      <div className="pin-dots" role="img" aria-label={`${label}: ${value.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < value.length ? 'pin-dot filled' : 'pin-dot'} />
        ))}
      </div>
      <div className="pin-pad">
        {KEYS.map((key) =>
          key === '' ? (
            <span key="spacer" />
          ) : (
            <button
              key={key}
              type="button"
              className="pin-key"
              disabled={disabled || (key !== '⌫' && value.length >= 4)}
              aria-label={key === '⌫' ? 'Delete last digit' : key}
              onClick={() => onChange(key === '⌫' ? value.slice(0, -1) : value + key)}
            >
              {key}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
