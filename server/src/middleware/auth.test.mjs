import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { requireRole } = require('./auth.js');

describe('requireRole', () => {
  it('allows a user with an allowed role', () => {
    const next = vi.fn();
    requireRole('organizer')({ user: { role: 'organizer' } }, {}, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects a user with a different role', () => {
    const next = vi.fn();
    requireRole('organizer')({ user: { role: 'volunteer' } }, {}, next);
    expect(next.mock.calls[0][0]).toMatchObject({ status: 403, message: 'Forbidden' });
  });

  it('requires authentication', () => {
    const next = vi.fn();
    requireRole('organizer')({}, {}, next);
    expect(next.mock.calls[0][0]).toMatchObject({ status: 401, message: 'Authentication required' });
  });
});
