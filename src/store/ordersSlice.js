import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchOrders, fetchOrdersByUser, fetchOrderById, createOrder, updateOrder, deleteOrder, changeOrderStatus } from "../services/orderService";

export const fetchOrdersThunk = createAsyncThunk(
  "orders/fetchOrders",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await fetchOrders(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la récupération des commandes");
    }
  }
);

export const fetchOrdersByUserThunk = createAsyncThunk(
  "orders/fetchOrdersByUser",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await fetchOrdersByUser(userId);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la récupération des commandes utilisateur");
    }
  }
);

export const createOrderThunk = createAsyncThunk(
  "orders/createOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await createOrder(orderData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la création de la commande");
    }
  }
);

export const updateOrderThunk = createAsyncThunk(
  "orders/updateOrder",
  async ({ id, orderData }, { rejectWithValue }) => {
    try {
      const response = await updateOrder(id, orderData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la mise à jour de la commande");
    }
  }
);

export const deleteOrderThunk = createAsyncThunk(
  "orders/deleteOrder",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteOrder(id);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la suppression de la commande");
    }
  }
);

export const changeOrderStatusThunk = createAsyncThunk(
  "orders/changeOrderStatus",
  async ({ orderId, userId, newStatus }, { rejectWithValue }) => {
    try {
      const response = await changeOrderStatus(orderId, userId, newStatus);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Erreur lors du changement de statut");
    }
  }
);

export const fetchOrderByIdThunk = createAsyncThunk(
  "orders/fetchOrderById",
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await fetchOrderById(orderId);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || "Erreur lors de la récupération de la commande");
    }
  }
);

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    orders: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      limit: 10
    },
    filters: {
      status: "",
      price: ""
    },
    status: "idle",
    error: null,
    success: null,
    selectedOrder: null
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: "",
        price: ""
      };
    },
    setPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrdersThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchOrdersThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.orders = Array.isArray(action.payload) ? action.payload : (action.payload.orders || action.payload);
        if (action.payload.pagination) {
          state.pagination = {
            currentPage: action.payload.pagination.currentPage,
            totalPages: action.payload.pagination.totalPages,
            totalItems: action.payload.pagination.totalItems,
            limit: action.payload.pagination.limit
          };
        }
      })
      .addCase(fetchOrdersThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchOrdersByUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchOrdersByUserThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.orders = Array.isArray(action.payload) ? action.payload : (action.payload.orders || action.payload);
      })
      .addCase(fetchOrdersByUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createOrderThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.success = null;
      })
      .addCase(createOrderThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.success = "Commande créée avec succès";
        state.orders.unshift(action.payload);
      })
      .addCase(createOrderThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(updateOrderThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.success = null;
      })
      .addCase(updateOrderThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.success = "Commande mise à jour avec succès";
        const idx = state.orders.findIndex(o => o._id === action.payload._id);
        if (idx !== -1) {
          state.orders[idx] = action.payload;
        }
      })
      .addCase(updateOrderThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(deleteOrderThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.success = null;
      })
      .addCase(deleteOrderThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.success = "Commande supprimée avec succès";
        state.orders = state.orders.filter(o => o._id !== action.payload.id);
      })
      .addCase(deleteOrderThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(changeOrderStatusThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.success = null;
      })
      .addCase(changeOrderStatusThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.success = `Statut de la commande changé vers "${action.payload.status}"`;
        const idx = state.orders.findIndex(o => o._id === action.payload._id);
        if (idx !== -1) {
          state.orders[idx] = action.payload;
        }
      })
      .addCase(changeOrderStatusThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchOrderByIdThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchOrderByIdThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderByIdThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearFilters, setPage, clearError, clearSuccess, clearSelectedOrder } = ordersSlice.actions;

export default ordersSlice.reducer; 