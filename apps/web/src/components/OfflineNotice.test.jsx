import { act, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import OfflineNotice from './OfflineNotice.jsx';
import { CONNECTION } from '../lib/api.js';

const send = (online) => act(() => window.dispatchEvent(new CustomEvent(CONNECTION, { detail: { online } })));

describe('OfflineNotice', () => {
  test('shows while the server cannot be reached and hides when it is back', () => {
    render(<OfflineNotice />);
    expect(screen.queryByRole('alert')).toBeNull();
    send(false);
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach the server');
    send(true);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
