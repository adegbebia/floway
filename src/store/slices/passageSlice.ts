import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { passageService } from '@/services';
import type { Passage, PaginationParams } from '@/types';

interface PassageFilters {
  status?: string;
  siteId?: string;
  startDate?: string;
  endDate?: string;
}

interface PassageState {
  passages: Passage[];
  selectedPassage: Passage | null;
  realtimePassages: Passage[];
  total: number;
  filters: PassageFilters;
  isLoading: boolean;
  error: string | null;
}

const initialState: PassageState = {
  passages: [],
  selectedPassage: null,
  realtimePassages: [],
  total: 0,
  filters: {},
  isLoading: false,
  error: null,
};

export const fetchPassages = createAsyncThunk(
  'passages/fetchAll',
  async (params: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      return await passageService.getPassages(params);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch passages');
    }
  }
);

export const fetchPassage = createAsyncThunk(
  'passages/fetchOne',
  async (id: string, { rejectWithValue }) => {
    try {
      return await passageService.getPassage(id);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch passage');
    }
  }
);

export const fetchRealtimePassages = createAsyncThunk(
  'passages/fetchRealtime',
  async (siteId: string | undefined, { rejectWithValue }) => {
    try {
      return await passageService.getRealtimePassages(siteId);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch realtime passages');
    }
  }
);

const passageSlice = createSlice({
  name: 'passages',
  initialState,
  reducers: {
    setPassageFilters: (state, action: PayloadAction<PassageFilters>) => {
      state.filters = action.payload;
    },
    clearPassageFilters: (state) => {
      state.filters = {};
    },
    setSelectedPassage: (state, action: PayloadAction<Passage | null>) => {
      state.selectedPassage = action.payload;
    },
    clearPassageError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPassages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPassages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.passages = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchPassages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPassage.fulfilled, (state, action) => {
        state.selectedPassage = action.payload;
      })
      .addCase(fetchRealtimePassages.fulfilled, (state, action) => {
        state.realtimePassages = action.payload;
      });
  },
});

export const { setPassageFilters, clearPassageFilters, setSelectedPassage, clearPassageError } = passageSlice.actions;
export default passageSlice.reducer;
