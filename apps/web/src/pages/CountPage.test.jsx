import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import CountPage from './CountPage.jsx';

const today = new Date().toISOString();

vi.mock('../lib/api.js', () => ({
  api: {
    listIngredients: vi.fn(async () => [
      { id: 'a', name: 'Salmon', category: 'fish', unit: 'kg', area: 'fridge', minLevel: 2 },
      { id: 'b', name: 'Nori', category: 'dry', unit: 'packs', area: 'dry', minLevel: 3 },
    ]),
    getStock: vi.fn(async () => [
      { ingredientId: 'a', quantity: 4, countedAt: today, low: false },
      { ingredientId: 'b', quantity: null, countedAt: null, low: false },
    ]),
    createCount: vi.fn(),
  },
}));

describe('CountPage', () => {
  it('says when each ingredient was last counted', async () => {
    render(
      <MemoryRouter>
        <CountPage />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/counted today/)).toBeInTheDocument();
    expect(screen.getByText(/never counted/)).toBeInTheDocument();
  });

  it('only lists real changes in the review', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CountPage />
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole('button', { name: /Review count/ }));
    expect(await screen.findByText(/Nothing changed since the last count/)).toBeInTheDocument();
    expect(screen.getByText(/1 unchanged/)).toBeInTheDocument();
  });
});
