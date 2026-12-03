import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import IngredientForm from './IngredientForm.jsx';

function setup(props = {}) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const onCancel = vi.fn();
  render(<IngredientForm onSubmit={onSubmit} onCancel={onCancel} {...props} />);
  return { onSubmit, onCancel, user: userEvent.setup() };
}

describe('IngredientForm', () => {
  it('sends a cleaned ingredient', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText('Name'), '  Salmon (fresh) ');
    await user.selectOptions(screen.getByLabelText('Unit'), 'kg');
    await user.type(screen.getByLabelText(/Minimum level/), '4');
    await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Salmon (fresh)',
      category: 'fish',
      unit: 'kg',
      area: 'fridge',
      supplierId: null,
      minLevel: 4,
    });
  });

  it('treats an empty minimum level as zero', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText('Name'), 'Nori sheets');
    await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ minLevel: 0 }));
  });

  it('shows an error and does not submit without a name', async () => {
    const { onSubmit, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows field errors from the server', async () => {
    const error = Object.assign(new Error('Invalid ingredient'), {
      fields: { name: 'An ingredient with this name already exists.' },
    });
    const { user } = setup({ onSubmit: vi.fn().mockRejectedValue(error) });
    await user.type(screen.getByLabelText('Name'), 'Wasabi');
    await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
    expect(await screen.findByText('An ingredient with this name already exists.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add ingredient' })).toBeEnabled();
  });

  it('starts from the ingredient being edited', () => {
    setup({
      initial: { id: '1', name: 'Wasabi', category: 'sauces', unit: 'g', minLevel: 250 },
      submitLabel: 'Save changes',
    });
    expect(screen.getByLabelText('Name')).toHaveValue('Wasabi');
    expect(screen.getByLabelText('Category')).toHaveValue('sauces');
    expect(screen.getByLabelText(/Minimum level \(g\)/)).toHaveValue(250);
  });

  it('asks for a second tap before deleting', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    const { user } = setup({
      initial: { id: '1', name: 'Wasabi', category: 'sauces', unit: 'g', minLevel: 0 },
      onDelete,
    });
    await user.click(screen.getByRole('button', { name: 'Delete ingredient' }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Tap again to delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('moves the area with the category until it is picked by hand', async () => {
    const { user } = setup();
    await user.selectOptions(screen.getByLabelText('Category'), 'dry');
    expect(screen.getByLabelText('Kept in')).toHaveValue('dry');
    await user.selectOptions(screen.getByLabelText('Kept in'), 'freezer');
    await user.selectOptions(screen.getByLabelText('Category'), 'drinks');
    expect(screen.getByLabelText('Kept in')).toHaveValue('freezer');
  });

  it('offers a usual supplier when there are suppliers', async () => {
    const { onSubmit, user } = setup({ suppliers: [{ id: 's1', name: 'Ocean Fresh' }] });
    await user.type(screen.getByLabelText('Name'), 'Tuna');
    await user.selectOptions(screen.getByLabelText('Usual supplier'), 's1');
    await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ supplierId: 's1' }));
  });

  it('cancels', async () => {
    const { onCancel, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalled();
  });
});
