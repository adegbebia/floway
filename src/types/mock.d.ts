import type { User, Vehicle, Account, Transaction, Passage, Notification, Tariff, TollSite, Statistics } from '@/types';

export interface MockData {
  users: User[];
  vehicles: Vehicle[];
  accounts: Account[];
  transactions: Transaction[];
  passages: Passage[];
  notifications: Notification[];
  tariffs: Tariff[];
  tollSites: TollSite[];
  statistics: Statistics;
  auth: {
    access_token: string;
    refresh_token: string;
    user: User;
  };
}

declare module '*.json' {
  const value: MockData;
  export default value;
}