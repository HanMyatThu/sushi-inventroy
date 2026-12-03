import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IngredientList from './IngredientList.jsx';

const salmon = { id: 's', name: 'Salmon', category: 'fish', unit: 'kg', minLevel: 4 };

describe('IngredientList stock column', () => {
  it('says when an ingredient was never counted or delivered', () => {
    render(<IngredientList ingredients={[salmon]} stock={{}} />);
    expect(screen.getByText('Not counted')).toBeInTheDocument();
  });

  it('shows stock that came only from deliveries without a count date', () => {
    render(<IngredientList ingredients={[salmon]} stock={{ s: { quantity: 5, countedAt: null } }} />);
    expect(screen.getByText('5 kg')).toBeInTheDocument();
    expect(screen.getByText('not counted yet')).toBeInTheDocument();
    expect(screen.queryByText(/1970/)).not.toBeInTheDocument();
  });

  it('marks low stock and shows when it was counted', () => {
    const countedAt = new Date().toISOString();
    render(<IngredientList ingredients={[salmon]} stock={{ s: { quantity: 2, countedAt } }} />);
    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('counted today')).toBeInTheDocument();
  });
});
