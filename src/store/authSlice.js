import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthUser, logoutUser } from '../services/authService';
import { toast } from 'react-toastify';

const storedUser = localStorage.getItem("user");
const storedToken = localStorage.getItem("authToken");

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,
  status: 'idle',
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password, navigate }, { rejectWithValue }) => {
    try {
      const response = await AuthUser(email, password);

      if (response.success) {
        return response;  
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur de connexion');
    }
  }
);

export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async ({ navigate }, { rejectWithValue }) => {
    try {
      await logoutUser();
      return { navigate };
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur lors de la déconnexion');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Pas de reducer logout - seulement logoutAsync
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem("authToken", action.payload.token);
        localStorage.setItem("user", JSON.stringify(action.payload.user));

        // Ne pas rediriger automatiquement si on a une route de redirection spécifique
        const redirectPath = localStorage.getItem('redirectAfterLogin');
        if (!redirectPath || redirectPath === '/') {
          switch (action.payload.user?.role) {
            case 'Administrateur':
              action.meta.arg.navigate('/admin/products'); 
              break;
            case 'Client':
              action.meta.arg.navigate('/');
              break;
            default:
              action.meta.arg.navigate('/');
              break;
          }
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(logoutAsync.fulfilled, (state, action) => {
        state.user = null;
        state.token = null;
        state.status = 'idle';
        state.error = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        localStorage.removeItem('pendingCartItem');
        localStorage.removeItem('redirectAfterLogin');
        
        // Notification de déconnexion réussie (seulement ici)
        toast.success("Vous avez été déconnecté avec succès", {
          icon: "👋",
          position: "top-right",
          autoClose: 3000
        });
        
        // Rediriger vers la page d'accueil
        if (action.payload?.navigate) {
          action.payload.navigate('/');
        } else {
          // Fallback : redirection via window.location
          if (window.location.pathname !== '/') {
            window.location.href = '/';
          }
        }
      });
  },
});

// Pas d'export de logout - seulement logoutAsync
export const { clearError } = authSlice.actions;
export default authSlice.reducer;
