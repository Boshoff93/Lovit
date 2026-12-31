import { platformNames } from '../config/publishing';

export interface SocialAccount {
  accountId: string;
  platform: string;
  accountName?: string;
  username?: string;
  avatarUrl?: string;
  connectedAt?: string;
}

// Old partial records can contain only an ID and timestamp. They are not destinations.
export function publishingAccounts(accounts: SocialAccount[]): SocialAccount[] {
  return accounts.flatMap(account => {
    if (!account) return [];
    const platform = typeof account.platform === 'string' ? account.platform.trim().toLowerCase() : '';
    const canonical = platform === 'x' ? 'twitter' : platform;
    return typeof account.accountId === 'string' && account.accountId.trim() && Object.prototype.hasOwnProperty.call(platformNames, canonical)
      ? [{ ...account, platform: canonical }] : [];
  });
}

export function socialAccountResponse(response: { accounts?: SocialAccount[]; threadsEnabled?: boolean }) {
  return { ...response, accounts: publishingAccounts(response.accounts || []) };
}
