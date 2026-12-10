import { useState } from 'react';
import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PinPad from './PinPad.jsx';

function Harness() {
  const [pin, setPin] = useState('');
  return (
    <>
      <PinPad value={pin} onChange={setPin} />
      <output>{pin}</output>
    </>
  );
}

describe('PinPad', () => {
  test('taps digits, stops at four, and deletes', () => {
    render(<Harness />);
    for (const digit of ['2', '5', '8', '0']) fireEvent.click(screen.getByRole('button', { name: digit }));
    expect(screen.getByRole('status')).toHaveTextContent('2580');
    expect(screen.getByRole('button', { name: '1' })).toBeDisabled();
    expect(screen.getByRole('img')).toHaveAccessibleName('PIN: 4 of 4 digits entered');
    fireEvent.click(screen.getByRole('button', { name: 'Delete last digit' }));
    expect(screen.getByRole('status')).toHaveTextContent('258');
  });

  test('takes digits from a keyboard', () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: '7' });
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    expect(screen.getByRole('status')).toHaveTextContent('7');
  });
});
