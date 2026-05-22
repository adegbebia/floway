import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { accountService } from '@/services';
import type { Account, Transaction, PaginationParams } from '@/types';

interface AccountState {
  account: Account | null;
  transactions: Transaction[];
  transactionsTotal: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: AccountState = {
  account: null,
  transactions: [],
  transactionsTotal: 0,
  isLoading: false,
  error: null,
};

export const fetchBalance = createAsyncThunk(
  'account/fetchBalance',
  async (_, { rejectWithValue }) => {
    try {
      return await accountService.getBalance();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch balance');
    }
  }
);

export const recharge = createAsyncThunk(
  'account/recharge',
  async (data: { amount: number; method: string }, { rejectWithValue }) => {
    try {
      return await accountService.recharge(data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to recharge');
    }
  }
);

export const fetchTransactions = createAsyncThunk(
  'account/fetchTransactions',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      return await accountService.getTransactions(params);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch transactions');
    }
  }
);

export const setMinBalanceAlert = createAsyncThunk(
  'account/setMinBalanceAlert',
  async (amount: number, { rejectWithValue }) => {
    try {
      return await accountService.setMinBalanceAlert(amount);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to set alert');
    }
  }
);

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    clearAccountError: (state) => {
      state.error = null;
    },
    updateAccountStatus: (state, action: PayloadAction<Partial<Account>>) => {
      if (state.account) {
        state.account = { ...state.account, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBalance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.account = action.payload;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(recharge.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(recharge.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions.unshift(action.payload);
        if (state.account) {
          state.account.balance += action.payload.amount;
        }
      })
      .addCase(recharge.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload.data;
        state.transactionsTotal = action.payload.total;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(setMinBalanceAlert.fulfilled, (state, action) => {
        state.account = action.payload;
      });
  },
});

export const { clearAccountError, updateAccountStatus } = accountSlice.actions;
export default accountSlice.reducer;
