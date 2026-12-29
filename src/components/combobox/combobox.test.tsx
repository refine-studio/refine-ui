import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field';
import { Combobox } from './combobox';

const OPTIONS = [
  { label: 'Design system library', value: 'PIL-101' },
  { label: 'Weekly sync', value: 'PIL-87' },
];

interface FormProps {
  'aria-label'?: string;
  disabled?: boolean;
  error?: string;
  initialValue?: string | null;
}

/**
 * A form with the combobox in a field between two plain inputs.
 */
const Form = ({ 'aria-label': ariaLabel, disabled, error, initialValue = null }: FormProps) => {
  const [value, setValue] = useState(initialValue);

  return (
    <form>
      <input aria-label="Before" />
      <Field disabled={disabled} required>
        <FieldLabel>Ticket</FieldLabel>
        <Combobox aria-label={ariaLabel} onValueChange={setValue} options={OPTIONS} value={value} />
        <FieldDescription>The hours count here.</FieldDescription>
        <FieldError>{error}</FieldError>
      </Field>
      <input aria-label="After" />
    </form>
  );
};

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
  Element.prototype.scrollIntoView = () => {};
});

afterEach(cleanup);

describe('Combobox in a Field', () => {
  it('takes its name, help text and error from the field', () => {
    render(<Form error="Pick a ticket." />);
    const input = screen.getByRole('combobox', { description: 'The hours count here. Pick a ticket.', name: 'Ticket' });

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(document.getElementById(input.getAttribute('aria-errormessage') ?? '')?.textContent).toBe('Pick a ticket.');
  });

  it('names a picked value by the label and the value, and keeps the error on it', () => {
    render(<Form error="This ticket is closed." initialValue="PIL-101" />);

    screen.getByRole('button', {
      description: 'The hours count here. This ticket is closed.',
      name: 'Ticket Design system library',
    });
  });

  it('lets an aria-label outrank the label of the field', () => {
    render(<Form aria-label="Jira ticket" />);

    screen.getByRole('combobox', { name: 'Jira ticket' });
  });

  it('moves the cursor into the input on a click on the label, with and without a value', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Form />);
    await user.click(screen.getByText('Ticket'));
    expect(document.activeElement).toBe(screen.getByRole('combobox'));
    unmount();

    render(<Form initialValue="PIL-101" />);
    await user.click(screen.getByText('Ticket'));
    expect(document.activeElement).toBe(screen.getByRole('combobox'));
  });

  it('is disabled by the field', () => {
    const { unmount } = render(<Form disabled />);
    expect(screen.getByRole('combobox')).toHaveProperty('disabled', true);
    unmount();

    render(<Form disabled initialValue="PIL-101" />);
    expect(screen.getByRole('button', { name: 'Ticket Design system library' })).toHaveProperty('disabled', true);
  });

  it('keeps the cursor in the form after a pick by keyboard', async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByLabelText('Before'));
    await user.tab();
    await user.keyboard('{ArrowDown}weekly{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ticket Weekly sync' }));

    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('After'));
  });

  it('keeps the cursor on the value after Escape', async () => {
    const user = userEvent.setup();
    render(<Form initialValue="PIL-101" />);
    await user.click(screen.getByText('Design system library'));
    expect(document.activeElement).toBe(screen.getByRole('combobox'));
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ticket Design system library' }));
  });

  it('reopens the list with Enter on the value', async () => {
    const user = userEvent.setup();
    render(<Form initialValue="PIL-101" />);
    screen.getByRole('button', { name: 'Ticket Design system library' }).focus();
    await user.keyboard('{Enter}weekly{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ticket Weekly sync' }));
  });

  it('clears the value with Backspace and returns to the input', async () => {
    const user = userEvent.setup();
    render(<Form initialValue="PIL-101" />);
    screen.getByRole('button', { name: 'Ticket Design system library' }).focus();
    await user.keyboard('{Backspace}weekly');
    expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Ticket' }));
    expect(screen.getByRole('combobox')).toHaveProperty('value', 'weekly');
  });
});

describe('Combobox without a Field', () => {
  it('takes its name from the aria-label and is optional', () => {
    render(<Combobox aria-label="Ticket" onValueChange={() => {}} options={OPTIONS} value={null} />);
    const input = screen.getByRole('combobox', { name: 'Ticket' });

    expect(input.hasAttribute('aria-required')).toBe(false);
  });
});
