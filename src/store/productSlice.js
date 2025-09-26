import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
  fetchProducts, 
  fetchProductById, 
  createProduct, 
  fetchFlashProducts,
  updateProduct,
  deleteProduct,
  fetchProductsByCategory,
  // Méthodes admin
  fetchProductsAdmin,
  fetchFlashProductsAdmin,
  fetchProductsByCategoryAdmin,
  fetchProductByIdAdmin
} from "../services/productService";

// Thunks for async operations
export const fetchProductsThunk = createAsyncThunk(
  "products/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      // Extraire les paramètres ou utiliser des valeurs par défaut
      const { filters = {}, page = 1, limit = 10 } = params;
      
      const products = await fetchProducts(filters, page, limit);
      return products.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchFlashProductsThunk = createAsyncThunk(
  "products/fetchFlash",
  async ({ page, limit } = {}, { rejectWithValue }) => {
    try {
      const flashProducts = await fetchFlashProducts(page, limit);
      return flashProducts;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProductByIdThunk = createAsyncThunk(
  "products/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const product = await fetchProductById(id);
      
      return product; // Assuming product is an object
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProductsByCategoryThunk = createAsyncThunk(
  "products/fetchByCategory",
  async (categoryId, { rejectWithValue }) => {
    try {
      const products = await fetchProductsByCategory(categoryId);
      return products;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createProductThunk = createAsyncThunk(
  "products/create",
  async ({ productData, files }, { rejectWithValue }) => {
    try {
      const result = await createProduct(productData, files);
      if (result.success) {
        return result.product;
      } else {
        return rejectWithValue(result.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateProductThunk = createAsyncThunk(
  "products/update",
  async ({ productId, productData, files }, { rejectWithValue }) => {
    try {
      const result = await updateProduct(productId, productData, files);
      if (result.success) {
        return { productId, ...result.product };
      } else {
        return rejectWithValue(result.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteProductThunk = createAsyncThunk(
  "products/delete",
  async (productId, { rejectWithValue }) => {
    try {
      const result = await deleteProduct(productId);
      if (result.success) {
        return productId;
      } else {
        return rejectWithValue(result.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Thunks admin pour récupérer tous les produits (tous statuts)
export const fetchProductsAdminThunk = createAsyncThunk(
  "products/fetchAllAdmin",
  async (params = {}, { rejectWithValue, getState }) => {
    try {
      const { page = 1, limit = 10 } = params;
      const state = getState();
      const filters = state.products.filters || {};
      
      const products = await fetchProductsAdmin(filters, page, limit);
      return products.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchFlashProductsAdminThunk = createAsyncThunk(
  "products/fetchFlashAdmin",
  async ({ page, limit } = {}, { rejectWithValue }) => {
    try {
      const flashProducts = await fetchFlashProductsAdmin(page, limit);
      return flashProducts;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProductsByCategoryAdminThunk = createAsyncThunk(
  "products/fetchByCategoryAdmin",
  async (categoryId, { rejectWithValue }) => {
    try {
      const products = await fetchProductsByCategoryAdmin(categoryId);
      return products;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchProductByIdAdminThunk = createAsyncThunk(
  "products/fetchByIdAdmin",
  async (id, { rejectWithValue }) => {
    try {
      const product = await fetchProductByIdAdmin(id);
      return product;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Slice for product state management
const productSlice = createSlice({
  name: "products",
  initialState: {
    products: [], // Liste de tous les produits
    flashProducts: [], // Liste des produits flash
    businessProducts: [], // Liste des produits d'un business
    selectedProduct: null, // Détails d'un produit
    loadingAllProducts: false, 
    loadingFlashProducts: false,
    loadingBusinessProducts: false,
    loadingSingleProduct: false,
    error: null,
    pagination: {
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      limit: 10
    }
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    // Actions pour la pagination
    setPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: "",
        is_flash: ""
      };
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all products
      .addCase(fetchProductsThunk.pending, (state) => {
        state.loadingAllProducts = true;
        state.error = null;
      })
      .addCase(fetchProductsThunk.fulfilled, (state, action) => {
        state.loadingAllProducts = false;
        // Si la réponse contient des produits et des informations de pagination
        if (action.payload && action.payload.products) {
          state.products = action.payload.products;
          state.pagination = action.payload.pagination || state.pagination;
        } else if (Array.isArray(action.payload)) {
          // Si la réponse est juste un tableau de produits
          state.products = action.payload;
        } else {
          // Fallback si le format n'est pas reconnu
          console.warn("Format de réponse inattendu pour les produits", action.payload);
          state.products = [];
        }
      })
      .addCase(fetchProductsThunk.rejected, (state, action) => {
        state.loadingAllProducts = false;
        state.error = action.payload;
      })

      // Fetch flash products
      .addCase(fetchFlashProductsThunk.pending, (state) => {
        state.loadingFlashProducts = true;
        state.error = null;
      })
      .addCase(fetchFlashProductsThunk.fulfilled, (state, action) => {
        state.loadingFlashProducts = false;
        // Backend v2 renvoie {products: [...], pagination: {...}}
        if (action.payload && action.payload.products) {
          state.flashProducts = action.payload.products;
          if (action.payload.pagination) {
            state.pagination = {
              totalItems: action.payload.pagination.total || 0,
              totalPages: action.payload.pagination.totalPages || 1,
              currentPage: action.payload.pagination.currentPage || 1,
              limit: action.payload.pagination.limit || 10
            };
          }
        } else if (action.payload && action.payload.data) {
          // Ancien format de compatibilité
          state.flashProducts = action.payload.data;
          state.pagination = {
            totalItems: action.payload.total || 0,
            totalPages: Math.ceil((action.payload.total || 0) / state.pagination.limit),
            currentPage: state.pagination.currentPage,
            limit: state.pagination.limit
          };
        } else {
          console.warn("Format de réponse inattendu pour les produits flash", action.payload);
          state.flashProducts = [];
        }
      })
      .addCase(fetchFlashProductsThunk.rejected, (state, action) => {
        state.loadingFlashProducts = false;
        state.error = action.payload;
      })

      // Fetch a product by ID
      .addCase(fetchProductByIdThunk.pending, (state) => {
        state.loadingSingleProduct = true;
        state.error = null;
      })
      .addCase(fetchProductByIdThunk.fulfilled, (state, action) => {
        state.loadingSingleProduct = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductByIdThunk.rejected, (state, action) => {
        state.loadingSingleProduct = false;
        state.error = action.payload;
      })

      // Fetch products by category
      .addCase(fetchProductsByCategoryThunk.pending, (state) => {
        state.loadingBusinessProducts = true;
        state.error = null;
      })
      .addCase(fetchProductsByCategoryThunk.fulfilled, (state, action) => {
        state.loadingBusinessProducts = false;
        state.businessProducts = action.payload;
      })
      .addCase(fetchProductsByCategoryThunk.rejected, (state, action) => {
        state.loadingBusinessProducts = false;
        state.error = action.payload;
      })

      // Add a new product
      .addCase(createProductThunk.pending, (state) => {
        state.loadingAllProducts = true;
        state.error = null;
      })
      .addCase(createProductThunk.fulfilled, (state, action) => {
        state.loadingAllProducts = false;
        if (action.payload) {
          state.products.push(action.payload);
        }
      })
      .addCase(createProductThunk.rejected, (state, action) => {
        state.loadingAllProducts = false;
        state.error = action.payload;
      })

      // Update a product
      .addCase(updateProductThunk.pending, (state) => {
        state.loadingSingleProduct = true;
        state.error = null;
      })
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        state.loadingSingleProduct = false;
        const { productId } = action.payload;
        // Mettre à jour le produit dans la liste des produits
        state.products = state.products.map(product => 
          product._id === productId ? { ...product, ...action.payload } : product
        );
        // Mettre à jour le produit sélectionné si c'est celui qui est modifié
        if (state.selectedProduct && state.selectedProduct._id === productId) {
          state.selectedProduct = { ...state.selectedProduct, ...action.payload };
        }
      })
      .addCase(updateProductThunk.rejected, (state, action) => {
        state.loadingSingleProduct = false;
        state.error = action.payload;
      })

      // Delete a product
      .addCase(deleteProductThunk.pending, (state) => {
        state.loadingAllProducts = true;
        state.error = null;
      })
      .addCase(deleteProductThunk.fulfilled, (state, action) => {
        state.loadingAllProducts = false;
        // Supprimer le produit de la liste des produits
        state.products = state.products.filter(product => product._id !== action.payload);
        // Si le produit sélectionné est celui qui est supprimé, le désélectionner
        if (state.selectedProduct && state.selectedProduct._id === action.payload) {
          state.selectedProduct = null;
        }
      })
      .addCase(deleteProductThunk.rejected, (state, action) => {
        state.loadingAllProducts = false;
        state.error = action.payload;
      })

      // Thunks admin pour récupérer tous les produits (tous statuts)
      .addCase(fetchProductsAdminThunk.pending, (state) => {
        state.loadingAllProducts = true;
        state.error = null;
      })
      .addCase(fetchProductsAdminThunk.fulfilled, (state, action) => {
        state.loadingAllProducts = false;
        
        if (action.payload && action.payload.data) {
          state.products = action.payload.data;
          if (action.payload.pagination) {
            state.pagination = {
              currentPage: action.payload.pagination.currentPage,
              totalPages: action.payload.pagination.totalPages,
              totalItems: action.payload.pagination.totalItems,
              limit: action.payload.pagination.limit
            };
          }
        } else if (Array.isArray(action.payload)) {
          // Ancien format de compatibilité
          state.products = action.payload;
        } else {
          console.warn("Format de réponse inattendu pour fetchProductsAdminThunk", action.payload);
          state.products = [];
        }
      })
      .addCase(fetchProductsAdminThunk.rejected, (state, action) => {
        state.loadingAllProducts = false;
        state.error = action.payload;
      })

      .addCase(fetchFlashProductsAdminThunk.pending, (state) => {
        state.loadingFlashProducts = true;
        state.error = null;
      })
      .addCase(fetchFlashProductsAdminThunk.fulfilled, (state, action) => {
        state.loadingFlashProducts = false;
        if (Array.isArray(action.payload.products)) {
          state.flashProducts = action.payload.products;
        } else if (Array.isArray(action.payload)) {
          state.flashProducts = action.payload;
        } else {
          console.warn("Format de réponse inattendu pour les produits flash admin", action.payload);
          state.flashProducts = [];
        }
      })
      .addCase(fetchFlashProductsAdminThunk.rejected, (state, action) => {
        state.loadingFlashProducts = false;
        state.error = action.payload;
      })

      .addCase(fetchProductsByCategoryAdminThunk.pending, (state) => {
        state.loadingBusinessProducts = true;
        state.error = null;
      })
      .addCase(fetchProductsByCategoryAdminThunk.fulfilled, (state, action) => {
        state.loadingBusinessProducts = false;
        state.businessProducts = action.payload;
      })
      .addCase(fetchProductsByCategoryAdminThunk.rejected, (state, action) => {
        state.loadingBusinessProducts = false;
        state.error = action.payload;
      })

      .addCase(fetchProductByIdAdminThunk.pending, (state) => {
        state.loadingSingleProduct = true;
        state.error = null;
      })
      .addCase(fetchProductByIdAdminThunk.fulfilled, (state, action) => {
        state.loadingSingleProduct = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductByIdAdminThunk.rejected, (state, action) => {
        state.loadingSingleProduct = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  clearSuccess, 
  clearSelectedProduct,
  setPage,
  setFilters,
  clearFilters
} = productSlice.actions;

export default productSlice.reducer;
