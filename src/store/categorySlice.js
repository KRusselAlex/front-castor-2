import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
  fetchCategories, 
  fetchCategoryById, 
  createCategory,
  updateCategory,
  deleteCategory,
  updateProductCounts 
} from "../services/categoryService";

// Récupérer toutes les catégories
export const fetchCategoriesAsync = createAsyncThunk(
  "categories/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchCategories();

      // Le backend retourne directement un tableau de catégories
      if (Array.isArray(response)) {
        return response;
      } else if (response.success) {
        return response.categories;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la récupération des catégories.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération des catégories."
      );
    }
  }
);

// Récupérer une catégorie par ID
export const fetchCategoryByIdAsync = createAsyncThunk(
  "categories/fetchCategoryById",
  async (categoryId, { rejectWithValue }) => {
    try {
      const response = await fetchCategoryById(categoryId);

      if (response.success) {
        return response.category;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la récupération de la catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération de la catégorie."
      );
    }
  }
);

// Créer une nouvelle catégorie principale
export const createCategoryAsync = createAsyncThunk(
  "categories/createCategory",
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await createCategory(categoryData);

      // Le backend v2 retourne directement l'objet catégorie
      if (response._id || response.id) {
        return response;
      } else if (response.success) {
        return response.category;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la création de la catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la création de la catégorie."
      );
    }
  }
);

// Mettre à jour une catégorie principale
export const updateCategoryAsync = createAsyncThunk(
  "categories/updateCategory",
  async (categoryData, { rejectWithValue }) => {
    try {
      // Extraire l'ID de la catégorie
      const categoryId = categoryData.id || categoryData._id;
      if (!categoryId) {
        return rejectWithValue("ID de catégorie manquant");
      }
      
      // Créer l'objet de données sans l'ID
      const { id, _id, ...updateData } = categoryData;
      
      const response = await updateCategory(categoryId, updateData);

      // Le backend v2 retourne directement l'objet catégorie
      if (response._id || response.id) {
        return response;
      } else if (response.success) {
        return response.category;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la mise à jour de la catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la mise à jour de la catégorie."
      );
    }
  }
);

// Supprimer une catégorie principale
export const deleteCategoryAsync = createAsyncThunk(
  "categories/deleteCategory",
  async (categoryId, { rejectWithValue, getState }) => {
    try {
      // Vérifier si la catégorie a des sous-catégories
      const state = getState();
      const category = state.categories.items.find(cat => cat.id === categoryId || cat._id === categoryId);
      
      if (category && category.subcategories && category.subcategories.length > 0) {
        return rejectWithValue({
          message: "Cette catégorie contient des sous-catégories. Veuillez d'abord supprimer toutes les sous-catégories.",
          hasSubcategories: true
        });
      }
      
      const response = await deleteCategory(categoryId);

      // Le backend v2 retourne { deleted: true } ou l'objet complet
      if (response.deleted || response._id || response.id) {
        return { categoryId };
      } else if (response.success) {
        return { categoryId };
      } else {
        return rejectWithValue(response.message || "Erreur lors de la suppression de la catégorie.");
      }
    } catch (error) {
      // Gérer spécifiquement l'erreur liée aux sous-catégories
      if (error.hasSubcategories) {
        return rejectWithValue({
          message: "Cette catégorie contient des sous-catégories. Veuillez d'abord supprimer toutes les sous-catégories.",
          hasSubcategories: true
        });
      }
      
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la suppression de la catégorie."
      );
    }
  }
);

// Mettre à jour les compteurs de produits
export const updateProductCountsAsync = createAsyncThunk(
  "categories/updateProductCounts",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await updateProductCounts();

      if (response.success) {
        // Rafraîchir les catégories après mise à jour des compteurs
        dispatch(fetchCategoriesAsync());
        return true;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la mise à jour des compteurs.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la mise à jour des compteurs."
      );
    }
  }
);

// Créer le slice Redux
const categorySlice = createSlice({
  name: "categories",
  initialState: {
    items: [],
    currentCategory: null,
    status: "idle", // idle | loading | succeeded | failed
    error: null, // Stocke le message d'erreur
  },
  reducers: {
    clearCurrentCategory: (state) => {
      state.currentCategory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Categories
      .addCase(fetchCategoriesAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCategoriesAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchCategoriesAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Fetch Category by ID
      .addCase(fetchCategoryByIdAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCategoryByIdAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentCategory = action.payload;
      })
      .addCase(fetchCategoryByIdAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Create Category
      .addCase(createCategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createCategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items.push(action.payload);
        state.currentCategory = action.payload;
      })
      .addCase(createCategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Update Category
      .addCase(updateCategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateCategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentCategory = action.payload;
        // Mettre à jour la catégorie dans la liste
        const updatedId = action.payload.id || action.payload._id;
        const index = state.items.findIndex(cat => 
          (cat.id || cat._id) === updatedId
        );
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateCategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Delete Category
      .addCase(deleteCategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deleteCategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Supprimer la catégorie de la liste
        state.items = state.items.filter(cat => cat.id !== action.payload.categoryId);
      })
      .addCase(deleteCategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Update Product Counts
      .addCase(updateProductCountsAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateProductCountsAsync.fulfilled, (state) => {
        state.status = "succeeded";
        // Les catégories seront rechargées par le dispatch dans la thunk
      })
      .addCase(updateProductCountsAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { clearCurrentCategory } = categorySlice.actions;
export default categorySlice.reducer;
