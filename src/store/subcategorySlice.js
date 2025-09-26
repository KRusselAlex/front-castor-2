import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
  fetchSubcategories, 
  fetchSubcategoryById, 
  createSubcategory, 
  updateSubcategory, 
  deleteSubcategory 
} from "../services/subcategoryService";

// Récupérer toutes les sous-catégories d'une catégorie parente
export const fetchSubcategoriesAsync = createAsyncThunk(
  "subcategories/fetchAll",
  async (parentId, { rejectWithValue }) => {
    try {
      if (!parentId) {
        return rejectWithValue("ID de catégorie parente manquant");
      }
      
      const response = await fetchSubcategories(parentId);

      if (response.success) {
        return response.subcategories;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la récupération des sous-catégories.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération des sous-catégories."
      );
    }
  }
);

// Récupérer une sous-catégorie par ID
export const fetchSubcategoryByIdAsync = createAsyncThunk(
  "subcategories/fetchById",
  async ({ parentId, subcategoryId }, { rejectWithValue }) => {
    try {
      if (!parentId || !subcategoryId) {
        return rejectWithValue("ID de catégorie parente ou ID de sous-catégorie manquant");
      }
      
      const response = await fetchSubcategoryById(parentId, subcategoryId);

      if (response.success) {
        return response.subcategory;
      } else {
        return rejectWithValue(response.message || "Erreur lors de la récupération de la sous-catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la récupération de la sous-catégorie."
      );
    }
  }
);

// Créer une sous-catégorie
export const createSubcategoryAsync = createAsyncThunk(
  "subcategories/create",
  async (subcategoryData, { rejectWithValue, dispatch }) => {
    try {
      if (!subcategoryData.parentId) {
        return rejectWithValue("ID de catégorie parente manquant");
      }
      
      // Extraire parentId et les données de la sous-catégorie
      const { parentId, ...subcategoryDataWithoutParentId } = subcategoryData;
      const response = await createSubcategory(parentId, subcategoryDataWithoutParentId);

      // Le backend v2 retourne directement l'objet sous-catégorie
      if (response._id || response.id) {
        return {
          parent: null, // Le backend v2 ne retourne pas la catégorie parente
          subcategory: response
        };
      } else if (response.success) {
        return {
          parent: response.parent,
          subcategory: response.subcategory
        };
      } else {
        return rejectWithValue(response.message || "Erreur lors de la création de la sous-catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la création de la sous-catégorie."
      );
    }
  }
);

// Mettre à jour une sous-catégorie
export const updateSubcategoryAsync = createAsyncThunk(
  "subcategories/update",
  async (subcategoryData, { rejectWithValue, dispatch }) => {
    try {
      if (!subcategoryData.parentId || !subcategoryData._id) {
        return rejectWithValue("ID de catégorie parente ou ID de sous-catégorie manquant");
      }
      
      // Extraire parentId et les données de la sous-catégorie
      const { parentId, _id, ...subcategoryDataWithoutIds } = subcategoryData;
      const response = await updateSubcategory(parentId, _id, subcategoryDataWithoutIds);

      // Le backend v2 retourne directement l'objet sous-catégorie
      if (response._id || response.id) {
        return {
          parent: null, // Le backend v2 ne retourne pas la catégorie parente
          subcategory: response
        };
      } else if (response.success) {
        return {
          parent: response.parent,
          subcategory: response.subcategory
        };
      } else {
        return rejectWithValue(response.message || "Erreur lors de la mise à jour de la sous-catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la mise à jour de la sous-catégorie."
      );
    }
  }
);

// Supprimer une sous-catégorie
export const deleteSubcategoryAsync = createAsyncThunk(
  "subcategories/delete",
  async ({ categoryId, parentId }, { rejectWithValue, dispatch }) => {
    try {
      if (!categoryId || !parentId) {
        return rejectWithValue("ID de sous-catégorie ou ID parent manquant");
      }
      
      const response = await deleteSubcategory(parentId, categoryId);

      // Le backend v2 retourne { deleted: true } ou l'objet complet
      if (response.deleted || response._id || response.id) {
        return { 
          categoryId: response._id || response.id || categoryId, 
          parentId: response.parentId || parentId,
          parent: null // Le backend v2 ne retourne pas la catégorie parente
        };
      } else if (response.success) {
        return { 
          categoryId: response.categoryId, 
          parentId: response.parentId,
          parent: response.parent
        };
      } else {
        return rejectWithValue(response.message || "Erreur lors de la suppression de la sous-catégorie.");
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Erreur inconnue lors de la suppression de la sous-catégorie."
      );
    }
  }
);

// Créer le slice Redux
const subcategorySlice = createSlice({
  name: "subcategories",
  initialState: {
    items: [],
    currentSubcategory: null,
    parentCategory: null,
    status: "idle", // idle | loading | succeeded | failed
    error: null, // Stocke le message d'erreur
  },
  reducers: {
    clearCurrentSubcategory: (state) => {
      state.currentSubcategory = null;
    },
    setParentCategory: (state, action) => {
      state.parentCategory = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Subcategories
      .addCase(fetchSubcategoriesAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSubcategoriesAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchSubcategoriesAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Fetch Subcategory by ID
      .addCase(fetchSubcategoryByIdAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSubcategoryByIdAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentSubcategory = action.payload;
      })
      .addCase(fetchSubcategoryByIdAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Create Subcategory
      .addCase(createSubcategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createSubcategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.subcategory) {
          state.currentSubcategory = action.payload.subcategory;
        }
        if (action.payload.parent) {
          state.parentCategory = action.payload.parent;
        }
      })
      .addCase(createSubcategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Update Subcategory
      .addCase(updateSubcategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateSubcategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.subcategory) {
          state.currentSubcategory = action.payload.subcategory;
        }
        if (action.payload.parent) {
          state.parentCategory = action.payload.parent;
        }
      })
      .addCase(updateSubcategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Delete Subcategory
      .addCase(deleteSubcategoryAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deleteSubcategoryAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Supprimer la sous-catégorie de la liste si elle existe
        state.items = state.items.filter(item => item.id !== action.payload.categoryId);
        if (action.payload.parent) {
          state.parentCategory = action.payload.parent;
        }
      })
      .addCase(deleteSubcategoryAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { clearCurrentSubcategory, setParentCategory } = subcategorySlice.actions;
export default subcategorySlice.reducer; 