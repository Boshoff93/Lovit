import React from 'react';
import { render, screen } from '@testing-library/react';
import EngagementAnalyticsPage from './EngagementAnalyticsPage';
import api from '../utils/axiosConfig';
jest.mock('../services/api', () => ({ threadsApi: { getAuthUrl: jest.fn() } }));
jest.mock('../utils/axiosConfig', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('react-redux', () => ({
  useSelector: (select: any) => select({ auth: { user: { userId: 'alice' } } }),
}));
jest.mock('react-router-dom', () => ({
  useParams: () => ({ platform: 'threads' }),
  useSearchParams: () => {
    const [params, setParams] = require('react').useState(() => new URLSearchParams());
    return [
      params,
      (next: any) => setParams(typeof next === 'function' ? next(params) : new URLSearchParams(next)),
    ];
  },
  Link: ({ children, to, ...props }: any) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
jest.mock('../store/apiSlice', () => ({
  useGetSocialAccountsQuery: () => ({
    data: {
      accounts: [
        {
          accountId: 'one',
          platform: 'threads',
          accountName: 'Account one',
          avatarUrl: 'https://images.example.com/one.jpg',
        },
        { accountId: 'two', platform: 'threads', accountName: 'Account two' },
      ],
    },
  }),
}));
jest.mock('recharts', () => ({
  ResponsiveContainer: () => null,
  CartesianGrid: () => null,
  Line: () => null,
  LineChart: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));
test('insights consent uses the Threads flow without requiring a Facebook Page', async () => {
  (api.get as jest.Mock).mockRejectedValue({
    response: { data: { code: 'ANALYTICS_PERMISSION_REQUIRED', error: 'Enable access' } },
  });
  render(<EngagementAnalyticsPage />);
  expect(await screen.findByRole('button', { name: 'Continue with Threads' })).toBeInTheDocument();
  expect(screen.queryByText(/professional account/i)).not.toBeInTheDocument();
});
test('labels profile views independently and lists all six post metrics including zero replies', async () => {
  const post = { id: '88', title: 'Watch', views: 42, likes: 2, comments: 0, shares: 3, quotes: 1, reposts: 4 };
  (api.get as jest.Mock).mockImplementation(async (url: string) => ({
    data: url.endsWith('/summary')
      ? {
          accountId: 'one',
          followers: 13,
          updatedAt: new Date().toISOString(),
          postCount: 1,
          posts: [post],
          totals: {},
          insights: {
            status: 'available',
            window: { since: '2026-12-01', until: '2026-12-08' },
            daily: { label: 'Profile views each day', points: [] },
            metrics: { views: { value: 84 }, interactions: { value: 0 } },
            limitations: [],
          },
        }
      : { posts: [post], totals: {}, paging: { hasMore: false, nextCursor: null } },
  }));
  render(<EngagementAnalyticsPage />);
  expect(await screen.findByText('Profile views')).toBeInTheDocument();
  for (const count of ['42 views', '0 replies', '4 reposts', '1 quote', '3 shares'])
    expect(await screen.findByText(count)).toBeInTheDocument();
});
