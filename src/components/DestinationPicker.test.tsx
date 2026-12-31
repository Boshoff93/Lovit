import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import DestinationPicker from './DestinationPicker';
import { publishingAccounts, socialAccountResponse } from '../utils/socialAccounts';

test('account normalization preserves the Threads feature flag and valid destinations', () => {
  const threads = { accountId: 'th-1', platform: 'threads' };
  expect(socialAccountResponse({ threadsEnabled: true, accounts: [threads, { accountId: '', platform: 'youtube' }] }))
    .toEqual({ threadsEnabled: true, accounts: [threads] });
  expect(socialAccountResponse({ threadsEnabled: false })).toEqual({ threadsEnabled: false, accounts: [] });
});

test('incomplete old records never become selectable destinations while real LinkedIn remains available', () => {
  const onToggle = jest.fn();
  const accounts = [{ accountId: '743c2e31' }, { accountId: 'linkedin-account', platform: 'linkedin', accountName: 'Fable' }, { accountId: 'youtube-account', platform: 'youtube', accountName: 'Fable' }];
  render(<DestinationPicker accounts={accounts as any} selectedIds={[]} disabled={false} onToggle={onToggle} />);
  expect(screen.queryByText('743c2e31')).not.toBeInTheDocument();
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  fireEvent.click(screen.getByRole('checkbox', { name: 'LinkedIn · Fable' }));
  expect(onToggle).toHaveBeenCalledWith('linkedin-account', true);
});
test('platform aliases normalize once at the query boundary and unknown rows are excluded', () => {
  expect(publishingAccounts([{ accountId: 'one', platform: ' X ' }, { accountId: 'two', platform: 'LinkedIn' }, { accountId: 'three', platform: 'constructor' }]).map(a => a.platform)).toEqual(['twitter', 'linkedin']);
});
