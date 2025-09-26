import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
  fetchCoupons, 
  fetchCouponById, 
  fetchCouponByCode,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  useCoupon
} from "../services/couponService";

// Fonction utilitaire pour normaliser les IDs
const normalizeId = (coupon) => {
  return coupon._id || coupon.id;
};

// Fonction utilitaire pour vérifier les doublons
const removeDuplicates = (coupons) => {
  const seen = new Set();
  return coupons.filter(coupon => {
    const id = normalizeId(coupon);
    if (seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
};

// Récupérer tous les coupons
export const fetchCouponsAsync = createAsyncThunk(
  "coupons/fetchCoupons",
  async (status = 'all', { rejectWithValue }) => {
    try {
      const response = await fetchCoupons(status);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération des coupons."
      );
    }
  }
);

// Récupérer un coupon par ID
export const fetchCouponByIdAsync = createAsyncThunk(
  "coupons/fetchCouponById",
  async (couponId, { rejectWithValue }) => {
    try {
      const response = await fetchCouponById(couponId);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération du coupon."
      );
    }
  }
);

// Récupérer un coupon par code
export const fetchCouponByCodeAsync = createAsyncThunk(
  "coupons/fetchCouponByCode",
  async (code, { rejectWithValue }) => {
    try {
      const response = await fetchCouponByCode(code);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération du coupon."
      );
    }
  }
);

// Créer un nouveau coupon
export const createCouponAsync = createAsyncThunk(
  "coupons/createCoupon",
  async (couponData, { rejectWithValue }) => {
    try {
      const response = await createCoupon(couponData);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la création du coupon."
      );
    }
  }
);

// Mettre à jour un coupon
export const updateCouponAsync = createAsyncThunk(
  "coupons/updateCoupon",
  async (couponData, { rejectWithValue }) => {
    try {
      const couponId = couponData.id || couponData._id;
      if (!couponId) {
        return rejectWithValue("ID de coupon manquant");
      }
      
      const { id, _id, ...updateData } = couponData;
      const response = await updateCoupon(couponId, updateData);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la mise à jour du coupon."
      );
    }
  }
);

// Supprimer un coupon
export const deleteCouponAsync = createAsyncThunk(
  "coupons/deleteCoupon",
  async (couponId, { rejectWithValue }) => {
    try {
      const response = await deleteCoupon(couponId);
      return { id: couponId, ...response };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la suppression du coupon."
      );
    }
  }
);

// Utiliser un coupon
export const useCouponAsync = createAsyncThunk(
  "coupons/useCoupon",
  async (code, { rejectWithValue }) => {
    try {
      const response = await useCoupon(code);
      return { code, ...response };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de l'utilisation du coupon."
      );
    }
  }
);

const initialState = {
  coupons: [],
  currentCoupon: null,
  loading: false,
  error: null,
  success: false
};

const couponSlice = createSlice({
  name: "coupons",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    setCurrentCoupon: (state, action) => {
      state.currentCoupon = action.payload;
    },
    clearCurrentCoupon: (state) => {
      state.currentCoupon = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchCoupons
      .addCase(fetchCouponsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCouponsAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Supprimer les doublons avant de mettre à jour le state
        state.coupons = removeDuplicates(action.payload);
        state.error = null;
      })
      .addCase(fetchCouponsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchCouponById
      .addCase(fetchCouponByIdAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCouponByIdAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCoupon = action.payload;
        state.error = null;
      })
      .addCase(fetchCouponByIdAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // createCoupon
      .addCase(createCouponAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCouponAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Vérifier qu'il n'y a pas de doublon avant d'ajouter
        const existingIndex = state.coupons.findIndex(c => 
          normalizeId(c) === normalizeId(action.payload)
        );
        if (existingIndex === -1) {
          state.coupons.push(action.payload);
        } else {
          // Mettre à jour le coupon existant
          state.coupons[existingIndex] = action.payload;
        }
        state.success = true;
        state.error = null;
      })
      .addCase(createCouponAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // updateCoupon
      .addCase(updateCouponAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCouponAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Normaliser l'ID pour la comparaison
        const updatedCouponId = normalizeId(action.payload);
        const index = state.coupons.findIndex(c => 
          normalizeId(c) === updatedCouponId
        );
        
        if (index !== -1) {
          // Mettre à jour le coupon existant
          state.coupons[index] = action.payload;
        } else {
          // Si le coupon n'est pas trouvé, l'ajouter à la fin
          state.coupons.push(action.payload);
        }
        state.success = true;
        state.error = null;
      })
      .addCase(updateCouponAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // deleteCoupon
      .addCase(deleteCouponAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCouponAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Normaliser l'ID pour la comparaison
        const deletedCouponId = action.payload.id;
        state.coupons = state.coupons.filter(c => 
          normalizeId(c) !== deletedCouponId
        );
        state.success = true;
        state.error = null;
      })
      .addCase(deleteCouponAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  clearError, 
  clearSuccess, 
  setCurrentCoupon, 
  clearCurrentCoupon 
} = couponSlice.actions;

export default couponSlice.reducer;
