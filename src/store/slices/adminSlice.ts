import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { adminService } from '@/services';
import type { Statistics, Tariff, TollSite, PaginationParams } from '@/types';

interface AdminState {
  statistics: Statistics | null;
  tariffs: Tariff[];
  sites: TollSite[];
  total: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: AdminState = {
  statistics: null,
  tariffs: [],
  sites: [],
  total: 0,
  isLoading: false,
  error: null,
};

export const fetchStatistics = createAsyncThunk(
  'admin/fetchStatistics',
  async (_, { rejectWithValue }) => {
    try {
      return await adminService.getStatistics();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch statistics');
    }
  }
);

export const fetchTariffs = createAsyncThunk(
  'admin/fetchTariffs',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      return await adminService.getTariffs(params);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch tariffs');
    }
  }
);

export const createTariff = createAsyncThunk(
  'admin/createTariff',
  async (data: Omit<Tariff, 'id'>, { rejectWithValue }) => {
    try {
      return await adminService.createTariff(data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create tariff');
    }
  }
);

export const updateTariff = createAsyncThunk(
  'admin/updateTariff',
  async ({ id, data }: { id: string; data: Partial<Tariff> }, { rejectWithValue }) => {
    try {
      return await adminService.updateTariff(id, data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update tariff');
    }
  }
);

export const deleteTariff = createAsyncThunk(
  'admin/deleteTariff',
  async (id: string, { rejectWithValue }) => {
    try {
      await adminService.deleteTariff(id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete tariff');
    }
  }
);

export const fetchSites = createAsyncThunk(
  'admin/fetchSites',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      return await adminService.getSites(params);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch sites');
    }
  }
);

export const createSite = createAsyncThunk(
  'admin/createSite',
  async (data: Omit<TollSite, 'id'>, { rejectWithValue }) => {
    try {
      return await adminService.createSite(data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create site');
    }
  }
);

export const updateSite = createAsyncThunk(
  'admin/updateSite',
  async ({ id, data }: { id: string; data: Partial<TollSite> }, { rejectWithValue }) => {
    try {
      return await adminService.updateSite(id, data);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update site');
    }
  }
);

export const deleteSite = createAsyncThunk(
  'admin/deleteSite',
  async (id: string, { rejectWithValue }) => {
    try {
      await adminService.deleteSite(id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete site');
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStatistics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStatistics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.statistics = action.payload;
      })
      .addCase(fetchStatistics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchTariffs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTariffs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tariffs = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchTariffs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createTariff.fulfilled, (state, action) => {
        state.tariffs.push(action.payload);
      })
      .addCase(updateTariff.fulfilled, (state, action) => {
        const index = state.tariffs.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.tariffs[index] = action.payload;
        }
      })
      .addCase(deleteTariff.fulfilled, (state, action) => {
        state.tariffs = state.tariffs.filter((t) => t.id !== action.payload);
      })
      .addCase(fetchSites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sites = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchSites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createSite.fulfilled, (state, action) => {
        state.sites.push(action.payload);
      })
      .addCase(updateSite.fulfilled, (state, action) => {
        const index = state.sites.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.sites[index] = action.payload;
        }
      })
      .addCase(deleteSite.fulfilled, (state, action) => {
        state.sites = state.sites.filter((s) => s.id !== action.payload);
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
