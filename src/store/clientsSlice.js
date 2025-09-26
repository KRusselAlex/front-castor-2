import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchClients } from "../services/clientService";

// Thunk pour récupérer les clients avec pagination et filtres
export const fetchClientsThunk = createAsyncThunk(
  "clients/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await fetchClients(params);

      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la récupération des clients");
    }
  }
);

const clientsSlice = createSlice({
  name: "clients",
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
      phone: "",
      email: "",
      country: "",
      city: "",
      address: "",
      role: "",
      active: null,
      visible: null
    },
    status: "idle", // idle | loading | succeeded | failed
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
        phone: "",
        email: "",
        country: "",
        city: "",
        address: "",
        role: "",
        active: null,
        visible: null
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
      .addCase(fetchClientsThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchClientsThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.users || [];
        state.pagination = {
          currentPage: action.payload.pagination?.currentPage || 1,
          totalPages: action.payload.pagination?.totalPages || 1,
          totalItems: action.payload.pagination?.totalItems || 0,
          itemsPerPage: action.payload.pagination?.limit || 10
        };
      })
      .addCase(fetchClientsThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearFilters, setPage, clearError } = clientsSlice.actions;

export default clientsSlice.reducer; 