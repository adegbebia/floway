import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Account, Transaction, PaginatedResponse, PaginationParams, User } from '@/types';

export const accountService = {
  async getBalance(): Promise<Account> {
    try {
      const response = await api.get(API_CONFIG.endpoints.account.balance);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async recharge(data: { amount: number; method: string }): Promise<Transaction> {
    try {
      const response = await api.post(API_CONFIG.endpoints.account.recharge, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getTransactions(params?: PaginationParams): Promise<PaginatedResponse<Transaction>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.account.transactions, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getProfile(): Promise<User> {
    try {
      const response = await api.get(API_CONFIG.endpoints.account.profile);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await api.put(API_CONFIG.endpoints.account.profile, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async setMinBalanceAlert(amount: number): Promise<Account> {
    try {
      const response = await api.put(API_CONFIG.endpoints.account.balance, { minBalanceAlert: amount });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
