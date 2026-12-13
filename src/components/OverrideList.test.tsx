import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OverrideList } from './OverrideList';
import type { Override } from '../types/index';

const TODAY = '2026-12-12';

const OVERRIDES: Override[] = [
  {
    id: 1,
    prayer: 'isha',
    overrideType: 'FIXED',
    value: '19:30',
    startDate: '2026-12-12',
    endDate: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 2,
    prayer: 'fajr',
    overrideType: 'OFFSET',
    value: '+20',
    startDate: '2026-11-01',
    endDate: '2026-11-05',
  },
];

describe('OverrideList', () => {
  it('separates active/upcoming overrides from collapsed past overrides and formats 12h times', () => {
    render(
      <OverrideList overrides={OVERRIDES} today={TODAY} onUpdate={vi.fn()} onRemove={vi.fn()} />,
    );

    const activeRow = screen.getByTestId('override-row-1');
    expect(activeRow).toHaveTextContent('Active');
    expect(activeRow).toHaveTextContent('07:30 PM');
    expect(activeRow).not.toHaveTextContent('19:30');

    const pastSummary = screen.getByText('Past overrides (1)');
    const details = pastSummary.closest('details');
    expect(details).not.toHaveAttribute('open');
  });

  it('uses inline delete confirmation and surfaces deletion errors', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn().mockRejectedValueOnce(new Error('Network error'));

    render(
      <OverrideList
        overrides={[OVERRIDES[0]!]}
        today={TODAY}
        onUpdate={vi.fn()}
        onRemove={onRemove}
      />,
    );

    const row = screen.getByTestId('override-row-1');
    await user.click(within(row).getByRole('button', { name: /delete/i }));
    await user.click(within(row).getByRole('button', { name: 'Confirm' }));

    expect(onRemove).toHaveBeenCalledWith(1);
    expect(await screen.findByText('Network error')).toHaveAttribute('role', 'alert');
  });
});
