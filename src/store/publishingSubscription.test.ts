import { expect, it, jest } from '@jest/globals';
import reducer, { fetchSubscription, refreshUserData, setSubscription, Subscription } from './authSlice';
import { hasPublishingAccess } from '../config/publishing';

jest.mock('../utils/axiosConfig', () => ({}));
jest.mock('axios', () => ({}));

const grant: Subscription = { tier: 'premium', status: 'active', accessSource: 'complimentary' };

it('keeps an ongoing complimentary grant usable after sign-in, OAuth redirect and refresh', () => {
  for (const action of [
    setSubscription(grant),
    { type: refreshUserData.fulfilled.type, payload: { user: { subscription: grant } } },
    { type: fetchSubscription.fulfilled.type, payload: grant },
  ]) {
    expect(hasPublishingAccess(reducer(undefined, action).subscription)).toBe(true);
  }
});

it('never opens publishing for expired, invalid, unverified or held plans', () => {
  for (const plan of [
    { ...grant, currentPeriodEnd: 1 }, { ...grant, currentPeriodEnd: 0 },
    { ...grant, currentPeriodEnd: -1 }, { ...grant, accessHold: 'refund' },
    { ...grant, accessSource: undefined }, { ...grant, status: 'cancelled' },
  ]) {
    expect(hasPublishingAccess(reducer(undefined, setSubscription(plan)).subscription)).toBe(false);
  }
});
