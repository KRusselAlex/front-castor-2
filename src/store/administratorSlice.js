import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchAdministrators } from "../services/administratorService";

export const fetchAdministratorsThunk = createAsyncThunk(
  "administrators/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await fetchAdministrators(params);

      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la récupération des administrateurs");
    }
  }
);

const administratorSlice = createSlice({
  name: "administrators",
  initialState: {
    items: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10
    },
    filters: {
      first_name: "",
      last_name: "",
      email: "",
      country: "",
      city: "",
      role: "",
      active: null
    },
    status: "idle", 
    error: null
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        first_name: "",
        last_name: "",
        email: "",
        country: "",
        city: "",
        role: "",
        active: null
      };
    },
    setPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdministratorsThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAdministratorsThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload || [];
        state.pagination = {
          currentPage: action.payload.pagination?.currentPage || 1,
          totalPages: action.payload.pagination?.totalPages || 1,
          totalItems: action.payload.pagination?.totalItems || 0,
          itemsPerPage: action.payload.pagination?.limit || 10
        };
      })
      .addCase(fetchAdministratorsThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearFilters, setPage, clearError } = administratorSlice.actions;

export default administratorSlice.reducer; 