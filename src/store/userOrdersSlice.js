import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchUserOrders, fetchUserOrderById, createUserOrder, updateUserOrder, deleteUserOrder } from '../services/userOrderService';

export const fetchUserOrdersThunk = createAsyncThunk(
  'userOrders/fetchUserOrders',
  async ({ userId, params }, { rejectWithValue }) => {
    try {
      const response = await fetchUserOrders(userId, params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchUserOrderByIdThunk = createAsyncThunk(
  'userOrders/fetchUserOrderById',
  async ({ userId, orderId }, { rejectWithValue }) => {
    try {
      const response = await fetchUserOrderById(userId, orderId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createUserOrderThunk = createAsyncThunk(
  'userOrders/createUserOrder',
  async ({ userId, orderData }, { rejectWithValue }) => {
    try {
      const response = await createUserOrder(userId, orderData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateUserOrderThunk = createAsyncThunk(
  'userOrders/updateUserOrder',
  async ({ userId, orderId, orderData }, { rejectWithValue }) => {
    try {
      const response = await updateUserOrder(userId, orderId, orderData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteUserOrderThunk = createAsyncThunk(
  'userOrders/deleteUserOrder',
  async ({ userId, orderId }, { rejectWithValue }) => {
    try {
      await deleteUserOrder(userId, orderId);
      return orderId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  items: [],
  currentOrder: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  },
  filters: {
    first_name: '',
    active: null,
    price: '',
    status: '',
    startDate: '',
    endDate: ''
  },
  status: 'idle',
  error: null
};

const userOrdersSlice = createSlice({
  name: 'userOrders',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.currentPage = 1; 
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination.currentPage = 1;
    },
    setPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrdersThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUserOrdersThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (action.payload) {
          state.items = action.payload.orders || [];
          state.pagination = {
            currentPage: action.payload.currentPage || 1,
            totalPages: action.payload.totalPages || 1,
            totalItems: action.payload.totalItems || 0,
            itemsPerPage: action.payload.itemsPerPage || 10
          };
        } else {
          state.items = [];
          state.pagination = initialState.pagination;
        }
      })
      .addCase(fetchUserOrdersThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })


      .addCase(fetchUserOrderByIdThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUserOrderByIdThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentOrder = action.payload || null;
      })
      .addCase(fetchUserOrderByIdThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(createUserOrderThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createUserOrderThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (action.payload) {
          state.items.unshift(action.payload);
          state.pagination.totalItems += 1;
        }
      })
      .addCase(createUserOrderThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

  
      .addCase(updateUserOrderThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updateUserOrderThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (action.payload) {
          const index = state.items.findIndex(order => order._id === action.payload._id);
          if (index !== -1) {
            state.items[index] = action.payload;
          }
          if (state.currentOrder?._id === action.payload._id) {
            state.currentOrder = action.payload;
          }
        }
      })
      .addCase(updateUserOrderThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

     
      .addCase(deleteUserOrderThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(deleteUserOrderThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (action.payload) {
          state.items = state.items.filter(order => order._id !== action.payload);
          state.pagination.totalItems -= 1;
          if (state.currentOrder?._id === action.payload) {
            state.currentOrder = null;
          }
        }
      })
      .addCase(deleteUserOrderThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  }
});

export const { setFilters, clearFilters, setPage } = userOrdersSlice.actions;
export default userOrdersSlice.reducer; 