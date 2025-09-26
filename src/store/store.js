import { configureStore } from '@reduxjs/toolkit';
import productReducer from './productSlice'; // Import du reducer par défaut
import  authReducer  from './authSlice'
import categoryReducer from "./categorySlice";
import subcategoryReducer from "./subcategorySlice";
import cartReducer from './cartSlice';
import configsReducer from './config';
import clientsReducer from './clientsSlice';
import administratorsReducer from './administratorSlice';
import ordersReducer from './ordersSlice';
import userOrdersReducer from './userOrdersSlice';
import profileReducer from './profileSlice';
import couponReducer from './couponSlice';

 // Configuration du store Redux
const store = configureStore({
  reducer: {
    products: productReducer,  
    auth: authReducer,
    categories: categoryReducer,
    subcategories: subcategoryReducer,
    cart: cartReducer,
    configs: configsReducer,
    clients: clientsReducer,
    administrators: administratorsReducer,
    orders: ordersReducer,
    usersOrders: userOrdersReducer,
    profile: profileReducer,
    coupons: couponReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
