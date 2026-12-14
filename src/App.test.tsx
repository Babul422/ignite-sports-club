import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

// Keep these tests on the live join form, without starting video, WebGL,
// animation timelines or the admin page's database subscriptions.
vi.mock('./components/intro/CinematicLanding', () => ({ CinematicLanding: () => null }));
vi.mock('./components/AdminPanelPage', () => ({ AdminPanelPage: () => null }));
vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    matchMedia: () => ({ add: vi.fn(), revert: vi.fn() }),
  },
}));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { refresh: vi.fn() } }));

function formFields() {
  return {
    name: screen.getByRole('textbox', { name: 'FULL NAME' }),
    studentId: screen.getByRole('textbox', { name: 'STUDENT ID' }),
    email: screen.getByRole('textbox', { name: 'CAMPUS EMAIL' }),
  };
}

describe('join form', () => {
  it('requires all three identity fields before confirming an entry', async () => {
    const user = userEvent.setup();
    render(<App />);
    const fields = formFields();
    for (const field of Object.values(fields)) expect(field).toBeRequired();
    await user.click(screen.getByRole('button', { name: 'JOIN IGNITE SPORTS CLUB' }));
    expect(screen.queryByText(/Welcome,/)).not.toBeInTheDocument();
    expect(fields.name).toBeInvalid();
  });

  it('rejects a malformed email through native constraint validation', async () => {
    const user = userEvent.setup();
    render(<App />);
    const fields = formFields();
    await user.type(fields.name, 'Test Athlete');
    await user.type(fields.studentId, 'TEST-2026');
    await user.type(fields.email, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'JOIN IGNITE SPORTS CLUB' }));
    expect(fields.email).toBeInvalid();
    expect(screen.queryByText(/Welcome,/)).not.toBeInTheDocument();
  });

  it.each(['name', 'studentId'] as const)('does not confirm a whitespace-only %s', async (emptyField) => {
    render(<App />);
    const fields = formFields();
    for (const [name, field] of Object.entries(fields)) {
      fireEvent.change(field, { target: { value: name === emptyField ? '   ' : name === 'email' ? 'athlete@example.test' : 'Test Athlete' } });
    }
    // A synthetic submit also exercises the handler's own trim guard.
    fireEvent.submit(fields.name.closest('form')!);
    expect(screen.queryByText(/Welcome,/)).not.toBeInTheDocument();
    expect(fields.name).toBeInTheDocument();
  });

  it('confirms valid input and the selected sport', async () => {
    const user = userEvent.setup();
    render(<App />);
    const fields = formFields();
    await user.type(fields.name, 'Test Athlete');
    await user.type(fields.studentId, 'TEST-2026');
    await user.type(fields.email, 'athlete@example.test');
    await user.selectOptions(screen.getByRole('combobox', { name: 'PRIMARY SPORT' }), 'badminton');
    await user.click(screen.getByRole('button', { name: 'JOIN IGNITE SPORTS CLUB' }));
    const confirmation = screen.getByText(/Welcome,/);
    expect(confirmation).toHaveTextContent('Test Athlete');
    expect(confirmation).toHaveTextContent('BADMINTON');
    expect(screen.queryByRole('textbox', { name: 'FULL NAME' })).not.toBeInTheDocument();
  });
});
