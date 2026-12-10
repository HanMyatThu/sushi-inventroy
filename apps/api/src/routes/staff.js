import { Router } from 'express';
import { validateStaff } from '@sushi/shared';

const invalid = (res, fields, status = 400) => res.status(status).json({ error: 'Invalid staff account', fields });
const duplicateName = { name: 'Someone already has this name. Add an initial.' };

export function staffRouter(staff, sessions) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(staff.list());
  });

  router.post('/', (req, res) => {
    const { value, errors } = validateStaff(req.body);
    if (!value) return invalid(res, errors);
    if (staff.findIdByName(value.name)) return invalid(res, duplicateName, 409);
    return res.status(201).json(staff.create(value));
  });

  // Edit name, role or PIN (empty PIN keeps the old one), or switch someone
  // off with active: false. Accounts are never deleted, so history keeps names.
  router.put('/:id', (req, res) => {
    const current = staff.get(req.params.id);
    if (!current) return res.status(404).json({ error: 'Staff account not found' });
    const { value, errors } = validateStaff(req.body, { pinRequired: false });
    if (!value) return invalid(res, errors);
    const same = staff.findIdByName(value.name);
    if (same && same !== current.id) return invalid(res, duplicateName, 409);
    const active = req.body.active !== false;
    const stillOwner = value.role === 'owner' && active;
    if (current.role === 'owner' && current.active && !stillOwner && staff.otherOwners(current.id) === 0) {
      return invalid(res, { role: 'Keep at least one owner, so someone can manage staff.' });
    }
    const updated = staff.update(current.id, { ...value, active });
    // A new PIN or a switched-off account signs that person out everywhere.
    if (value.pin || !active) sessions.removeForStaff(current.id);
    return res.json(updated);
  });

  return router;
}
