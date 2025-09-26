import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";
const API_KEY = process.env.REACT_APP_API_KEY || "your-api-key";

// Récupérer tous les coupons
export const fetchCoupons = async (status = 'all') => {
  try {
    const response = await axios.get(`${API_URL}/api/coupons?status=${status}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des coupons:", error);
    throw error;
  }
};

// Récupérer un coupon par ID
export const fetchCouponById = async (couponId) => {
  try {
    const response = await axios.get(`${API_URL}/api/coupons/${couponId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération du coupon:", error);
    throw error;
  }
};

// Récupérer un coupon par code
export const fetchCouponByCode = async (code) => {
  try {
    const response = await axios.get(`${API_URL}/api/coupons/code/${code}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération du coupon:", error);
    throw error;
  }
};

// Créer un nouveau coupon
export const createCoupon = async (couponData) => {
  try {
    const response = await axios.post(`${API_URL}/api/coupons`, couponData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la création du coupon:", error);
    throw error;
  }
};

// Mettre à jour un coupon
export const updateCoupon = async (couponId, couponData) => {
  try {
    const response = await axios.patch(`${API_URL}/api/coupons/${couponId}`, couponData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la mise à jour du coupon:", error);
    throw error;
  }
};

// Supprimer un coupon
export const deleteCoupon = async (couponId) => {
  try {
    const response = await axios.delete(`${API_URL}/api/coupons/${couponId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la suppression du coupon:", error);
    throw error;
  }
};

// Utiliser un coupon (incrémenter le compteur d'utilisation)
export const useCoupon = async (code) => {
  try {
    const response = await axios.post(`${API_URL}/api/coupons/${code}/use`, {}, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Authorization": `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de l'utilisation du coupon:", error);
    throw error;
  }
};
