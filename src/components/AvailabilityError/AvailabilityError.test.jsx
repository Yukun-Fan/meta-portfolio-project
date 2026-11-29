import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AvailabilityError from './AvailabilityError.jsx';

describe('AvailabilityError', () => {
  it('announces the failure as an alert', () => {
    render(<AvailabilityError message="We could not load the available times." />);

    expect(screen.getByRole('alert')).toHaveTextContent(/could not load the available times/i);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('offers a retry button that calls back', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<AvailabilityError message="We could not load the times." onRetry={onRetry} />);
    await user.click(screen.getByRole('button', { name: /try loading the times again/i }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
