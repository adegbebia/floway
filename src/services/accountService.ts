import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Account, Transaction, PaginatedResponse, PaginationParams } from '@/types';

function transformAccount(apiAccount: any): Account {
  return {
    id: String(apiAccount.id),
    userId: String(apiAccount.user_id || ''),
    balance: apiAccount.balance || 0,
    trustCreditsRemaining: apiAccount.credit_used !== undefined ? Math.max(0, 3 - apiAccount.credit_used) : 3,
    minBalanceAlert: apiAccount.seuil_alerte || 0,
    status: apiAccount.status === 'actif' ? 'ok' : (apiAccount.status || 'ok'),
  };
}

export const accountService = {
  async getBalance(): Promise<Account> {
    try {
      const response = await api.get(API_CONFIG.endpoints.account.balance);
      return transformAccount(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async recharge(data: { amount: number; method: string }): Promise<Transaction> {
    try {
      const response = await api.post(API_CONFIG.endpoints.account.recharge, { montant: data.amount });
      const tx: Transaction = {
        id: String(response.data.id || Date.now()),
        userId: '',
        amount: data.amount,
        type: 'recharge',
        method: data.method as 'card' | 'bank_transfer' | 'mobile_money',
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      return tx;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getTransactions(params?: PaginationParams): Promise<PaginatedResponse<Transaction>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.account.transactions, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map((tx: any) => ({
          id: String(tx.id),
          userId: String(tx.account_id || ''),
          amount: tx.amount || 0,
          type: tx.type === 'recharge' ? 'recharge' : 'passage',
          method: 'mobile_money' as 'card' | 'bank_transfer' | 'mobile_money',
          status: (tx.status || 'completed') as 'completed' | 'pending' | 'failed',
          createdAt: tx.created_at || new Date().toISOString(),
        })),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: Math.ceil(data.length / (params?.limit || 10)),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async setMinBalanceAlert(amount: number): Promise<Account> {
    try {
      const response = await api.put(API_CONFIG.endpoints.account.seuilAlerte, { seuil: amount });
      return transformAccount(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
